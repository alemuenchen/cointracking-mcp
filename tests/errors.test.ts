import { describe, it, expect, afterEach } from "vitest";
import {
  CoinTrackingError,
  formatToolError,
  assertCredentials,
} from "../src/utils/errors.js";

describe("CoinTrackingError", () => {
  it("is an Error carrying a code and the right name", () => {
    const e = new CoinTrackingError("nope", "RATE_LIMIT");
    expect(e).toBeInstanceOf(Error);
    expect(e.name).toBe("CoinTrackingError");
    expect(e.code).toBe("RATE_LIMIT");
    expect(e.message).toBe("nope");
  });

  it("allows the code to be omitted", () => {
    expect(new CoinTrackingError("nope").code).toBeUndefined();
  });
});

describe("formatToolError", () => {
  it("prefixes a CoinTrackingError with 'CoinTracking API error:'", () => {
    expect(formatToolError(new CoinTrackingError("rate limited"))).toBe(
      "CoinTracking API error: rate limited",
    );
  });

  it("prefixes a generic Error with 'Error:'", () => {
    expect(formatToolError(new Error("boom"))).toBe("Error: boom");
  });

  it("handles non-Error thrown values", () => {
    expect(formatToolError("weird")).toBe("Unknown error: weird");
    expect(formatToolError(42)).toBe("Unknown error: 42");
  });
});

describe("assertCredentials", () => {
  const orig = {
    key: process.env.COINTRACKING_API_KEY,
    secret: process.env.COINTRACKING_API_SECRET,
  };

  afterEach(() => {
    if (orig.key === undefined) delete process.env.COINTRACKING_API_KEY;
    else process.env.COINTRACKING_API_KEY = orig.key;
    if (orig.secret === undefined) delete process.env.COINTRACKING_API_SECRET;
    else process.env.COINTRACKING_API_SECRET = orig.secret;
  });

  it("returns both credentials when set", () => {
    process.env.COINTRACKING_API_KEY = "k";
    process.env.COINTRACKING_API_SECRET = "s";
    expect(assertCredentials()).toEqual({ apiKey: "k", apiSecret: "s" });
  });

  it("throws MISSING_CREDENTIALS when a value is absent", () => {
    delete process.env.COINTRACKING_API_KEY;
    delete process.env.COINTRACKING_API_SECRET;
    try {
      assertCredentials();
      expect.unreachable("assertCredentials should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(CoinTrackingError);
      expect((e as CoinTrackingError).code).toBe("MISSING_CREDENTIALS");
    }
  });
});
