# Changelog

All notable changes are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 0.1.0 — Initial release

First release. The connector exposes the CoinTracking API to LLM hosts via
the Model Context Protocol.

### Tools (6 total, prefix `cointracking_`, all read-only)

- `get_trades` — all trades and transactions, with `limit` / `order` /
  `start` / `end` / `trade_prices` filters
- `get_balance` — current per-coin balance with BTC and fiat values
- `get_grouped_balance` — balances grouped by exchange, type, or currency
- `get_historical_summary` — historical portfolio summary by year/month
- `get_historical_currency` — historical balance and value of one currency
- `get_gains` — realized and unrealized gains, with selectable cost-basis
  method

### Design choices

- **Read-only by construction.** Every tool is annotated
  `readOnlyHint: true` and only issues read methods to the CoinTracking
  API; the connector never modifies the account.
- **Request signing.** Each request is authenticated with HMAC-SHA512 of
  the URL-encoded body, keyed with the API secret and sent in the `Sign`
  header alongside the `Key` header. The secret is never transmitted.
- **Monotonic nonce.** CoinTracking requires a strictly-increasing nonce
  per API key. The client uses `Date.now()` plus an in-process counter so
  the nonce stays strictly increasing even for back-to-back calls within
  the same millisecond.
- **Credential resolution.** `run.sh` resolves credentials from three
  sources in priority order: environment variables, the macOS Keychain
  (`setup-keychain.sh`), and a local `.env` file.
- **Typed errors.** API and transport failures surface as a
  `CoinTrackingError` with an actionable code (`RATE_LIMIT`, `HTTP_<n>`,
  `BAD_JSON`, `API_ERROR`, `NETWORK`, `MISSING_CREDENTIALS`).
- **Rate-limit awareness.** HTTP 429 is reported with a clear message
  (CoinTracking allows 60 calls/hour on Unlimited accounts).

### Compatibility

- Node.js ≥ 18.
- A CoinTracking account with API access (a read-only API key is enough).

### Tests

- `vitest` suite in `tests/` (41 tests): nonce monotonicity, HMAC-SHA512
  signing, the full `coinTrackingRequest` error matrix against a mocked
  `fetch`, and the Zod input schema of every tool.
