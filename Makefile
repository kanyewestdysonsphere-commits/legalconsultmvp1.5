# File management and cleanup commands. Run `make help` to list them.
.DEFAULT_GOAL := help
.PHONY: help status tree clean clean-deps clean-os reset-check large-files check-secrets

help: ## List available commands
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  make %-14s %s\n", $$1, $$2}'

status: ## Show branch, changed files and untracked files
	@git status -sb

tree: ## Show the project file tree (skips build and dependency folders)
	@find . -type f -not -path './.git/*' -not -path '*/node_modules/*' -not -path '*/.next/*' -not -path '*/dist/*' | sort

clean: ## Remove build output, caches, logs and temp files
	rm -rf ./dist ./build ./out ./.next ./.nuxt ./.output ./.svelte-kit ./.turbo ./.astro ./.cache ./coverage ./tmp ./temp ./logs
	find . -type f \( -name '*.log' -o -name '*.tmp' -o -name '*.bak' -o -name '*.tsbuildinfo' \) -not -path './.git/*' -delete

clean-deps: ## Remove installed dependencies (reinstall afterwards)
	rm -rf ./node_modules ./.pnpm-store ./.venv ./venv
	find . -type d -name '__pycache__' -not -path './.git/*' -prune -exec rm -rf {} +

clean-os: ## Remove macOS and Windows junk files
	find . -type f \( -name '.DS_Store' -o -name '._*' -o -name 'Thumbs.db' -o -name 'desktop.ini' \) -not -path './.git/*' -delete

reset-check: ## Preview what `git clean` would delete (deletes nothing)
	git clean -ndX
	git clean -nd

large-files: ## List tracked files over 1 MB
	@git ls-files | while read -r f; do [ -f "$$f" ] && s=$$(wc -c < "$$f") && [ $$s -gt 1048576 ] && echo "$$s $$f"; done | sort -rn; true

check-secrets: ## Fail if a .env or key file is tracked by git
	@if git ls-files | grep -E '(^|/)\.env($$|\.)|\.pem$$|\.key$$' | grep -v '\.env\.example$$'; then echo "Secret-like files are tracked. Untrack them with: git rm --cached <file>"; exit 1; else echo "No secret files tracked."; fi
