import { z } from "zod";
import { coinTrackingRequest } from "../api-client.js";
import { formatJson, textResult } from "../utils/formatting.js";
import { formatToolError } from "../utils/errors.js";

export const getHistoricalSummarySchema = {
  btc: z
    .union([z.literal(0), z.literal(1)])
    .optional()
    .describe("If 1, return values in BTC. If 0 (default), return values in account fiat currency."),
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

export const getHistoricalSummaryDefinition = {
  description:
    "Returns a historical summary of the entire portfolio aggregated by year/month. Useful for tracking portfolio value evolution over time and for tax-year breakdowns.",
  inputSchema: getHistoricalSummarySchema,
  annotations: { readOnlyHint: true, title: "Get Historical Portfolio Summary" },
};

export async function getHistoricalSummaryHandler(args: {
  btc?: 0 | 1;
  start?: number;
  end?: number;
}) {
  try {
    const data = await coinTrackingRequest("getHistoricalSummary", args);
    return textResult(formatJson(data));
  } catch (e) {
    return textResult(formatToolError(e), true);
  }
}
