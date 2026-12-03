import { TornApiError, TornRateLimitError } from "./errors";
import { PaginatedResponse } from "./paginated";
import type {
  Requester,
  RateLimitMode,
  ApiKeyBalancing,
  RateLimitEvent,
  RateLimitListener,
  RateLimitStatus,
  RateLimitWaitReason,
} from "./types";

/** Torn's limit: 100 requests per minute per user, shared by all of that user's keys */
const TORN_MAX_REQUESTS_PER_MINUTE = 100;

/** Torn API error code for "Too many requests" */
const TOO_MANY_REQUESTS_CODE = 5;

/** First backoff after Torn returns error code 5; doubles with every consecutive code 5 */
const SERVER_BACKOFF_BASE_MS = 10_000;

/** Upper bound for the backoff after error code 5 */
const SERVER_BACKOFF_MAX_MS = 60_000;

/** Default for `serverRateLimitRetries` */
const DEFAULT_SERVER_RATE_LIMIT_RETRIES = 3;

/**
 * Checks if an unknown value is an Error
 *
 * Also accepts error-like objects, because errors created in another realm
 * (e.g. by `fetch` under Jest or in a worker) fail `instanceof Error`
 * @param {unknown} error - The value to check
 * @returns {boolean} True if the value is an Error, false otherwise
 */
const isError = (error: unknown): error is Error =>
  error instanceof Error ||
  (typeof error === "object" &&
    error !== null &&
    typeof (error as { message?: unknown }).message === "string" &&
    typeof (error as { name?: unknown }).name === "string");

/**
 * Some endpoints (e.g. `user/snapshot`) return CSV instead of JSON;
 * their body is returned as a plain string
 * @param {string} contentType - The response Content-Type header
 * @returns {boolean} True if the response body should not be parsed as JSON
 */
const isCsvResponse = (contentType: string): boolean =>
  /\bcsv\b/i.test(contentType);

/**
 * Type definition for the raw error structure returned by the Torn API
 */
type ApiErrorPayload = {
  error: {
    code: number;
    error: string;
  };
};

/**
 * Type guard to determine if a given response object is a Torn API error
 * @param {unknown} data - The response data to check
 * @returns {boolean} True if the data matches the TornApiError structure
 */
const isApiError = (data: unknown): data is ApiErrorPayload => {
  return (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof (data as { error: unknown }).error === "object" &&
    (data as { error: object | null }).error !== null &&
    "code" in (data as { error: { code: unknown } }).error &&
    "error" in (data as { error: { error: unknown } }).error
  );
};

/**
 * Generic HTTP errors whose body was Torn error code 5
 *
 * Torn only answers with HTTP 429 when the request sends the `X-Http-Status-Codes: true` header
 * (without it, code 5 comes back as HTTP 200 with a JSON error body). Those responses keep
 * throwing the same generic error as before; this set only marks them as retryable
 */
const httpTooManyRequestsErrors = new WeakSet<Error>();

/**
 * Checks if an error means Torn rejected the request with error code 5 ("Too many requests")
 * @param {unknown} error - The error thrown while sending a request
 * @returns {boolean} True if the request hit Torn's server-side rate limit
 */
const isServerRateLimitError = (error: unknown): boolean =>
  (error instanceof TornApiError && error.code === TOO_MANY_REQUESTS_CODE) ||
  (isError(error) && httpTooManyRequestsErrors.has(error));

/**
 * Type definition for the raw paginated response structure from the Torn API,
 * which contains metadata for navigation
 */
type ApiPaginatedResponse = {
  _metadata: {
    links: {
      next: string | null;
      prev: string | null;
    };
  };
};

/**
 * Type guard to determine if a given response object is a paginated response
 * @param {unknown} data - The response data to check
 * @returns {boolean} True if the data matches the paginated response structure
 */
const isApiPaginatedResponse = (
  data: unknown,
): data is ApiPaginatedResponse => {
  return (
    typeof data === "object" &&
    data !== null &&
    "_metadata" in data &&
    typeof (data as { _metadata: unknown })._metadata === "object" &&
    (data as { _metadata: object | null })._metadata !== null &&
    "links" in (data as { _metadata: { links: unknown } })._metadata
  );
};

/**
 * Defines the configuration options for the RequestHandler
 * @category Core
 */
export interface RequestHandlerOptions {
  /** An array of one or more Torn API keys */
  apiKeys: string[];
  /** Strategy for handling the 100 requests/minute rate limit. Defaults to 'autoDelay' */
  rateLimitMode?: RateLimitMode;
  /**
   * The most requests this client sends per key in any 60 second window. Defaults to 100 (Torn's limit)
   *
   * Torn's limit is per user and shared by all of that user's keys and every tool using them,
   * so set this lower (e.g. 80) to leave headroom for other tools. Must be an integer from 1 to 100
   */
  maxRequestsPerMinute?: number;
  /**
   * How many times a request rejected by Torn with error code 5 ("Too many requests") is retried
   * in `autoDelay` mode. Defaults to 3; 0 disables retries
   *
   * The client only counts its own requests, so Torn can still reject one when something else
   * shares the user's budget. The key is then backed off (10s, 20s, 40s, ... capped at 60s,
   * one step per consecutive code 5 on the request) and the request is resent once it is usable again.
   * When the retries are exhausted, the `TornApiError` (code 5) from the last attempt is thrown.
   * Other error codes are never retried. Not used in `throwOnLimit` or `ignore` mode
   */
  serverRateLimitRetries?: number;
  /** A comment to include with every API request */
  comment?: string;
  /** Custom headers to send with every request */
  headers?: Record<string, string>;
  /** The base URL for the Torn API. Defaults to the official v2 URL */
  apiUrl?: string;
  /** The strategy for balancing requests across multiple API keys. Defaults to 'roundRobin' */
  apiKeyBalancing?: ApiKeyBalancing;
  /** If true, logs detailed information about requests, responses, and rate limiting to the console */
  verbose?: boolean;
  /**
   * Called when a request starts waiting for the rate limit and when it resumes,
   * e.g. to show "waiting 12s for rate limit" instead of appearing frozen
   *
   * Only used in `autoDelay` mode. Errors thrown by the callback are caught and never affect the request
   */
  onRateLimit?: RateLimitListener;
}

/**
 * Manages the entire lifecycle of an API request, including rate limiting, key balancing,
 * authentication and error handling
 */
export class RequestHandler {
  private readonly apiKeys: string[];
  private readonly rateLimitMode: RateLimitMode;
  private readonly comment: string | undefined;
  private readonly headers: Record<string, string>;
  private readonly apiUrl: string;
  private readonly apiKeyBalancing: ApiKeyBalancing;
  private readonly verbose: boolean;
  private readonly onRateLimit: RateLimitListener | undefined;
  private readonly maxRequestsPerMinute: number;
  private readonly serverRateLimitRetries: number;
  private apiKeyIndex = 0;
  private readonly requestTimestamps: Map<string, number[]> = new Map();
  /** Increments for every attempt sent, to tell which attempts were sent before a backoff started */
  private sendCount = 0;
  /**
   * Keys Torn recently rejected with error code 5, mapped to until when the key must not be used
   * (`until`) and the number of attempts sent when the latest code 5 arrived (`sinceSend`)
   */
  private readonly blockedKeys: Map<
    string,
    { sinceSend: number; until: number }
  > = new Map();
  /**
   * Requests currently in the autoDelay loop, mapped to the time each will next wake up
   * Its size is the number of waiting requests
   */
  private readonly waiters: Map<symbol, number> = new Map();

  constructor(options: RequestHandlerOptions) {
    if (!options.apiKeys || options.apiKeys.length === 0) {
      throw new Error("At least one API key must be provided.");
    }
    this.apiKeys = options.apiKeys;
    this.rateLimitMode = options.rateLimitMode ?? "autoDelay";
    this.comment = options.comment;
    this.headers = options.headers ?? {};
    this.apiUrl = options.apiUrl ?? "https://api.torn.com/v2";
    this.apiKeyBalancing = options.apiKeyBalancing ?? "roundRobin";
    this.verbose = !!options.verbose;
    this.onRateLimit = options.onRateLimit;

    this.maxRequestsPerMinute =
      options.maxRequestsPerMinute ?? TORN_MAX_REQUESTS_PER_MINUTE;
    if (
      !Number.isInteger(this.maxRequestsPerMinute) ||
      this.maxRequestsPerMinute < 1 ||
      this.maxRequestsPerMinute > TORN_MAX_REQUESTS_PER_MINUTE
    ) {
      throw new RangeError(
        `maxRequestsPerMinute must be an integer from 1 to ${TORN_MAX_REQUESTS_PER_MINUTE}, got ${String(options.maxRequestsPerMinute)}`,
      );
    }

    this.serverRateLimitRetries =
      options.serverRateLimitRetries ?? DEFAULT_SERVER_RATE_LIMIT_RETRIES;
    if (
      !Number.isInteger(this.serverRateLimitRetries) ||
      this.serverRateLimitRetries < 0
    ) {
      throw new RangeError(
        `serverRateLimitRetries must be a non-negative integer, got ${String(options.serverRateLimitRetries)}`,
      );
    }

    for (const key of this.apiKeys) {
      this.requestTimestamps.set(key, []);
    }
  }

  /**
   * Logs messages to the console if verbose mode is enabled
   * @param {...unknown[]} args - The messages or objects to log
   */
  private log(...args: unknown[]) {
    if (this.verbose) {
      console.log("[TornClient]", ...args);
    }
  }

  /**
   * Passes an event to the `onRateLimit` callback, if one is set
   *
   * Errors thrown by the callback, and rejections of a promise it returns,
   * are swallowed (and logged in verbose mode) so they never break the request
   * @param {RateLimitEvent} event - The event to emit
   */
  private emitRateLimit(event: RateLimitEvent) {
    if (!this.onRateLimit) return;
    const report = (error: unknown) =>
      this.log("onRateLimit callback threw:", error);
    try {
      const result: unknown = this.onRateLimit(event);
      if (typeof (result as PromiseLike<unknown> | null)?.then === "function") {
        Promise.resolve(result).catch(report);
      }
    } catch (error) {
      report(error);
    }
  }

  /**
   * The core requester function, bound to the class instance
   * This is passed to endpoint classes to make their API calls
   */
  public readonly requester: Requester = this.makeRequest.bind(this);

  /**
   * Checks if a specific API key is within its rate limit and can be used immediately
   *
   * A key is unavailable while it has `maxRequestsPerMinute` requests in the last minute,
   * or while it is backed off after Torn returned error code 5
   *
   * Prunes timestamps older than one minute from the tracking array
   * @param {string} apiKey - The API key to check
   * @returns {boolean} True if the key is available for use, otherwise false
   */
  private isKeyAvailable(apiKey: string): boolean {
    if (this.rateLimitMode === "ignore") {
      return true;
    }
    const now = Date.now();
    const oneMinuteAgo = now - 60_000;
    const timestamps = (this.requestTimestamps.get(apiKey) ?? []).filter(
      (ts) => ts > oneMinuteAgo,
    );
    this.requestTimestamps.set(apiKey, timestamps);
    const blocked = this.blockedKeys.get(apiKey);
    if (blocked && blocked.until > now) {
      return false;
    }
    return timestamps.length < this.maxRequestsPerMinute;
  }

  /**
   * Finds the next available API key and reserves a request slot on it
   *
   * The slot is reserved synchronously, before the request is sent, so concurrent
   * calls (e.g. `Promise.all`) cannot all pass the limit check at the same time
   *
   * Starts at the key chosen by the balancing strategy, then checks every other key once
   * @returns {string | null} An available API key, or null if all keys are currently rate-limited
   */
  private acquireKey(): string | null {
    const start = this.apiKeys.indexOf(this.getApiKey());
    for (let i = 0; i < this.apiKeys.length; i++) {
      const key = this.apiKeys[(start + i) % this.apiKeys.length];
      if (this.isKeyAvailable(key)) {
        if (this.rateLimitMode !== "ignore") {
          this.requestTimestamps.get(key)?.push(Date.now());
        }
        return key;
      }
    }
    return null;
  }

  /**
   * Calculates how long to wait until any key in the pool becomes available again, and why
   *
   * A key's wait is the longer of its client-side wait (its counter is full) and its
   * server-side backoff (Torn returned error code 5); the shortest wait across keys wins
   * @returns {{ waitMs: number; reason: RateLimitWaitReason }} The wait in milliseconds and what it is for
   */
  private getNextWait(): { waitMs: number; reason: RateLimitWaitReason } {
    const now = Date.now();
    let waitMs = 60_100;
    let reason: RateLimitWaitReason = "client";

    for (const key of this.apiKeys) {
      const timestamps = this.requestTimestamps.get(key) ?? [];
      let clientWait = 0;
      if (timestamps.length >= this.maxRequestsPerMinute) {
        // A slot frees up when the request `maxRequestsPerMinute` places from the end
        // leaves the window; with a lower limit that is not necessarily the oldest one
        const limitingTimestamp =
          timestamps[timestamps.length - this.maxRequestsPerMinute];
        clientWait = 60_000 - (now - limitingTimestamp) + 100;
      }
      const serverWait = Math.max(
        0,
        (this.blockedKeys.get(key)?.until ?? 0) - now,
      );

      const keyWait = Math.max(clientWait, serverWait);
      if (keyWait < waitMs) {
        waitMs = keyWait;
        reason =
          serverWait > 0 && serverWait >= clientWait ? "server" : "client";
      }
    }
    return { waitMs: Math.max(0, waitMs), reason };
  }

  /**
   * Calculates the minimum time to wait until any key in the pool becomes available again
   * @returns {number} The minimum wait time in milliseconds
   */
  private getMinWaitTime(): number {
    return this.getNextWait().waitMs;
  }

  /**
   * Retrieves the next API key based on the configured balancing strategy
   *
   * This method handles the selection logic (`roundRobin` or `random`)
   * and does not check for rate limits
   * @returns {string} The selected API key
   */
  private getApiKey(): string {
    if (this.apiKeys.length === 1) {
      return this.apiKeys[0];
    }
    if (this.apiKeyBalancing === "random") {
      const idx = Math.floor(Math.random() * this.apiKeys.length);
      return this.apiKeys[idx];
    }
    const key = this.apiKeys[this.apiKeyIndex];
    this.apiKeyIndex = (this.apiKeyIndex + 1) % this.apiKeys.length;
    return key;
  }

  /**
   * Gets a key for the next attempt of a request
   *
   * In `autoDelay` mode, waits until a key is usable, emitting `onRateLimit` events and
   * counting in `getRateLimitStatus()` while waiting. In other modes, throws if no key is usable
   * @returns {Promise<string>} The API key to send the request with
   */
  private async acquireKeyOrWait(): Promise<string> {
    let apiKey = this.acquireKey();

    // In autoDelay mode, keep waiting until a slot frees up: other queued
    // requests may take the slot we waited for, so a single wait is not enough
    if (!apiKey && this.rateLimitMode === "autoDelay") {
      const waiter = Symbol();
      const waitStart = Date.now();
      try {
        while (!apiKey) {
          const { waitMs, reason } = this.getNextWait();
          const resumeAt = Date.now() + waitMs;
          this.waiters.set(waiter, resumeAt);
          this.log(
            reason === "server"
              ? `All keys are backed off after Torn error code ${TOO_MANY_REQUESTS_CODE}. Delaying for ${waitMs}ms...`
              : `All keys are on cooldown. Delaying for ${waitMs}ms...`,
          );
          this.emitRateLimit({
            type: "waiting",
            waitMs,
            resumeAt,
            queued: this.waiters.size,
            reason,
          });
          await new Promise((resolve) => setTimeout(resolve, waitMs));
          apiKey = this.acquireKey();
        }
      } finally {
        this.waiters.delete(waiter);
      }
      this.emitRateLimit({
        type: "resumed",
        waitedMs: Date.now() - waitStart,
        queued: this.waiters.size,
      });
    }

    if (!apiKey) {
      const error = new TornRateLimitError(
        `Rate limit of ${this.maxRequestsPerMinute} requests/minute exceeded for all available keys`,
      );
      this.log("Rate limit exceeded for all keys");
      throw error;
    }

    return apiKey;
  }

  /**
   * Decides whether a failed attempt should be retried as a server-side rate limit
   * @param {unknown} error - The error thrown by the attempt
   * @param {number} retries - How many times this request has already been retried
   * @returns {boolean} True if the request should wait and be resent
   */
  private shouldRetryServerRateLimit(error: unknown, retries: number): boolean {
    return (
      this.rateLimitMode === "autoDelay" &&
      retries < this.serverRateLimitRetries &&
      isServerRateLimitError(error)
    );
  }

  /**
   * Backs a key off after Torn rejected a request on it with error code 5,
   * so no request uses it until the backoff ends
   *
   * The backoff doubles with every consecutive code 5 on the same request (10s, 20s, 40s, ...)
   * and is capped at 60s. A longer backoff already set by another request is kept
   * @param {string} apiKey - The key Torn rejected
   * @param {number} retries - How many times the request has already been retried
   */
  private blockKey(apiKey: string, retries: number) {
    const now = Date.now();
    const backoffMs = Math.min(
      SERVER_BACKOFF_BASE_MS * 2 ** retries,
      SERVER_BACKOFF_MAX_MS,
    );
    const current = this.blockedKeys.get(apiKey);
    this.blockedKeys.set(apiKey, {
      sinceSend: this.sendCount,
      until: Math.max(current?.until ?? 0, now + backoffMs),
    });
    this.log(
      `Torn returned error code ${TOO_MANY_REQUESTS_CODE} for key ${apiKey.slice(0, 5)}... ` +
        `Backing it off for ${backoffMs}ms (retry ${retries + 1}/${this.serverRateLimitRetries})`,
    );
  }

  /**
   * Clears a key's backoff after a successful response
   *
   * Only a request sent after the latest code 5 clears it: a request that was already
   * in flight says nothing about whether the key has recovered
   * @param {string} apiKey - The key the successful request used
   * @param {number} sendNumber - The successful attempt's position in `sendCount`
   */
  private unblockKey(apiKey: string, sendNumber: number) {
    const blocked = this.blockedKeys.get(apiKey);
    if (blocked && sendNumber > blocked.sinceSend) {
      this.blockedKeys.delete(apiKey);
    }
  }

  /**
   * The core method for executing a single API request
   *
   * It handles key selection, rate limiting, retries after Torn error code 5 (`autoDelay` mode),
   * request creation and response parsing
   * @template T - The expected type of the successful response data
   * @param {string} path - The API endpoint path (e.g., "/user/1234")
   * @param {Record<string, unknown>} query - The query parameters for the request
   * @returns {Promise<T>} A promise that resolves with the fetched data
   */
  private async makeRequest<T = unknown>(
    path: string,
    query: Record<string, unknown>,
  ): Promise<T> {
    this.log("Request received:", path, query);

    let apiKey = await this.acquireKeyOrWait();

    for (let retries = 0; ; retries++) {
      const sendNumber = ++this.sendCount;
      try {
        const result = await this.send<T>(apiKey, path, query);
        this.unblockKey(apiKey, sendNumber);
        return result;
      } catch (error) {
        if (!this.shouldRetryServerRateLimit(error, retries)) {
          throw error;
        }
        this.blockKey(apiKey, retries);
        apiKey = await this.acquireKeyOrWait();
      }
    }
  }

  /**
   * Sends one attempt of a request with the given key and parses the response
   * @template T - The expected type of the successful response data
   * @param {string} apiKey - The API key to authenticate with
   * @param {string} path - The API endpoint path (e.g., "/user/1234")
   * @param {Record<string, unknown>} query - The query parameters for the request
   * @returns {Promise<T>} A promise that resolves with the fetched data
   */
  private async send<T>(
    apiKey: string,
    path: string,
    query: Record<string, unknown>,
  ): Promise<T> {
    this.log(`Using API key: ${apiKey.slice(0, 5)}...`);

    const url = new URL(`${this.apiUrl}${path}`);
    for (const [key, value] of Object.entries(query)) {
      if (
        value !== undefined &&
        value !== null &&
        key !== "key" &&
        key !== "comment"
      ) {
        url.searchParams.set(key, String(value));
      }
    }
    if (this.comment) url.searchParams.set("comment", this.comment);

    const requestOptions: RequestInit = {
      headers: {
        Accept: "application/json",
        Authorization: `ApiKey ${apiKey}`,
        ...this.headers,
      },
    };

    try {
      this.log("Fetching:", url.toString());
      const response = await fetch(url.toString(), requestOptions);

      if (!response.ok) {
        const error = new Error(
          `Request failed with status ${response.status}: ${response.statusText}`,
        );
        // With the `X-Http-Status-Codes: true` header Torn sends code 5 as HTTP 429.
        // 429 is also used for other codes (key change cooldown, daily read limit), so check the body
        if (response.status === 429) {
          const body: unknown = await response.json().catch(() => undefined);
          if (isApiError(body) && body.error.code === TOO_MANY_REQUESTS_CODE) {
            httpTooManyRequestsErrors.add(error);
          }
        }
        throw error;
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (isCsvResponse(contentType)) {
        const text = await response.text();
        this.log(`Response data: <${contentType}, ${text.length} chars>`);
        return text as T;
      }

      const data: unknown = await response.json();

      if (isApiError(data)) {
        throw new TornApiError(data.error);
      }

      let resultData: T;

      if (isApiPaginatedResponse(data)) {
        resultData = new PaginatedResponse<T>(
          data as T,
          data._metadata.links.next,
          data._metadata.links.prev,
          this.requester,
        ) as unknown as T;
      } else {
        resultData = data as T;
      }

      this.log("Response data:", resultData);

      return resultData;
    } catch (error) {
      const err = isError(error)
        ? error
        : new Error(`An unknown error occurred: ${String(error)}`);
      this.log("Request failed:", err.message);

      throw err;
    }
  }

  /**
   * Returns real-time rate limit information for each API key
   *
   * `remaining` is counted against `maxRequestsPerMinute`
   * @returns {Record<string, { used: number; remaining: number; resetInMs: number }>} An object where keys are partial API keys
   * and values contain usage details
   */
  public getRateLimitInfo(): Record<
    string,
    { used: number; remaining: number; resetInMs: number }
  > {
    const now = Date.now();
    const oneMinuteAgo = now - 60_000;
    const info: Record<
      string,
      { used: number; remaining: number; resetInMs: number }
    > = {};

    for (const key of this.apiKeys) {
      const timestamps = (this.requestTimestamps.get(key) ?? []).filter(
        (ts) => ts > oneMinuteAgo,
      );
      const used = timestamps.length;
      const remaining = Math.max(0, this.maxRequestsPerMinute - used);
      const oldestRequest = timestamps[0] ?? null;
      const resetInMs = oldestRequest
        ? Math.max(0, 60_000 - (now - oldestRequest))
        : 0;

      info[key.slice(0, 5)] = {
        used,
        remaining,
        resetInMs,
      };
    }
    return info;
  }

  /**
   * Returns how many requests are currently waiting for the rate limit and when the next one wakes up
   *
   * Includes requests waiting to be resent after Torn returned error code 5
   * @returns {RateLimitStatus} The number of waiting requests and the earliest pending wake time
   */
  public getRateLimitStatus(): RateLimitStatus {
    let resumeAt: number | null = null;
    for (const wakeAt of this.waiters.values()) {
      if (resumeAt === null || wakeAt < resumeAt) resumeAt = wakeAt;
    }
    return { waiting: this.waiters.size, resumeAt };
  }
}
