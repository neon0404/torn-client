/**
 * Defines the rate limit handling strategy for API requests
 *
 * @category Core
 */
export type RateLimitMode = "autoDelay" | "throwOnLimit" | "ignore";

/**
 * Defines the algorithm for distributing requests across multiple API keys
 *
 * @category Core
 */
export type ApiKeyBalancing = "roundRobin" | "random";

/**
 * Core function for making API requests
 * It's generic, allowing the caller to specify the expected return type
 *
 * @template T The expected type of the response data
 * @param path The API endpoint path (e.g., "/user/profile")
 * @param params The query parameters for the request
 * @returns A Promise that resolves to the response data of type T
 *
 * @category Core
 */
export type Requester = <T = unknown>(
  path: string,
  params: Record<string, unknown>,
) => Promise<T>;

/**
 * Why a request is waiting for the rate limit
 *
 * - `client`: this client's own counter is full: every key already sent `maxRequestsPerMinute`
 *   requests in the last 60 seconds
 * - `server`: Torn rejected a request with error code 5 ("Too many requests"), e.g. because another
 *   tool or client uses the same user's budget, so the key is backed off before it is used again
 *
 * @category Core
 */
export type RateLimitWaitReason = "client" | "server";

/**
 * Emitted through the `onRateLimit` option while requests are held back by the
 * rate limiter (`autoDelay` mode only)
 *
 * - `waiting`: a request found no usable key and is about to sleep, either because every key is at
 *   its `maxRequestsPerMinute` limit or because Torn answered with error code 5 (see `reason`).
 *   Emitted each time a request (re-)enters the delay loop, so a request that wakes up and loses
 *   the freed slot to another one emits `waiting` again with a new `resumeAt`
 * - `resumed`: a request that had been waiting got a key and is being sent (or resent)
 *
 * Events never contain API keys
 *
 * @category Core
 */
export type RateLimitEvent =
  | {
      type: "waiting";
      /** How long this request will sleep before trying again, in milliseconds */
      waitMs: number;
      /** When this request will try again, as a Unix timestamp in milliseconds (`Date.now() + waitMs`) */
      resumeAt: number;
      /** Number of requests currently waiting, including this one */
      queued: number;
      /**
       * What this wait is for: `client` when the client's own per-key counter is full,
       * `server` when the key is backed off after Torn returned error code 5
       */
      reason: RateLimitWaitReason;
    }
  | {
      type: "resumed";
      /** Total time this request spent waiting, in milliseconds */
      waitedMs: number;
      /** Number of requests still waiting after this one resumed */
      queued: number;
    };

/**
 * Callback that receives {@link RateLimitEvent}s
 *
 * It is called synchronously from inside the request; errors it throws
 * (or rejections, if it returns a promise) are caught and never affect the request
 *
 * @category Core
 */
export type RateLimitListener = (event: RateLimitEvent) => void;

/**
 * Snapshot of requests currently held back by the rate limiter
 * (waiting for the client's own counter or for a server-side backoff after error code 5)
 *
 * @category Core
 */
export interface RateLimitStatus {
  /** Number of requests currently waiting for a free key. Always 0 outside `autoDelay` mode */
  waiting: number;
  /** Earliest time a waiting request will try again (Unix timestamp in milliseconds), or `null` if nothing is waiting */
  resumeAt: number | null;
}
