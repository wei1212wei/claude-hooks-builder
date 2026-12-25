# Claude Code Hooks & Permissions Studio

**Live Tool (100% Browser-Local, Zero Uploads):** https://wei1212wei.github.io/claude-hooks-builder/

Build hardened `.claude/settings.json` permission guardrails and `PreToolUse` / `PostToolUse` / `Stop` / `Notification` hooks for Claude Code, or paste an existing config to run a 12-rule local security & schema audit.

## Features
- **4 Ready-to-Use Stack Presets**: Strict Guardrails, TypeScript / Next.js Auto-Format, Python / FastAPI Safe Dev, and Read-Only Audit Mode.
- **Interactive Permission Matrix**: Toggle `permissions.allow`, `permissions.ask`, and `permissions.deny` rules (including `.env`, `.pem`, `~/.ssh/*`, `rm -rf`, `git push --force`, `git reset --hard`, `curl | sh`).
- **Companion `guard-bash.sh` Guardrail Script**: Uses exit code `2` so Claude Code blocks destructive commands cleanly and feeds the explanation back to the model.
- **1-Click `.zip` Export**: Generates `.claude/settings.json`, `.claude/hooks/guard-bash.sh`, and `.claude/HOOKS-README.md` directly in browser RAM with zero dependencies.
- **12-Rule `settings.json` Security Auditor + 1-Click Auto-Fix**: Flags `bypassPermissions`, wildcard `Bash(*)`, missing `.env` protection, allow/deny conflicts, misspelled hook events, and unsafe shell hook commands.

## Run Unit Tests
```bash
node --test hooks.test.mjs
```

## License
MIT
