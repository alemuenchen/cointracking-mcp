import { z } from "zod";
import { coinTrackingRequest } from "../api-client.js";
import { formatJson, textResult } from "../utils/formatting.js";
import { formatToolError } from "../utils/errors.js";

export const getTradesSchema = {
  limit: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("Maximum number of trades to return. Strongly recommended for large historical accounts."),
  order: z
    .enum(["ASC", "DESC"])
    .optional()
    .describe("Sort order by time. DESC = newest first (default in API)."),
  start: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .describe("Start time as UNIX timestamp in SECONDS (not ms). Filters trades on or after this time."),
  end: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .describe("End time as UNIX timestamp in SECONDS (not ms). Filters trades on or before this time."),
  trade_prices: z
    .union([z.literal(0), z.literal(1)])
    .optional()
    .describe("If 1, include the trade value in BTC and the account fiat currency."),
};

export const getTradesDefinition = {
  description:
    "Returns all trades and transactions from CoinTracking, including trades, deposits, withdrawals, staking, mining, airdrops, DeFi, etc. Each entry includes buy/sell amounts and currencies, fees, type, exchange, group, comment, imported_from, time, and trade_id. For accounts with long history, ALWAYS narrow with `start`/`end` (UNIX seconds) and a `limit` to avoid timeouts and rate-limit waste.",
  inputSchema: getTradesSchema,
  annotations: { readOnlyHint: true, title: "Get Trades" },
};

export async function getTradesHandler(args: {
  limit?: number;
  order?: "ASC" | "DESC";
  start?: number;
  end?: number;
  trade_prices?: 0 | 1;
}) {
  try {
    const data = await coinTrackingRequest("getTrades", args);
    return textResult(formatJson(data));
  } catch (e) {
    return textResult(formatToolError(e), true);
  }
}
