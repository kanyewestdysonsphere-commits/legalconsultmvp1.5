# Instructions for Claude

- Follow README.md exactly. It is the source of truth for pages, where to edit, commands and design notes.
- Build only what the README describes. The "Before going live" list is the open work. Do not add features, dependencies, pages or files the README does not call for. If something is unclear or missing, ask before building.
- Keep to the design notes (fonts, colour tokens, motion limits). Page copy, prices and contact details live in `src/content/site.json`; do not hard-code them in components.
- Do not rewrite README sections unless the owner asks; update the "Before going live" list when an item is done.
- Never commit secrets, `.env` files, or client documents. Run `make check-secrets` before committing.
- Work on a branch and open a pull request. Do not push to `main`.
- Keep changes small, run `npm run build` before pushing, and say in the PR which README item each change covers.
