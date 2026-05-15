import { describe, it, expect } from "vitest";
import { z } from "zod";
import { getTradesSchema } from "../src/tools/get-trades.js";
import { getGainsSchema } from "../src/tools/get-gains.js";
import { getGroupedBalanceSchema } from "../src/tools/get-grouped-balance.js";
import { getHistoricalCurrencySchema } from "../src/tools/get-historical-currency.js";
import { getHistoricalSummarySchema } from "../src/tools/get-historical-summary.js";

// The tool modules export Zod raw shapes; wrap them to validate inputs.
const trades = z.object(getTradesSchema);
const gains = z.object(getGainsSchema);
const grouped = z.object(getGroupedBalanceSchema);
const histCurrency = z.object(getHistoricalCurrencySchema);
const histSummary = z.object(getHistoricalSummarySchema);

describe("getTradesSchema", () => {
  it("accepts an empty object — every field is optional", () => {
    expect(trades.safeParse({}).success).toBe(true);
  });

  it("accepts a full set of valid filters", () => {
    expect(
      trades.safeParse({ limit: 100, order: "ASC", start: 1700000000, end: 1700003600, trade_prices: 1 }).success,
    ).toBe(true);
  });

  it("rejects a non-positive or non-integer limit", () => {
    expect(trades.safeParse({ limit: 0 }).success).toBe(false);
    expect(trades.safeParse({ limit: -5 }).success).toBe(false);
    expect(trades.safeParse({ limit: 1.5 }).success).toBe(false);
  });

  it("rejects an invalid sort order", () => {
    expect(trades.safeParse({ order: "SIDEWAYS" }).success).toBe(false);
  });

  it("rejects a negative timestamp", () => {
    expect(trades.safeParse({ start: -1 }).success).toBe(false);
  });

  it("rejects trade_prices values other than 0 or 1", () => {
    expect(trades.safeParse({ trade_prices: 1 }).success).toBe(true);
    expect(trades.safeParse({ trade_prices: 2 }).success).toBe(false);
  });
});

describe("getGainsSchema", () => {
  it("accepts every valid cost-basis method", () => {
    for (const price of ["best", "worst", "oldest", "newest"]) {
      expect(gains.safeParse({ price }).success).toBe(true);
    }
  });

  it("rejects an unknown cost-basis method", () => {
    expect(gains.safeParse({ price: "fifo" }).success).toBe(false);
  });

  it("accepts btc 0 or 1 and rejects other values", () => {
    expect(gains.safeParse({ btc: 0 }).success).toBe(true);
    expect(gains.safeParse({ btc: 1 }).success).toBe(true);
    expect(gains.safeParse({ btc: 3 }).success).toBe(false);
  });
});

describe("getGroupedBalanceSchema", () => {
  it("requires the group field", () => {
    expect(grouped.safeParse({}).success).toBe(false);
  });

  it("accepts the three grouping dimensions", () => {
    for (const group of ["exchange", "type", "currency"]) {
      expect(grouped.safeParse({ group }).success).toBe(true);
    }
  });

  it("rejects an unknown grouping dimension", () => {
    expect(grouped.safeParse({ group: "bank" }).success).toBe(false);
  });

  it("rejects exclude_dep_with values other than 0 or 1", () => {
    expect(grouped.safeParse({ group: "type", exclude_dep_with: 5 }).success).toBe(false);
  });
});

describe("getHistoricalCurrencySchema", () => {
  it("requires a non-empty currency ticker", () => {
    expect(histCurrency.safeParse({}).success).toBe(false);
    expect(histCurrency.safeParse({ currency: "" }).success).toBe(false);
  });

  it("accepts a currency ticker with an optional range", () => {
    expect(histCurrency.safeParse({ currency: "BTC" }).success).toBe(true);
    expect(histCurrency.safeParse({ currency: "ETH", start: 1, end: 2 }).success).toBe(true);
  });
});

describe("getHistoricalSummarySchema", () => {
  it("accepts an empty object", () => {
    expect(histSummary.safeParse({}).success).toBe(true);
  });

  it("rejects a non-integer timestamp", () => {
    expect(histSummary.safeParse({ start: 1.2 }).success).toBe(false);
  });
});
