# Contributing

Thanks for considering a contribution to `cointracking-mcp`.

## Bug reports

Open an issue with:

- the `cointracking-mcp` version (`package.json` → `version`),
- the Node.js version (`node --version`),
- the MCP host (Claude Desktop / Claude Code / Cowork / other) and its
  version,
- a minimal reproduction (the MCP tool call and the response/error).

Do not include real API keys, API secrets, account balances, transaction
data, or wallet addresses. Use placeholders.

For security issues, see [SECURITY.md](./SECURITY.md) instead.

## Pull requests

1. Open an issue first for non-trivial changes so we can align on scope.
2. Keep the diff focused — one concern per PR.
3. Run the local checks before pushing:
   ```bash
   npm ci
   npm run build
   npm test
   npm audit --omit=dev
   ```
   All four must pass.
4. Add tests for any new behavior. The suite is `vitest` and lives in
   `tests/`. Network-touching code paths should be covered with a mocked
   `fetch` rather than live API calls.
5. Keep tool descriptions terse and example-driven; the audience is an
   LLM that reads them once per call.
6. Follow the existing code style (TypeScript strict, ESM, no default
   exports, explicit types on the public surface).

## Releases

Versions follow [Semantic Versioning](https://semver.org/). The
`CHANGELOG.md` is updated as part of the release commit. Tagging is done
via `git tag vX.Y.Z` and a GitHub Release is created for each tag.
