/**
 * Custom error class for CoinTracking API errors, with actionable messages.
 */
export class CoinTrackingError extends Error {
  constructor(message: string, public readonly code?: string) {
    super(message);
    this.name = "CoinTrackingError";
  }
}

/**
 * Converts any thrown value into a user-facing, actionable error message
 * suitable for returning in an MCP tool response.
 */
export function formatToolError(err: unknown): string {
  if (err instanceof CoinTrackingError) {
    return `CoinTracking API error: ${err.message}`;
  }
  if (err instanceof Error) {
    return `Error: ${err.message}`;
  }
  return `Unknown error: ${String(err)}`;
}

/**
 * Throws if required environment variables for CoinTracking API are missing.
 */
export function assertCredentials(): { apiKey: string; apiSecret: string } {
  const apiKey = process.env.COINTRACKING_API_KEY;
  const apiSecret = process.env.COINTRACKING_API_SECRET;
  if (!apiKey || !apiSecret) {
    throw new CoinTrackingError(
      "Missing credentials. Set COINTRACKING_API_KEY and COINTRACKING_API_SECRET environment variables. Get them from CoinTracking → Account → API.",
      "MISSING_CREDENTIALS",
    );
  }
  return { apiKey, apiSecret };
}
