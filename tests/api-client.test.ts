import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import crypto from "node:crypto";
import {
  nextNonce,
  signRequestBody,
  coinTrackingRequest,
} from "../src/api-client.js";

describe("nextNonce", () => {
  it("is strictly increasing across rapid successive calls", () => {
    const nonces = Array.from({ length: 1000 }, () => Number(nextNonce()));
    for (let i = 1; i < nonces.length; i++) {
      expect(nonces[i]).toBeGreaterThan(nonces[i - 1]!);
    }
  });

  it("returns a numeric string", () => {
    expect(nextNonce()).toMatch(/^\d+$/);
  });
});

describe("signRequestBody", () => {
  it("computes the HMAC-SHA512 hex digest of the body keyed with the secret", () => {
    const body = "method=getBalance&nonce=123";
    const expected = crypto
      .createHmac("sha512", "secret")
      .update(body)
      .digest("hex");
    expect(signRequestBody(body, "secret")).toBe(expected);
  });

  it("is deterministic for the same body and secret", () => {
    expect(signRequestBody("a=1", "k")).toBe(signRequestBody("a=1", "k"));
  });

  it("changes when the secret changes", () => {
    expect(signRequestBody("a=1", "k1")).not.toBe(signRequestBody("a=1", "k2"));
  });
});

describe("coinTrackingRequest", () => {
  beforeEach(() => {
    process.env.COINTRACKING_API_KEY = "test-key";
    process.env.COINTRACKING_API_SECRET = "test-secret";
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.COINTRACKING_API_KEY;
    delete process.env.COINTRACKING_API_SECRET;
  });

  function mockFetch(
    impl: (url: unknown, init: { method: string; headers: Record<string, string>; body: string }) => Promise<Response>,
  ) {
    return vi.spyOn(globalThis, "fetch").mockImplementation(impl as typeof fetch);
  }

  it("posts method, a nonce, and the auth headers", async () => {
    let captured: { url: unknown; init: any } | null = null;
    mockFetch(async (url, init) => {
      captured = { url, init };
      return new Response(JSON.stringify({ success: 1, balance: {} }), { status: 200 });
    });

    await coinTrackingRequest("getBalance");

    expect(captured!.url).toBe("https://cointracking.info/api/v1/");
    expect(captured!.init.method).toBe("POST");
    expect(captured!.init.headers["Content-Type"]).toBe("application/x-www-form-urlencoded");
    expect(captured!.init.headers.Key).toBe("test-key");

    const body = captured!.init.body as string;
    const params = new URLSearchParams(body);
    expect(params.get("method")).toBe("getBalance");
    expect(params.get("nonce")).toMatch(/^\d+$/);

    // The Sign header must equal the HMAC-SHA512 of the exact body sent.
    expect(captured!.init.headers.Sign).toBe(signRequestBody(body, "test-secret"));
  });

  it("forwards extra params and skips undefined ones", async () => {
    let body = "";
    mockFetch(async (_url, init) => {
      body = init.body;
      return new Response(JSON.stringify({ success: 1 }), { status: 200 });
    });

    await coinTrackingRequest("getTrades", { limit: 50, order: "DESC", start: undefined });

    const params = new URLSearchParams(body);
    expect(params.get("limit")).toBe("50");
    expect(params.get("order")).toBe("DESC");
    expect(params.has("start")).toBe(false);
  });

  it("throws a RATE_LIMIT error on HTTP 429", async () => {
    mockFetch(async () => new Response("", { status: 429 }));
    await expect(coinTrackingRequest("getBalance")).rejects.toMatchObject({
      code: "RATE_LIMIT",
    });
  });

  it("throws an HTTP_<status> error on a non-ok response", async () => {
    mockFetch(async () => new Response("server boom", { status: 500, statusText: "Internal Server Error" }));
    await expect(coinTrackingRequest("getBalance")).rejects.toMatchObject({
      code: "HTTP_500",
    });
  });

  it("throws BAD_JSON when the response body is not JSON", async () => {
    mockFetch(async () => new Response("<html>not json</html>", { status: 200 }));
    await expect(coinTrackingRequest("getBalance")).rejects.toMatchObject({
      code: "BAD_JSON",
    });
  });

  it("throws API_ERROR when the API returns success:0", async () => {
    mockFetch(async () => new Response(JSON.stringify({ success: 0, error: "Invalid API key" }), { status: 200 }));
    await expect(coinTrackingRequest("getBalance")).rejects.toMatchObject({
      code: "API_ERROR",
    });
  });

  it("wraps a network failure as a NETWORK error", async () => {
    mockFetch(async () => {
      throw new Error("ECONNREFUSED");
    });
    await expect(coinTrackingRequest("getBalance")).rejects.toMatchObject({
      code: "NETWORK",
    });
  });

  it("returns the parsed JSON on success", async () => {
    mockFetch(async () => new Response(JSON.stringify({ success: 1, foo: "bar" }), { status: 200 }));
    const result = await coinTrackingRequest<{ success: number; foo: string }>("getBalance");
    expect(result).toEqual({ success: 1, foo: "bar" });
  });
});
