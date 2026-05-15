import { z } from "zod";
import { coinTrackingRequest } from "../api-client.js";
import { formatJson, textResult } from "../utils/formatting.js";
import { formatToolError } from "../utils/errors.js";

export const getGainsSchema = {
  price: z
    .enum(["best", "worst", "oldest", "newest"])
    .optional()
    .describe("Cost-basis selection method for unrealized gains: best (lowest cost), worst (highest cost), oldest (FIFO), newest (LIFO)."),
  btc: z
    .union([z.literal(0), z.literal(1)])
    .optional()
    .describe("If 1, return values in BTC. If 0 (default), return values in account fiat currency."),
};

export const getGainsDefinition = {
  description:
    "Returns realized and unrealized gains for the account. Useful for tax reporting and P&L analysis. Choose the cost-basis method via `price` (FIFO/LIFO/best/worst).",
  inputSchema: getGainsSchema,
  annotations: { readOnlyHint: true, title: "Get Gains" },
};

export async function getGainsHandler(args: {
  price?: "best" | "worst" | "oldest" | "newest";
  btc?: 0 | 1;
}) {
  try {
    const data = await coinTrackingRequest("getGains", args);
    return textResult(formatJson(data));
  } catch (e) {
    return textResult(formatToolError(e), true);
  }
}
