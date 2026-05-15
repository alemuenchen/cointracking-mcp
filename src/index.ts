#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { getTradesDefinition, getTradesHandler } from "./tools/get-trades.js";
import { getBalanceDefinition, getBalanceHandler } from "./tools/get-balance.js";
import {
  getHistoricalSummaryDefinition,
  getHistoricalSummaryHandler,
} from "./tools/get-historical-summary.js";
import {
  getHistoricalCurrencyDefinition,
  getHistoricalCurrencyHandler,
} from "./tools/get-historical-currency.js";
import {
  getGroupedBalanceDefinition,
  getGroupedBalanceHandler,
} from "./tools/get-grouped-balance.js";
import { getGainsDefinition, getGainsHandler } from "./tools/get-gains.js";

const server = new McpServer({
  name: "cointracking-mcp",
  version: "0.1.0",
});

server.registerTool("cointracking_get_trades", getTradesDefinition, getTradesHandler as any);
server.registerTool("cointracking_get_balance", getBalanceDefinition, getBalanceHandler as any);
server.registerTool(
  "cointracking_get_historical_summary",
  getHistoricalSummaryDefinition,
  getHistoricalSummaryHandler as any,
);
server.registerTool(
  "cointracking_get_historical_currency",
  getHistoricalCurrencyDefinition,
  getHistoricalCurrencyHandler as any,
);
server.registerTool(
  "cointracking_get_grouped_balance",
  getGroupedBalanceDefinition,
  getGroupedBalanceHandler as any,
);
server.registerTool("cointracking_get_gains", getGainsDefinition, getGainsHandler as any);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("cointracking-mcp running on stdio");
}

main().catch((err) => {
  console.error("Fatal error in cointracking-mcp:", err);
  process.exit(1);
});
