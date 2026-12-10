# Legal Consult MVP

> One line on what this is and who it serves. _(owner to fill in)_

## Status

Early setup. No application code yet.

## Scope (MVP)

_Owner to fill in. Only what is listed here gets built._

- [ ] Feature 1
- [ ] Feature 2
- [ ] Feature 3

**Out of scope for now:** _list anything that should not be built yet._

## Stack

_Owner to fill in: framework, hosting, database, payments, integrations._

## Getting started

```bash
git clone https://github.com/kanyewestdysonsphere-commits/legalconsultmvp1.5.git
cd legalconsultmvp1.5
cp .env.example .env   # then fill in values
make help              # list file management commands
```

## Commands

| Command | What it does |
|---|---|
| `make status` | Branch, changed and untracked files |
| `make tree` | Project file tree, without build and dependency folders |
| `make clean` | Delete build output, caches, logs and temp files |
| `make clean-deps` | Delete installed dependencies |
| `make clean-os` | Delete `.DS_Store` and other OS junk files |
| `make reset-check` | Preview what `git clean` would delete (deletes nothing) |
| `make large-files` | List tracked files over 1 MB |
| `make check-secrets` | Fail if a `.env` or key file is tracked |

## Rules

1. Build only what is in **Scope**. Anything else gets asked about first.
2. Never commit `.env`, keys, or client documents. Run `make check-secrets` before pushing.
3. Work on a branch and merge through a pull request. Keep `main` deployable.
4. Update this README when scope, stack, or commands change.
