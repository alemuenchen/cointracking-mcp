import crypto from "node:crypto";
import { CoinTrackingError, assertCredentials } from "./utils/errors.js";

const API_URL = "https://cointracking.info/api/v1/";

/**
 * Monotonically-increasing nonce. CoinTracking requires strictly-increasing
 * nonces per API key. `Date.now()` provides millisecond resolution; we add
 * an in-process counter to guarantee uniqueness when two calls land in the
 * same millisecond.
 */
let lastNonce = 0;
export function nextNonce(): string {
  let n = Date.now();
  if (n <= lastNonce) n = lastNonce + 1;
  lastNonce = n;
  return n.toString();
}

/**
 * Computes the request signature: HMAC-SHA512 of the URL-encoded request
 * body, keyed with the API secret, hex-encoded. Sent in the `Sign` header.
 */
export function signRequestBody(body: string, apiSecret: string): string {
  return crypto.createHmac("sha512", apiSecret).update(body).digest("hex");
}

export type CoinTrackingParams = Record<string, string | number | undefined>;

/**
 * Performs an authenticated POST to the CoinTracking API.
 *
 * Authentication (per CoinTracking docs):
 *   - `Key` header: API key
 *   - `Sign` header: HMAC-SHA512 of the URL-encoded POST body, using the API secret
 *   - Body MUST include `method` and a strictly-increasing `nonce`
 */
export async function coinTrackingRequest<T = unknown>(
  method: string,
  params: CoinTrackingParams = {},
): Promise<T> {
  const { apiKey, apiSecret } = assertCredentials();

  const form = new URLSearchParams();
  form.append("method", method);
  form.append("nonce", nextNonce());
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    form.append(k, String(v));
  }

  const body = form.toString();
  const sign = signRequestBody(body, apiSecret);

  let res: Response;
  try {
    res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Key: apiKey,
        Sign: sign,
      },
      body,
    });
  } catch (e) {
    throw new CoinTrackingError(
      `Network error contacting CoinTracking: ${(e as Error).message}`,
      "NETWORK",
    );
  }

  if (res.status === 429) {
    throw new CoinTrackingError(
      "Rate limit exceeded (60 calls/hour for Unlimited accounts). Wait before retrying, and prefer targeted queries with `start`/`end` filters and a `limit`.",
      "RATE_LIMIT",
    );
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new CoinTrackingError(
      `HTTP ${res.status} ${res.statusText}${text ? `: ${text.slice(0, 500)}` : ""}`,
      `HTTP_${res.status}`,
    );
  }

  let json: any;
  try {
    json = await res.json();
  } catch (e) {
    throw new CoinTrackingError(
      `Invalid JSON response from CoinTracking: ${(e as Error).message}`,
      "BAD_JSON",
    );
  }

  // CoinTracking returns { success: 0, error: "..." } on API-level errors.
  if (json && typeof json === "object" && "success" in json && json.success === 0) {
    const errMsg = (json as any).error || "Unknown API error";
    throw new CoinTrackingError(
      `${errMsg} (method=${method}). Check API key permissions and parameters.`,
      "API_ERROR",
    );
  }

  return json as T;
}
