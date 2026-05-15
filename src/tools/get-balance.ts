import { coinTrackingRequest } from "../api-client.js";
import { formatJson, textResult } from "../utils/formatting.js";
import { formatToolError } from "../utils/errors.js";

export const getBalanceDefinition = {
  description:
    "Returns the current balance for every coin in the account. For each coin: currency, total balance, amount on exchange, amount on wallet, BTC value, and fiat value in the account currency. Use this for an instant portfolio overview.",
  inputSchema: {},
  annotations: { readOnlyHint: true, title: "Get Current Balance" },
};

export async function getBalanceHandler(_args: Record<string, never>) {
  try {
    const data = await coinTrackingRequest("getBalance");
    return textResult(formatJson(data));
  } catch (e) {
    return textResult(formatToolError(e), true);
  }
}
