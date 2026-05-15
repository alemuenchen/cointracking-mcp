import { z } from "zod";
import { coinTrackingRequest } from "../api-client.js";
import { formatJson, textResult } from "../utils/formatting.js";
import { formatToolError } from "../utils/errors.js";

export const getGroupedBalanceSchema = {
  group: z
    .enum(["exchange", "type", "currency"])
    .describe("Grouping dimension: by exchange, by transaction type, or by currency."),
  exclude_dep_with: z
    .union([z.literal(0), z.literal(1)])
    .optional()
    .describe("If 1, exclude pure deposits/withdrawals from the grouping."),
  type: z
    .string()
    .optional()
    .describe("Optional transaction type filter (e.g. 'Trade', 'Staking', 'Airdrop')."),
};

export const getGroupedBalanceDefinition = {
  description:
    "Returns balances grouped by exchange, type, or currency. Useful to see, for example, total holdings per exchange, or distribution by transaction type (staking vs trades vs airdrops).",
  inputSchema: getGroupedBalanceSchema,
  annotations: { readOnlyHint: true, title: "Get Grouped Balance" },
};

export async function getGroupedBalanceHandler(args: {
  group: "exchange" | "type" | "currency";
  exclude_dep_with?: 0 | 1;
  type?: string;
}) {
  try {
    const data = await coinTrackingRequest("getGroupedBalance", args);
    return textResult(formatJson(data));
  } catch (e) {
    return textResult(formatToolError(e), true);
  }
}
