/* eslint-disable @typescript-eslint/no-explicit-any */

import { RequestHandler } from "../../src/client/requester";
import { TornApiError, TornRateLimitError } from "../../src";

const mockFetch = jest.spyOn(global, "fetch");

describe("RequestHandler", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockFetch.mockReset();
    // Unit tests must never reach the real API
    mockFetch.mockImplementation(() =>
      Promise.reject(new Error("Unexpected network call in unit test")),
    );
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe("API Key Balancing", () => {
    it("should rotate keys using roundRobin strategy", () => {
      const apiKeys = ["KEY1", "KEY2", "KEY3"];
      const handler = new RequestHandler({
        apiKeys,
        apiKeyBalancing: "roundRobin",
      });

      const getApiKey = () => (handler as any).getApiKey();

      expect(getApiKey()).toBe("KEY1");
      expect(getApiKey()).toBe("KEY2");
      expect(getApiKey()).toBe("KEY3");
      expect(getApiKey()).toBe("KEY1");
    });

    it("should select a random key when using random strategy", () => {
      const apiKeys = ["KEY1", "KEY2", "KEY3"];
      const handler = new RequestHandler({
        apiKeys,
        apiKeyBalancing: "random",
      });
      const getApiKey = () => (handler as any).getApiKey();

      const selectedKey = getApiKey();
      expect(apiKeys).toContain(selectedKey);
    });
  });

  describe("Rate Limiting Modes", () => {
    it("should prevent requests when limit is reached", () => {
      const handler = new RequestHandler({ apiKeys: ["KEY1"] });
      const now = Date.now();
      const timestamps = (handler as any).requestTimestamps.get("KEY1");

      for (let i = 0; i < 100; i++) {
        timestamps.push(now);
      }

      const isAvailable = (handler as any).isKeyAvailable("KEY1");
      expect(isAvailable).toBe(false);
    });

    it("should calculate correct wait time", () => {
      const handler = new RequestHandler({ apiKeys: ["KEY1"] });
      const now = Date.now();
      const timestamps = (handler as any).requestTimestamps.get("KEY1");

      const oldestRequestTimestamp = now - 50000;
      timestamps.push(oldestRequestTimestamp);
      for (let i = 0; i < 99; i++) {
        timestamps.push(now);
      }

      const waitTime = (handler as any).getMinWaitTime();
      expect(waitTime).toBeGreaterThanOrEqual(10000);
      expect(waitTime).toBeLessThan(10200);
    });

    it('should throw TornRateLimitError in "throwOnLimit" mode', async () => {
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        rateLimitMode: "throwOnLimit",
      });
      const now = Date.now();
      const timestamps = (handler as any).requestTimestamps.get("KEY1");
      for (let i = 0; i < 100; i++) {
        timestamps.push(now);
      }

      await expect((handler as any).makeRequest("/test", {})).rejects.toThrow(
        TornRateLimitError,
      );
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should delay request in "autoDelay" mode', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true })),
      );

      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        rateLimitMode: "autoDelay",
      });
      const now = Date.now();
      const timestamps = (handler as any).requestTimestamps.get("KEY1");

      timestamps.push(now - 55000);
      for (let i = 0; i < 99; i++) {
        timestamps.push(now);
      }

      const requestPromise = (handler as any).makeRequest("/test", {});

      expect(mockFetch).not.toHaveBeenCalled();

      await jest.advanceTimersByTimeAsync(5200);

      await requestPromise;

      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should ignore rate limits in "ignore" mode', async () => {
      mockFetch.mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true })),
      );
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        rateLimitMode: "ignore",
      });
      const now = Date.now();
      const timestamps = (handler as any).requestTimestamps.get("KEY1");
      for (let i = 0; i < 100; i++) {
        timestamps.push(now);
      }

      await (handler as any).makeRequest("/test", {});

      expect(mockFetch).toHaveBeenCalledTimes(1);
    });
  });

  describe("API Response Handling", () => {
    it("should correctly parse a successful JSON response", async () => {
      const mockData = { user: "test", level: 10 };
      mockFetch.mockResolvedValueOnce(new Response(JSON.stringify(mockData)));
      const handler = new RequestHandler({ apiKeys: ["KEY1"] });

      const response = await (handler as any).makeRequest("/user", {});
      expect(response).toEqual(mockData);
    });

    it("should throw TornApiError on API error response", async () => {
      const errorPayload = { error: { code: 2, error: "Incorrect key" } };
      mockFetch.mockImplementation(async () =>
        Promise.resolve(new Response(JSON.stringify(errorPayload))),
      );
      const handler = new RequestHandler({ apiKeys: ["KEY1"] });

      await expect((handler as any).makeRequest("/test", {})).rejects.toThrow(
        TornApiError,
      );
      await expect(
        (handler as any).makeRequest("/test", {}),
      ).rejects.toMatchObject({
        code: 2,
        message: "Incorrect key",
      });
    });

    it("should throw a generic error on non-200 HTTP status", async () => {
      mockFetch.mockResolvedValueOnce(
        new Response("Internal Server Error", { status: 500 }),
      );
      const handler = new RequestHandler({ apiKeys: ["KEY1"] });

      await expect((handler as any).makeRequest("/test", {})).rejects.toThrow();
    });

    it("should return CSV responses as text instead of failing to parse them", async () => {
      const csv = "id,name\n1,Chedburn\n";
      mockFetch.mockResolvedValueOnce(
        new Response(csv, { headers: { "Content-Type": "text/csv" } }),
      );
      const handler = new RequestHandler({ apiKeys: ["KEY1"] });

      await expect(
        (handler as any).makeRequest("/user/snapshot", {}),
      ).resolves.toBe(csv);
    });

    it("should keep the original error when it is not an Error instance of this realm", async () => {
      const foreignError = { name: "SyntaxError", message: "Unexpected token" };
      mockFetch.mockRejectedValueOnce(foreignError);
      const handler = new RequestHandler({ apiKeys: ["KEY1"] });

      await expect((handler as any).makeRequest("/test", {})).rejects.toBe(
        foreignError,
      );
    });
  });

  describe("Concurrent requests", () => {
    const okResponse = () =>
      Promise.resolve(new Response(JSON.stringify({ ok: true })));

    it('should not exceed the limit with parallel requests in "throwOnLimit" mode', async () => {
      mockFetch.mockImplementation(okResponse);
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        rateLimitMode: "throwOnLimit",
      });

      const results = await Promise.allSettled(
        Array.from({ length: 101 }, () =>
          (handler as any).makeRequest("/test", {}),
        ),
      );

      expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(100);
      const rejected = results.filter((r) => r.status === "rejected");
      expect(rejected).toHaveLength(1);
      expect((rejected[0] as PromiseRejectedResult).reason).toBeInstanceOf(
        TornRateLimitError,
      );
      expect(mockFetch).toHaveBeenCalledTimes(100);
    });

    it('should queue parallel requests over the limit in "autoDelay" mode', async () => {
      mockFetch.mockImplementation(okResponse);
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        rateLimitMode: "autoDelay",
      });

      const all = Promise.all(
        Array.from({ length: 101 }, () =>
          (handler as any).makeRequest("/test", {}),
        ),
      );

      await jest.advanceTimersByTimeAsync(0);
      expect(mockFetch).toHaveBeenCalledTimes(100);

      await jest.advanceTimersByTimeAsync(60_200);
      await all;
      expect(mockFetch).toHaveBeenCalledTimes(101);
    });

    it("should find the only available key with random balancing", () => {
      const handler = new RequestHandler({
        apiKeys: ["KEY1", "KEY2", "KEY3"],
        apiKeyBalancing: "random",
      });
      const now = Date.now();
      for (const key of ["KEY1", "KEY3"]) {
        const timestamps = (handler as any).requestTimestamps.get(key);
        for (let i = 0; i < 100; i++) timestamps.push(now);
      }

      for (let i = 0; i < 20; i++) {
        expect((handler as any).acquireKey()).toBe("KEY2");
        (handler as any).requestTimestamps.set("KEY2", []);
      }
    });
  });

  describe("Observing rate limiting", () => {
    const okResponse = () =>
      Promise.resolve(new Response(JSON.stringify({ ok: true })));

    /**
     * Fills KEY1 so the next free slot opens in 5100ms (oldest request 55s ago)
     * and the rest open in 60100ms
     */
    const fillKey = (handler: RequestHandler) => {
      const now = Date.now();
      const timestamps = (handler as any).requestTimestamps.get("KEY1");
      timestamps.push(now - 55_000);
      for (let i = 0; i < 99; i++) timestamps.push(now);
      return now;
    };

    it("should emit waiting then resumed for a single request over the limit", async () => {
      mockFetch.mockImplementation(okResponse);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({ apiKeys: ["KEY1"], onRateLimit });
      const now = fillKey(handler);

      const request = (handler as any).makeRequest("/test", {});
      await jest.advanceTimersByTimeAsync(0);

      expect(onRateLimit.mock.calls).toEqual([
        [
          {
            type: "waiting",
            waitMs: 5100,
            resumeAt: now + 5100,
            queued: 1,
            reason: "client",
          },
        ],
      ]);
      expect(mockFetch).not.toHaveBeenCalled();

      await jest.advanceTimersByTimeAsync(5100);
      await request;

      expect(onRateLimit.mock.calls).toEqual([
        [
          {
            type: "waiting",
            waitMs: 5100,
            resumeAt: now + 5100,
            queued: 1,
            reason: "client",
          },
        ],
        [{ type: "resumed", waitedMs: 5100, queued: 0 }],
      ]);
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it("should report queue sizes for concurrent requests and resume each of them", async () => {
      mockFetch.mockImplementation(okResponse);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({ apiKeys: ["KEY1"], onRateLimit });
      const now = fillKey(handler);

      const all = Promise.all(
        Array.from({ length: 3 }, () =>
          (handler as any).makeRequest("/test", {}),
        ),
      );
      await jest.advanceTimersByTimeAsync(0);

      expect(onRateLimit.mock.calls.map(([event]) => event)).toEqual([
        {
          type: "waiting",
          waitMs: 5100,
          resumeAt: now + 5100,
          queued: 1,
          reason: "client",
        },
        {
          type: "waiting",
          waitMs: 5100,
          resumeAt: now + 5100,
          queued: 2,
          reason: "client",
        },
        {
          type: "waiting",
          waitMs: 5100,
          resumeAt: now + 5100,
          queued: 3,
          reason: "client",
        },
      ]);
      onRateLimit.mockClear();

      // One slot frees up: the first request takes it, the other two must wait again
      await jest.advanceTimersByTimeAsync(5100);
      expect(onRateLimit.mock.calls.map(([event]) => event)).toEqual([
        { type: "resumed", waitedMs: 5100, queued: 2 },
        {
          type: "waiting",
          waitMs: 55_000,
          resumeAt: now + 60_100,
          queued: 2,
          reason: "client",
        },
        {
          type: "waiting",
          waitMs: 55_000,
          resumeAt: now + 60_100,
          queued: 2,
          reason: "client",
        },
      ]);
      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 2,
        resumeAt: now + 60_100,
      });
      onRateLimit.mockClear();

      await jest.advanceTimersByTimeAsync(55_000);
      await all;

      expect(onRateLimit.mock.calls.map(([event]) => event)).toEqual([
        { type: "resumed", waitedMs: 60_100, queued: 1 },
        { type: "resumed", waitedMs: 60_100, queued: 0 },
      ]);
      expect(mockFetch).toHaveBeenCalledTimes(3);
      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 0,
        resumeAt: null,
      });
    });

    it.each([
      [
        "throws",
        () => {
          throw new Error("listener failed");
        },
      ],
      ["returns a rejected promise", () => Promise.reject(new Error("nope"))],
    ])(
      "should complete the request when the callback %s",
      async (_, listener) => {
        mockFetch.mockImplementation(okResponse);
        const onRateLimit = jest.fn(listener);
        const handler = new RequestHandler({ apiKeys: ["KEY1"], onRateLimit });
        fillKey(handler);

        const request = (handler as any).makeRequest("/test", {});
        await jest.advanceTimersByTimeAsync(5100);

        await expect(request).resolves.toEqual({ ok: true });
        expect(onRateLimit).toHaveBeenCalledTimes(2);
        expect(handler.getRateLimitStatus()).toEqual({
          waiting: 0,
          resumeAt: null,
        });
      },
    );

    it('should not emit events in "throwOnLimit" mode', async () => {
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        rateLimitMode: "throwOnLimit",
        onRateLimit,
      });
      fillKey(handler);

      await expect((handler as any).makeRequest("/test", {})).rejects.toThrow(
        TornRateLimitError,
      );
      expect(onRateLimit).not.toHaveBeenCalled();
      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 0,
        resumeAt: null,
      });
    });

    it('should not emit events in "ignore" mode', async () => {
      mockFetch.mockImplementation(okResponse);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        rateLimitMode: "ignore",
        onRateLimit,
      });
      fillKey(handler);

      const request = (handler as any).makeRequest("/test", {});
      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 0,
        resumeAt: null,
      });
      await request;

      expect(onRateLimit).not.toHaveBeenCalled();
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it("should reflect the waiting state in getRateLimitStatus", async () => {
      mockFetch.mockImplementation(okResponse);
      const handler = new RequestHandler({ apiKeys: ["KEY1"] });
      const now = fillKey(handler);

      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 0,
        resumeAt: null,
      });

      const request = (handler as any).makeRequest("/test", {});
      await jest.advanceTimersByTimeAsync(1000);
      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 1,
        resumeAt: now + 5100,
      });

      await jest.advanceTimersByTimeAsync(4100);
      await request;
      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 0,
        resumeAt: null,
      });
    });

    it("should stop counting a request that throws while waiting", async () => {
      const handler = new RequestHandler({ apiKeys: ["KEY1"] });
      fillKey(handler);
      const acquireKey = jest
        .spyOn(handler as any, "acquireKey")
        .mockReturnValueOnce(null)
        .mockImplementationOnce(() => {
          throw new Error("boom");
        });

      // Catch right away so the rejection is not unhandled while timers advance
      const outcome = (handler as any)
        .makeRequest("/test", {})
        .catch((error: Error) => error);
      await jest.advanceTimersByTimeAsync(5100);

      expect(await outcome).toEqual(new Error("boom"));

      expect(acquireKey).toHaveBeenCalledTimes(2);
      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 0,
        resumeAt: null,
      });
    });
  });

  describe("Server-side rate limit (error code 5)", () => {
    const okResponse = () =>
      Promise.resolve(new Response(JSON.stringify({ ok: true })));
    const apiErrorResponse = (code: number, error: string) => () =>
      Promise.resolve(new Response(JSON.stringify({ error: { code, error } })));
    const tooManyRequests = apiErrorResponse(5, "Too many requests");
    const http429 = (code: number) => () =>
      Promise.resolve(
        new Response(
          JSON.stringify({ error: { code, error: "Too many requests" } }),
          { status: 429, statusText: "Too Many Requests" },
        ),
      );
    /** The key sent with the n-th (0-based) fetch call */
    const keyOfCall = (n: number) =>
      (mockFetch.mock.calls[n][1]?.headers as Record<string, string>)
        .Authorization;
    const events = (listener: jest.Mock) =>
      listener.mock.calls.map(([event]) => event);

    it("should wait 10s and resend after a single code 5", async () => {
      mockFetch
        .mockImplementationOnce(tooManyRequests)
        .mockImplementation(okResponse);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({ apiKeys: ["KEY1"], onRateLimit });
      const start = Date.now();

      const request = (handler as any).makeRequest("/test", {});
      await jest.advanceTimersByTimeAsync(0);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(events(onRateLimit)).toEqual([
        {
          type: "waiting",
          waitMs: 10_000,
          resumeAt: start + 10_000,
          queued: 1,
          reason: "server",
        },
      ]);
      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 1,
        resumeAt: start + 10_000,
      });

      await jest.advanceTimersByTimeAsync(9_999);
      expect(mockFetch).toHaveBeenCalledTimes(1);

      await jest.advanceTimersByTimeAsync(1);
      await expect(request).resolves.toEqual({ ok: true });

      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(events(onRateLimit)).toEqual([
        expect.objectContaining({ type: "waiting", reason: "server" }),
        { type: "resumed", waitedMs: 10_000, queued: 0 },
      ]);
      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 0,
        resumeAt: null,
      });
      // The successful resend cleared the backoff
      expect((handler as any).blockedKeys.size).toBe(0);
    });

    it("should back off 10s, 20s, 40s and then throw the original TornApiError", async () => {
      mockFetch.mockImplementation(tooManyRequests);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({ apiKeys: ["KEY1"], onRateLimit });

      const outcome = (handler as any)
        .makeRequest("/test", {})
        .catch((error: Error) => error);
      await jest.advanceTimersByTimeAsync(0);
      expect(mockFetch).toHaveBeenCalledTimes(1);

      for (const [waitMs, calls] of [
        [10_000, 2],
        [20_000, 3],
        [40_000, 4],
      ]) {
        await jest.advanceTimersByTimeAsync(waitMs - 1);
        expect(mockFetch).toHaveBeenCalledTimes(calls - 1);
        await jest.advanceTimersByTimeAsync(1);
        expect(mockFetch).toHaveBeenCalledTimes(calls);
      }

      const error = await outcome;
      expect(error).toBeInstanceOf(TornApiError);
      expect(error).toMatchObject({ code: 5, message: "Too many requests" });
      expect(mockFetch).toHaveBeenCalledTimes(4);

      const waits = events(onRateLimit).filter((e) => e.type === "waiting");
      expect(waits.map((e) => [e.waitMs, e.reason])).toEqual([
        [10_000, "server"],
        [20_000, "server"],
        [40_000, "server"],
      ]);
      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 0,
        resumeAt: null,
      });
    });

    it("should cap the backoff at 60s", async () => {
      mockFetch.mockImplementation(tooManyRequests);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        onRateLimit,
        serverRateLimitRetries: 5,
      });

      const outcome = (handler as any)
        .makeRequest("/test", {})
        .catch((error: Error) => error);
      await jest.advanceTimersByTimeAsync(10_000 + 20_000 + 40_000 + 60_000);
      await jest.advanceTimersByTimeAsync(60_000);

      expect(await outcome).toMatchObject({ code: 5 });
      expect(mockFetch).toHaveBeenCalledTimes(6);
      expect(
        events(onRateLimit)
          .filter((e) => e.type === "waiting")
          .map((e) => e.waitMs),
      ).toEqual([10_000, 20_000, 40_000, 60_000, 60_000]);
    });

    it("should throw immediately and not back off when serverRateLimitRetries is 0", async () => {
      mockFetch
        .mockImplementationOnce(tooManyRequests)
        .mockImplementation(okResponse);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        onRateLimit,
        serverRateLimitRetries: 0,
      });

      const error = await (handler as any)
        .makeRequest("/test", {})
        .catch((e: Error) => e);
      expect(error).toBeInstanceOf(TornApiError);
      expect(error).toMatchObject({ code: 5 });
      expect(onRateLimit).not.toHaveBeenCalled();

      // The key is not backed off, so the next request is sent right away
      await expect((handler as any).makeRequest("/test", {})).resolves.toEqual({
        ok: true,
      });
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });

    it("should make other requests on a backed-off key wait instead of sending them", async () => {
      mockFetch
        .mockImplementationOnce(tooManyRequests)
        .mockImplementation(okResponse);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({ apiKeys: ["KEY1"], onRateLimit });
      const start = Date.now();

      const first = (handler as any).makeRequest("/test", {});
      await jest.advanceTimersByTimeAsync(1_000);
      onRateLimit.mockClear();

      const second = (handler as any).makeRequest("/test", {});
      await jest.advanceTimersByTimeAsync(0);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(events(onRateLimit)).toEqual([
        {
          type: "waiting",
          waitMs: 9_000,
          resumeAt: start + 10_000,
          queued: 2,
          reason: "server",
        },
      ]);
      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 2,
        resumeAt: start + 10_000,
      });

      await jest.advanceTimersByTimeAsync(9_000);
      await expect(Promise.all([first, second])).resolves.toEqual([
        { ok: true },
        { ok: true },
      ]);
      expect(mockFetch).toHaveBeenCalledTimes(3);
      expect(handler.getRateLimitStatus()).toEqual({
        waiting: 0,
        resumeAt: null,
      });
    });

    it("should skip a backed-off key and use another one", async () => {
      mockFetch
        .mockImplementationOnce(tooManyRequests)
        .mockImplementation(okResponse);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({
        apiKeys: ["KEY1", "KEY2"],
        onRateLimit,
      });

      await expect((handler as any).makeRequest("/test", {})).resolves.toEqual({
        ok: true,
      });
      expect(keyOfCall(0)).toBe("ApiKey KEY1");
      expect(keyOfCall(1)).toBe("ApiKey KEY2");

      // Round robin would pick KEY1 next, but it is still backed off
      await (handler as any).makeRequest("/test", {});
      expect(keyOfCall(2)).toBe("ApiKey KEY2");

      expect(onRateLimit).not.toHaveBeenCalled();
      expect(mockFetch).toHaveBeenCalledTimes(3);
    });

    it("should not clear the backoff when a request sent before the code 5 succeeds", async () => {
      // Request A is slow and succeeds; request B, sent at the same time, gets code 5
      mockFetch
        .mockImplementationOnce(
          () =>
            new Promise((resolve) =>
              setTimeout(
                () => resolve(new Response(JSON.stringify({ ok: true }))),
                500,
              ),
            ),
        )
        .mockImplementationOnce(tooManyRequests)
        .mockImplementation(okResponse);
      const handler = new RequestHandler({ apiKeys: ["KEY1"] });

      const a = (handler as any).makeRequest("/a", {});
      const b = (handler as any).makeRequest("/b", {});
      await jest.advanceTimersByTimeAsync(500);
      await a;

      const c = (handler as any).makeRequest("/c", {});
      await jest.advanceTimersByTimeAsync(0);
      expect(mockFetch).toHaveBeenCalledTimes(2);

      await jest.advanceTimersByTimeAsync(9_500);
      await Promise.all([b, c]);
      expect(mockFetch).toHaveBeenCalledTimes(4);
    });

    it.each([
      [0, "Unknown error"],
      [2, "Incorrect key"],
      [8, "IP block"],
      [11, "Key change error"],
      [14, "Daily read limit reached"],
    ])("should not retry error code %i", async (code, message) => {
      mockFetch.mockImplementation(apiErrorResponse(code, message));
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({ apiKeys: ["KEY1"], onRateLimit });

      await expect(
        (handler as any).makeRequest("/test", {}),
      ).rejects.toMatchObject({ name: "TornApiError", code, message });
      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(onRateLimit).not.toHaveBeenCalled();
    });

    it("should retry an HTTP 429 whose body is code 5 (X-Http-Status-Codes header)", async () => {
      mockFetch
        .mockImplementationOnce(http429(5))
        .mockImplementation(okResponse);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        onRateLimit,
        headers: { "X-Http-Status-Codes": "true" },
      });

      const request = (handler as any).makeRequest("/test", {});
      await jest.advanceTimersByTimeAsync(10_000);

      await expect(request).resolves.toEqual({ ok: true });
      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(onRateLimit).toHaveBeenCalledWith(
        expect.objectContaining({ type: "waiting", reason: "server" }),
      );
    });

    it("should keep the previous HTTP 429 error once retries are exhausted", async () => {
      mockFetch.mockImplementation(http429(5));
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        serverRateLimitRetries: 1,
      });

      const outcome = (handler as any)
        .makeRequest("/test", {})
        .catch((error: Error) => error);
      await jest.advanceTimersByTimeAsync(10_000);

      const error = await outcome;
      expect(error).not.toBeInstanceOf(TornApiError);
      expect(error.message).toBe(
        "Request failed with status 429: Too Many Requests",
      );
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });

    it("should not retry an HTTP 429 with another error code", async () => {
      mockFetch.mockImplementation(http429(14));
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({ apiKeys: ["KEY1"], onRateLimit });

      await expect((handler as any).makeRequest("/test", {})).rejects.toThrow(
        "Request failed with status 429: Too Many Requests",
      );
      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(onRateLimit).not.toHaveBeenCalled();
    });

    it.each(["throwOnLimit", "ignore"] as const)(
      'should not retry or emit events in "%s" mode',
      async (rateLimitMode) => {
        mockFetch
          .mockImplementationOnce(tooManyRequests)
          .mockImplementation(okResponse);
        const onRateLimit = jest.fn();
        const handler = new RequestHandler({
          apiKeys: ["KEY1"],
          rateLimitMode,
          onRateLimit,
        });

        await expect(
          (handler as any).makeRequest("/test", {}),
        ).rejects.toMatchObject({ name: "TornApiError", code: 5 });
        expect(mockFetch).toHaveBeenCalledTimes(1);

        // Nothing is backed off: the next request goes out immediately
        await expect(
          (handler as any).makeRequest("/test", {}),
        ).resolves.toEqual({ ok: true });
        expect(mockFetch).toHaveBeenCalledTimes(2);
        expect(onRateLimit).not.toHaveBeenCalled();
        expect(handler.getRateLimitStatus()).toEqual({
          waiting: 0,
          resumeAt: null,
        });
      },
    );

    it("should retry code 5 for paginated .next() calls", async () => {
      mockFetch
        .mockImplementationOnce(() =>
          Promise.resolve(
            new Response(
              JSON.stringify({
                items: [1],
                _metadata: {
                  links: {
                    next: "https://api.torn.com/v2/test?offset=1",
                    prev: null,
                  },
                },
              }),
            ),
          ),
        )
        .mockImplementationOnce(tooManyRequests)
        .mockImplementation(okResponse);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({ apiKeys: ["KEY1"], onRateLimit });

      const page = await (handler as any).makeRequest("/test", {});
      const next = page.next();
      await jest.advanceTimersByTimeAsync(0);
      expect(events(onRateLimit)).toEqual([
        expect.objectContaining({
          type: "waiting",
          waitMs: 10_000,
          reason: "server",
        }),
      ]);

      await jest.advanceTimersByTimeAsync(10_000);
      await expect(next).resolves.toEqual({ ok: true });
      expect(mockFetch).toHaveBeenCalledTimes(3);
      expect(mockFetch.mock.calls[2][0]).toBe(
        "https://api.torn.com/v2/test?offset=1",
      );
    });

    it("should never put API keys in events or errors", async () => {
      const secret = "SECRETKEY1234567";
      mockFetch.mockImplementation(tooManyRequests);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({
        apiKeys: [secret],
        onRateLimit,
        serverRateLimitRetries: 1,
      });

      const outcome = (handler as any)
        .makeRequest("/test", {})
        .catch((error: Error) => error);
      await jest.advanceTimersByTimeAsync(10_000);
      const error = await outcome;

      expect(JSON.stringify(onRateLimit.mock.calls)).not.toContain(secret);
      expect(String(error)).not.toContain(secret);
      expect(JSON.stringify(error)).not.toContain(secret);
      expect(Object.keys(handler.getRateLimitInfo())).toEqual(["SECRE"]);
    });

    it("should complete the retry when the callback throws", async () => {
      mockFetch
        .mockImplementationOnce(tooManyRequests)
        .mockImplementation(okResponse);
      const onRateLimit = jest.fn(() => {
        throw new Error("listener failed");
      });
      const handler = new RequestHandler({ apiKeys: ["KEY1"], onRateLimit });

      const request = (handler as any).makeRequest("/test", {});
      await jest.advanceTimersByTimeAsync(10_000);

      await expect(request).resolves.toEqual({ ok: true });
      expect(onRateLimit).toHaveBeenCalledTimes(2);
    });

    it.each([-1, 1.5, NaN])(
      "should reject serverRateLimitRetries: %p",
      (serverRateLimitRetries) => {
        expect(
          () =>
            new RequestHandler({ apiKeys: ["KEY1"], serverRateLimitRetries }),
        ).toThrow(RangeError);
      },
    );
  });

  describe("maxRequestsPerMinute", () => {
    const okResponse = () =>
      Promise.resolve(new Response(JSON.stringify({ ok: true })));

    it("should throttle at the configured limit and report remaining against it", async () => {
      mockFetch.mockImplementation(okResponse);
      const onRateLimit = jest.fn();
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        maxRequestsPerMinute: 90,
        onRateLimit,
      });
      const start = Date.now();

      await Promise.all(
        Array.from({ length: 10 }, () =>
          (handler as any).makeRequest("/test", {}),
        ),
      );
      expect(handler.getRateLimitInfo().KEY1).toEqual({
        used: 10,
        remaining: 80,
        resetInMs: 60_000,
      });

      const all = Promise.all(
        Array.from({ length: 81 }, () =>
          (handler as any).makeRequest("/test", {}),
        ),
      );
      await jest.advanceTimersByTimeAsync(0);

      expect(mockFetch).toHaveBeenCalledTimes(90);
      expect(handler.getRateLimitInfo().KEY1).toMatchObject({
        used: 90,
        remaining: 0,
      });
      expect(onRateLimit).toHaveBeenCalledWith({
        type: "waiting",
        waitMs: 60_100,
        resumeAt: start + 60_100,
        queued: 1,
        reason: "client",
      });

      await jest.advanceTimersByTimeAsync(60_100);
      await all;
      expect(mockFetch).toHaveBeenCalledTimes(91);
    });

    it("should wait for the request at index length - limit to expire", () => {
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        maxRequestsPerMinute: 90,
      });
      const now = Date.now();
      const timestamps = (handler as any).requestTimestamps.get("KEY1");
      // 91 requests: the oldest two are 50s and 40s old, the rest are new.
      // With a limit of 90, a slot frees when the 40s old one (index 1) expires
      timestamps.push(now - 50_000, now - 40_000);
      for (let i = 0; i < 89; i++) timestamps.push(now);

      expect((handler as any).isKeyAvailable("KEY1")).toBe(false);
      expect((handler as any).getMinWaitTime()).toBe(20_100);
    });

    it("should mention the configured limit in TornRateLimitError", async () => {
      const handler = new RequestHandler({
        apiKeys: ["KEY1"],
        rateLimitMode: "throwOnLimit",
        maxRequestsPerMinute: 1,
      });
      (handler as any).requestTimestamps.get("KEY1").push(Date.now());

      await expect((handler as any).makeRequest("/test", {})).rejects.toThrow(
        new TornRateLimitError(
          "Rate limit of 1 requests/minute exceeded for all available keys",
        ),
      );
    });

    it("should default to 100", () => {
      const handler = new RequestHandler({ apiKeys: ["KEY1"] });
      expect(handler.getRateLimitInfo().KEY1).toEqual({
        used: 0,
        remaining: 100,
        resetInMs: 0,
      });
    });

    it.each([0, 101, 1.5, -1, NaN])(
      "should reject maxRequestsPerMinute: %p",
      (maxRequestsPerMinute) => {
        expect(
          () => new RequestHandler({ apiKeys: ["KEY1"], maxRequestsPerMinute }),
        ).toThrow(RangeError);
      },
    );
  });
});
