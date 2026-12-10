# Instructions for Claude

- Follow README.md exactly. It is the source of truth for scope, stack and commands.
- Build only the items listed under **Scope**. Do not add features, dependencies or files the README does not call for. If something is unclear or missing, ask before building.
- Do not change the README's Scope or Stack sections unless the owner asks.
- Never commit secrets, `.env` files, or client documents. Run `make check-secrets` before committing.
- Work on a branch and open a pull request. Do not push to `main`.
- Keep changes small and say in the PR which README item each change covers.
