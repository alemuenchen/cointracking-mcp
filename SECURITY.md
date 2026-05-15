# Security Policy

## Reporting a Vulnerability

If you find a security issue in `cointracking-mcp`, please **do not open a
public GitHub issue**. Instead, use one of:

1. **GitHub private security advisory** (preferred): on the repository
   page, go to **Security → Report a vulnerability**.
2. **Direct email** to the maintainer listed in `package.json` → `author`.

Please include:

- the version you are running (`package.json` → `version`, or
  `git rev-parse HEAD` if running from source),
- a minimal reproduction or proof of concept,
- the impact you believe the issue has.

I aim to acknowledge reports within 7 days and to publish a fix or
mitigation within 30 days for confirmed issues, depending on severity.

## Threat Model

`cointracking-mcp` is a single-user, local-only MCP server. It speaks the
stdio transport, exposes no network listener, and talks to the CoinTracking
REST API over HTTPS. All tools are read-only. Relevant trust boundaries:

| Source | Trusted? | Notes |
|---|---|---|
| MCP host process (Claude Desktop / Claude Code / Cowork) | yes | runs as your user |
| MCP tool arguments (LLM-generated) | **no** | validated by Zod schemas, sent only as URL-encoded POST parameters |
| CoinTracking API responses | yes | parsed as JSON |
| API credentials (environment / macOS Keychain / `.env`) | yes | provided by you |

## Defenses Already In Place

- All six tools are read-only (`readOnlyHint: true`). The connector only
  issues read methods to the CoinTracking API and never modifies the
  account.
- API credentials are read from the environment, the macOS Keychain, or a
  local `.env` file. `.env` is listed in `.gitignore` and is never
  committed.
- Credentials are never logged and never transmitted anywhere except to
  the CoinTracking API over HTTPS.
- Requests are signed with HMAC-SHA512 of the URL-encoded request body,
  keyed with the API secret; the secret itself is never sent over the wire.
- `npm audit --omit=dev` returns 0 vulnerabilities at every release. The
  dev-only test toolchain (`vitest` / `vite` / `esbuild`) carries
  advisories that only apply when their dev server is exposed to the
  network; they have no effect on the published runtime.
