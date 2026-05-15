import { z } from "zod";
import { coinTrackingRequest } from "../api-client.js";
import { formatJson, textResult } from "../utils/formatting.js";
import { formatToolError } from "../utils/errors.js";

export const getHistoricalCurrencySchema = {
  currency: z
    .string()
    .min(1)
    .describe("Ticker of the currency to query (e.g. 'BTC', 'ETH', 'USDC')."),
  start: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .describe("Start time as UNIX timestamp in SECONDS."),
  end: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .describe("End time as UNIX timestamp in SECONDS."),
};

export const getHistoricalCurrencyDefinition = {
  description:
    "Returns the historical balance and value of a single specific currency in the account over time. Use this to chart the holdings and valuation of one coin (e.g. how BTC balance and value evolved year by year).",
  inputSchema: getHistoricalCurrencySchema,
  annotations: { readOnlyHint: true, title: "Get Historical Currency" },
};

export async function getHistoricalCurrencyHandler(args: {
  currency: string;
  start?: number;
  end?: number;
}) {
  try {
    const data = await coinTrackingRequest("getHistoricalCurrency", args);
    return textResult(formatJson(data));
  } catch (e) {
    return textResult(formatToolError(e), true);
  }
}
