#!/usr/bin/env bash
# Stores the CoinTracking API key and secret in the macOS Keychain, prompting
# for them invisibly (no echo, no shell history, no file on disk).
set -euo pipefail

echo "Set up CoinTracking credentials in the macOS Keychain"
echo "-----------------------------------------------------"
echo "The values will not be visible while you type — this is expected."
echo

# -s = silent (no echo). -r = no escape interpretation. -p = prompt.
read -rsp "API Key:    " CT_KEY;    echo
read -rsp "API Secret: " CT_SECRET; echo

if [ -z "$CT_KEY" ] || [ -z "$CT_SECRET" ]; then
  echo "ERROR: one of the two values is empty. Aborted." >&2
  exit 1
fi

# Remove any stale entries (silent if they do not exist).
security delete-generic-password -a "$USER" -s cointracking_api_key    >/dev/null 2>&1 || true
security delete-generic-password -a "$USER" -s cointracking_api_secret >/dev/null 2>&1 || true

# Store the new ones.
security add-generic-password -a "$USER" -s cointracking_api_key    -w "$CT_KEY"
security add-generic-password -a "$USER" -s cointracking_api_secret -w "$CT_SECRET"

echo
echo "OK: stored in the Keychain."
echo "  cointracking_api_key:    ${#CT_KEY} characters"
echo "  cointracking_api_secret: ${#CT_SECRET} characters"

unset CT_KEY CT_SECRET
