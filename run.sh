#!/usr/bin/env bash
# Wrapper for cointracking-mcp. Resolves the CoinTracking API credentials
# from one of three sources, in priority order:
#   1. Environment variables already set (e.g. by the MCP client config).
#   2. The macOS Keychain (populate it once with ./setup-keychain.sh).
#   3. A .env file in this directory, in plain KEY=VALUE format.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ENV_FILE="$HERE/.env"

# 2. macOS Keychain — only fill in whatever is still missing from step 1.
if [ -z "${COINTRACKING_API_KEY:-}" ] || [ -z "${COINTRACKING_API_SECRET:-}" ]; then
  if command -v security >/dev/null 2>&1; then
    KC_KEY="$(security find-generic-password -a "$USER" -s cointracking_api_key -w 2>/dev/null || true)"
    KC_SECRET="$(security find-generic-password -a "$USER" -s cointracking_api_secret -w 2>/dev/null || true)"
    [ -n "$KC_KEY" ]    && export COINTRACKING_API_KEY="${COINTRACKING_API_KEY:-$KC_KEY}"
    [ -n "$KC_SECRET" ] && export COINTRACKING_API_SECRET="${COINTRACKING_API_SECRET:-$KC_SECRET}"
  fi
fi

# 3. .env file — last resort, if anything is still missing.
if [ -z "${COINTRACKING_API_KEY:-}" ] || [ -z "${COINTRACKING_API_SECRET:-}" ]; then
  if [ -f "$ENV_FILE" ]; then
    while IFS='=' read -r key value || [ -n "$key" ]; do
      case "$key" in
        COINTRACKING_API_KEY)
          [ -z "${COINTRACKING_API_KEY:-}" ] && export COINTRACKING_API_KEY="$value"
          ;;
        COINTRACKING_API_SECRET)
          [ -z "${COINTRACKING_API_SECRET:-}" ] && export COINTRACKING_API_SECRET="$value"
          ;;
      esac
    done < "$ENV_FILE"
  fi
fi

if [ -z "${COINTRACKING_API_KEY:-}" ] || [ -z "${COINTRACKING_API_SECRET:-}" ]; then
  echo "cointracking-mcp: missing credentials. Provide COINTRACKING_API_KEY and" >&2
  echo "COINTRACKING_API_SECRET via environment variables, the macOS Keychain" >&2
  echo "(run ./setup-keychain.sh), or a .env file at $ENV_FILE" >&2
  exit 1
fi

exec /usr/bin/env node "$HERE/dist/index.js"
