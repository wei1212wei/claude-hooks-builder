// Claude Code Hooks & Permissions Studio — Core Engine (100% browser-local, zero dependencies, MIT)

export const VALID_HOOK_EVENTS = [
  'PreToolUse',
  'PostToolUse',
  'Notification',
  'Stop',
  'SubagentStop',
  'UserPromptSubmit',
  'SessionStart',
  'PreCompact',
];

export const PERMISSION_CHIPS = {
  allow: [
    { rule: 'Read', label: 'Read files' },
    { rule: 'Grep', label: 'Grep search' },
    { rule: 'Glob', label: 'Glob files' },
    { rule: 'Bash(git status:*)', label: 'git status' },
    { rule: 'Bash(git diff:*)', label: 'git diff' },
    { rule: 'Bash(git log:*)', label: 'git log' },
    { rule: 'Bash(npm test:*)', label: 'npm test' },
    { rule: 'Bash(npm run lint:*)', label: 'npm run lint' },
    { rule: 'Bash(npm run build:*)', label: 'npm run build' },
    { rule: 'Bash(pytest:*)', label: 'pytest' },
    { rule: 'Bash(ruff check:*)', label: 'ruff check' },
    { rule: 'Bash(node --test:*)', label: 'node --test' },
  ],
  ask: [
    { rule: 'Bash(git commit:*)', label: 'git commit' },
    { rule: 'Bash(git push:*)', label: 'git push' },
    { rule: 'Bash(npm install:*)', label: 'npm install' },
    { rule: 'Bash(pip install:*)', label: 'pip install' },
    { rule: 'WebFetch', label: 'WebFetch' },
  ],
  deny: [
    { rule: 'Read(.env)', label: 'Read(.env)' },
    { rule: 'Read(.env.*)', label: 'Read(.env.*)' },
    { rule: 'Read(**/*.pem)', label: 'Read(**/*.pem)' },
    { rule: 'Read(**/*secret*)', label: 'Read(*secret*)' },
    { rule: 'Read(~/.ssh/*)', label: 'Read(~/.ssh/*)' },
    { rule: 'Write(.env*)', label: 'Write(.env*)' },
    { rule: 'Bash(rm -rf:*)', label: 'rm -rf' },
    { rule: 'Bash(rm -fr:*)', label: 'rm -fr' },
    { rule: 'Bash(git push --force:*)', label: 'git push --force' },
    { rule: 'Bash(git reset --hard:*)', label: 'git reset --hard' },
    { rule: 'Bash(curl *| sh:*)', label: 'curl | sh' },
    { rule: 'Bash(curl *| bash:*)', label: 'curl | bash' },
    { rule: 'Bash(sudo:*)', label: 'sudo' },
  ],
};

export const HOOK_TEMPLATES = [
  {
    id: 'guard-bash',
    label: 'Block destructive Bash & .env leaks (PreToolUse)',
    event: 'PreToolUse',
    matcher: 'Bash',
    command: 'bash .claude/hooks/guard-bash.sh',
    timeout: 5,
  },
  {
    id: 'protect-main-push',
    label: 'Allow feature-branch git push, block push to main/master (PreToolUse)',
    event: 'PreToolUse',
    matcher: 'Bash',
    command: 'bash .claude/hooks/guard-main-push.sh',
    timeout: 5,
  },
  {
    id: 'prettier-edit',
    label: 'Auto-format JS/TS with Prettier on save (PostToolUse)',
    event: 'PostToolUse',
    matcher: 'Edit|Write|MultiEdit',
    command: 'jq -r \'.tool_input.file_path // empty\' | grep -E \'\\.(js|jsx|ts|tsx|json|css|md)$\' | xargs -r npx prettier --write',
    timeout: 15,
  },
  {
    id: 'ruff-edit',
    label: 'Auto-format Python with Ruff on save (PostToolUse)',
    event: 'PostToolUse',
    matcher: 'Edit|Write|MultiEdit',
    command: 'jq -r \'.tool_input.file_path // empty\' | grep -E \'\\.py$\' | xargs -r ruff format',
    timeout: 15,
  },
  {
    id: 'tsc-stop',
    label: 'Run TypeScript typecheck when turn stops (Stop)',
    event: 'Stop',
    matcher: '*',
    command: 'npx tsc --noEmit',
    timeout: 30,
  },
  {
    id: 'bell-notify',
    label: 'Terminal bell alert when Claude needs input (Notification)',
    event: 'Notification',
    matcher: '*',
    command: 'printf \'\\a\'',
    timeout: 5,
  },
];

export const PRESETS = {
  'strict-guardrails': {
    name: 'Strict Guardrails (Recommended)',
    description: 'Safe daily coding: allows read/git-diff/tests, asks before git push/commit, blocks rm -rf, force-push, and .env reads.',
    defaultMode: 'default',
    allow: [
      'Read',
      'Grep',
      'Glob',
      'Bash(git status:*)',
      'Bash(git diff:*)',
      'Bash(git log:*)',
      'Bash(npm test:*)',
      'Bash(node --test:*)',
    ],
    ask: [
      'Bash(git commit:*)',
      'Bash(git push:*)',
      'Bash(npm install:*)',
    ],
    deny: [
      'Read(.env)',
      'Read(.env.*)',
      'Read(**/*.pem)',
      'Read(**/*secret*)',
      'Read(~/.ssh/*)',
      'Write(.env*)',
      'Bash(rm -rf:*)',
      'Bash(rm -fr:*)',
      'Bash(git push --force:*)',
      'Bash(git reset --hard:*)',
      'Bash(curl *| sh:*)',
      'Bash(curl *| bash:*)',
      'Bash(sudo:*)',
    ],
    hooks: [
      {
        event: 'PreToolUse',
        matcher: 'Bash',
        command: 'bash .claude/hooks/guard-bash.sh',
        timeout: 5,
      },
      {
        event: 'Notification',
        matcher: '*',
        command: 'printf \'\\a\'',
        timeout: 5,
      },
    ],
  },
  'ts-nextjs': {
    name: 'TypeScript / Next.js Auto-Format',
    description: 'Strict guardrails plus automatic Prettier formatting on Edit/Write and TypeScript typecheck on Stop.',
    defaultMode: 'default',
    allow: [
      'Read',
      'Grep',
      'Glob',
      'Bash(git status:*)',
      'Bash(git diff:*)',
      'Bash(npm test:*)',
      'Bash(npm run lint:*)',
      'Bash(npm run build:*)',
    ],
    ask: [
      'Bash(git commit:*)',
      'Bash(git push:*)',
      'Bash(npm install:*)',
    ],
    deny: [
      'Read(.env)',
      'Read(.env.*)',
      'Write(.env*)',
      'Read(**/*.pem)',
      'Bash(rm -rf:*)',
      'Bash(git push --force:*)',
      'Bash(git reset --hard:*)',
      'Bash(curl *| sh:*)',
      'Bash(sudo:*)',
    ],
    hooks: [
      {
        event: 'PreToolUse',
        matcher: 'Bash',
        command: 'bash .claude/hooks/guard-bash.sh',
        timeout: 5,
      },
      {
        event: 'PostToolUse',
        matcher: 'Edit|Write|MultiEdit',
        command: 'jq -r \'.tool_input.file_path // empty\' | grep -E \'\\.(js|jsx|ts|tsx|json|css|md)$\' | xargs -r npx prettier --write',
        timeout: 15,
      },
      {
        event: 'Stop',
        matcher: '*',
        command: 'npx tsc --noEmit',
        timeout: 30,
      },
    ],
  },
  'python-fastapi': {
    name: 'Python / FastAPI Safe Dev',
    description: 'Allows pytest & ruff checks, blocks secrets & destructive shell calls, auto-formats edited .py files with Ruff.',
    defaultMode: 'default',
    allow: [
      'Read',
      'Grep',
      'Glob',
      'Bash(git status:*)',
      'Bash(git diff:*)',
      'Bash(pytest:*)',
      'Bash(ruff check:*)',
    ],
    ask: [
      'Bash(git commit:*)',
      'Bash(git push:*)',
      'Bash(pip install:*)',
    ],
    deny: [
      'Read(.env)',
      'Read(.env.*)',
      'Write(.env*)',
      'Read(**/*.pem)',
      'Read(~/.ssh/*)',
      'Bash(rm -rf:*)',
      'Bash(git push --force:*)',
      'Bash(git reset --hard:*)',
      'Bash(curl *| sh:*)',
      'Bash(sudo:*)',
    ],
    hooks: [
      {
        event: 'PreToolUse',
        matcher: 'Bash',
        command: 'bash .claude/hooks/guard-bash.sh',
        timeout: 5,
      },
      {
        event: 'PostToolUse',
        matcher: 'Edit|Write|MultiEdit',
        command: 'jq -r \'.tool_input.file_path // empty\' | grep -E \'\\.py$\' | xargs -r ruff format',
        timeout: 15,
      },
    ],
  },
  'feature-branch-flow': {
    name: 'Feature-Branch Auto-Push (Protect main/master)',
    description: 'Auto-allows git push to feature branches while a PreToolUse hook blocks direct pushes to main/master (even bare "git push").',
    defaultMode: 'default',
    allow: [
      'Read',
      'Grep',
      'Glob',
      'Bash(git status:*)',
      'Bash(git diff:*)',
      'Bash(git log:*)',
      'Bash(git commit:*)',
      'Bash(git push:*)',
      'Bash(npm test:*)',
      'Bash(node --test:*)',
    ],
    ask: [
      'Bash(npm install:*)',
    ],
    deny: [
      'Read(.env)',
      'Read(.env.*)',
      'Read(**/*.pem)',
      'Read(**/*secret*)',
      'Read(~/.ssh/*)',
      'Write(.env*)',
      'Bash(rm -rf:*)',
      'Bash(rm -fr:*)',
      'Bash(git push --force:*)',
      'Bash(git reset --hard:*)',
      'Bash(curl *| sh:*)',
      'Bash(curl *| bash:*)',
      'Bash(sudo:*)',
    ],
    hooks: [
      {
        event: 'PreToolUse',
        matcher: 'Bash',
        command: 'bash .claude/hooks/guard-bash.sh',
        timeout: 5,
      },
      {
        event: 'PreToolUse',
        matcher: 'Bash',
        command: 'bash .claude/hooks/guard-main-push.sh',
        timeout: 5,
      },
    ],
  },
  'readonly-audit': {
    name: 'Read-Only Code Audit Mode',
    description: 'Zero file writes or mutating shell commands — ideal for safely reviewing untrusted third-party repositories.',
    defaultMode: 'plan',
    allow: [
      'Read',
      'Grep',
      'Glob',
      'Bash(git status:*)',
      'Bash(git diff:*)',
      'Bash(git log:*)',
    ],
    ask: [],
    deny: [
      'Edit',
      'Write',
      'MultiEdit',
      'NotebookEdit',
      'WebFetch',
      'Read(.env)',
      'Read(.env.*)',
      'Read(**/*.pem)',
      'Read(~/.ssh/*)',
      'Bash(rm *:*)',
      'Bash(mv *:*)',
      'Bash(git push:*)',
      'Bash(git commit:*)',
      'Bash(curl *:*)',
      'Bash(wget *:*)',
      'Bash(sudo:*)',
    ],
    hooks: [
      {
        event: 'PreToolUse',
        matcher: 'Bash',
        command: 'bash .claude/hooks/guard-bash.sh',
        timeout: 5,
      },
    ],
  },
};

function uniqueClean(list) {
  const seen = new Set();
  const out = [];
  for (const item of list || []) {
    const trimmed = String(item || '').trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed);
    }
  }
  return out;
}

export function buildSettingsObject(state) {
  const allow = uniqueClean(state.allow);
  const ask = uniqueClean(state.ask);
  const deny = uniqueClean(state.deny);

  const permissions = {};
  if (state.defaultMode && state.defaultMode !== 'default') {
    permissions.defaultMode = state.defaultMode;
  }
  if (allow.length) permissions.allow = allow;
  if (ask.length) permissions.ask = ask;
  if (deny.length) permissions.deny = deny;

  const hooksMap = {};
  for (const h of state.hooks || []) {
    const ev = String(h.event || '').trim();
    const cmd = String(h.command || '').trim();
    if (!ev || !cmd) continue;
    const matcher = String(h.matcher || '*').trim() || '*';
    if (!hooksMap[ev]) hooksMap[ev] = [];
    const hookDef = { type: 'command', command: cmd };
    const t = Number(h.timeout);
    if (Number.isFinite(t) && t > 0) {
      hookDef.timeout = Math.round(t);
    }
    const existingGroup = hooksMap[ev].find((g) => g.matcher === matcher);
    if (existingGroup) {
      existingGroup.hooks.push(hookDef);
    } else {
      hooksMap[ev].push({ matcher, hooks: [hookDef] });
    }
  }

  const out = {};
  if (Object.keys(permissions).length) out.permissions = permissions;
  if (Object.keys(hooksMap).length) out.hooks = hooksMap;
  return out;
}

export function buildGuardBashScript() {
  return `#!/usr/bin/env bash
# .claude/hooks/guard-bash.sh (v1.2 — fail-closed JSON extraction)
# Claude Code PreToolUse safety guardrail (Exit 2 blocks tool execution and returns stderr to Claude).
# Generated by LocalFirst Claude Code Hooks & Permissions Studio (MIT License).

set -euo pipefail

INPUT="$(cat)"

block() {
  echo "BLOCKED by .claude/hooks/guard-bash.sh: $1" >&2
  exit 2
}

# 3-tier JSON extraction (jq -> node -> python3); fail-closed (exit 2) if no parser exists
extract_cmd() {
  if command -v jq >/dev/null 2>&1; then
    printf '%s' "$INPUT" | jq -r '.tool_input.command // empty'
    return 0
  elif command -v node >/dev/null 2>&1; then
    printf '%s' "$INPUT" | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')||'{}');process.stdout.write(String(d?.tool_input?.command??''));"
    return 0
  elif command -v python3 >/dev/null 2>&1; then
    printf '%s' "$INPUT" | python3 -c "import sys,json;d=json.loads(sys.stdin.read() or '{}');print(d.get('tool_input',{}).get('command',''),end='')"
    return 0
  fi
  return 1
}

if ! CMD="$(extract_cmd 2>/dev/null)"; then
  block "Fail-closed: unable to parse hook JSON safely (install jq, node, or python3)."
fi

if [ -z "$CMD" ]; then
  exit 0
fi

# 1. Block recursive force delete
if printf '%s' "$CMD" | grep -Eiq '(^|[;&|[:space:]"'\''])rm[[:space:]]+-[a-zA-Z]*r[a-zA-Z]*f|(^|[;&|[:space:]"'\''])rm[[:space:]]+-[a-zA-Z]*f[a-zA-Z]*r'; then
  block "Destructive 'rm -rf' is blocked. Ask the user to run it manually if truly needed."
fi

# 2. Block git force push & hard reset
if printf '%s' "$CMD" | grep -Eiq '(^|[;&|[:space:]"'\''])git[[:space:]]+push[[:space:]].*(--force|-f([[:space:]]|$))'; then
  block "'git push --force' is blocked by safety policy."
fi

if printf '%s' "$CMD" | grep -Eiq '(^|[;&|[:space:]"'\''])git[[:space:]]+reset[[:space:]]+--hard'; then
  block "'git reset --hard' is blocked to protect uncommitted work."
fi

# 3. Block pipe-to-shell remote execution
if printf '%s' "$CMD" | grep -Eiq '(curl|wget)[[:space:]].*\\|[[:space:]]*(sh|bash|zsh)'; then
  block "Piping remote scripts directly into a shell is blocked."
fi

# 4. Block reading or printing .env secrets via shell
if printf '%s' "$CMD" | grep -Eiq '(cat|less|more|head|tail|grep|awk|sed)[[:space:]].*(^|[[:space:]/])\\.env($|[.[[:space:]])'; then
  block "Reading .env files via Bash is blocked to prevent secret leaks."
fi

exit 0
`;
}

export function buildGuardMainPushScript() {
  return `#!/usr/bin/env bash
# .claude/hooks/guard-main-push.sh (v1.2 — fail-closed JSON extraction)
# Branch-aware Claude Code PreToolUse guard:
# Allows "git push" on feature/dev branches, blocks direct pushes to main/master/production (Exit 2).
# Generated by LocalFirst Claude Code Hooks & Permissions Studio (MIT License).

set -euo pipefail

INPUT="$(cat)"

block_main() {
  echo "BLOCKED by .claude/hooks/guard-main-push.sh: $1" >&2
  exit 2
}

# 3-tier JSON extraction (jq -> node -> python3); fail-closed (exit 2) if no parser exists
extract_cmd() {
  if command -v jq >/dev/null 2>&1; then
    printf '%s' "$INPUT" | jq -r '.tool_input.command // empty'
    return 0
  elif command -v node >/dev/null 2>&1; then
    printf '%s' "$INPUT" | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')||'{}');process.stdout.write(String(d?.tool_input?.command??''));"
    return 0
  elif command -v python3 >/dev/null 2>&1; then
    printf '%s' "$INPUT" | python3 -c "import sys,json;d=json.loads(sys.stdin.read() or '{}');print(d.get('tool_input',{}).get('command',''),end='')"
    return 0
  fi
  return 1
}

if ! CMD="$(extract_cmd 2>/dev/null)"; then
  block_main "Fail-closed: unable to parse hook JSON safely (install jq, node, or python3)."
fi

# Only inspect commands containing "git push"
if ! printf '%s' "$CMD" | grep -Eiq '(^|[;&|[:space:]"'\''])git[[:space:]]+push([[:space:]]|$)'; then
  exit 0
fi

# 1. Block --all or --mirror pushes
if printf '%s' "$CMD" | grep -Eiq 'git[[:space:]]+push[[:space:]].*(--all|--mirror)'; then
  block_main "'git push --all/--mirror' can overwrite protected branches. Push your specific feature branch instead."
fi

# 2. Block explicit pushes targeting main / master / production (e.g. "git push origin main" or "HEAD:main")
if printf '%s' "$CMD" | grep -Eiq 'git[[:space:]]+push[[:space:]].*([[:space:]]|:)(refs/heads/)?(main|master|production)([[:space:];&|]|$)'; then
  block_main "Direct push to protected branch (main/master/production) is blocked. Push to a feature branch and open a PR, or ask the user to confirm."
fi

# 3. Check current checked-out branch for bare "git push" or "git push -u origin"
CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || true)"
if [ "$CURRENT_BRANCH" = "main" ] || [ "$CURRENT_BRANCH" = "master" ] || [ "$CURRENT_BRANCH" = "production" ]; then
  # Allow only if user explicitly pushes a different non-protected refspec (e.g. feature-x:feature-x)
  if ! printf '%s' "$CMD" | grep -Eiq 'git[[:space:]]+push[[:space:]]+[^[:space:]-]+[[:space:]]+[^[:space:]:]+:[^[:space:]]+'; then
    block_main "HEAD is currently on protected branch '$CURRENT_BRANCH'. Checkout a feature branch before pushing, or ask the user to push manually."
  fi
fi

exit 0
`;
}

export function buildHooksReadme() {
  return `# .claude/ Safety Guardrails Kit

Generated locally with **Claude Code Hooks & Permissions Studio** (MIT License, 100% browser-local):
https://wei1212wei.github.io/claude-hooks-builder/

## Quick Install

1. Extract this ZIP into your repository root so you have:
   - \${BT}.claude/settings.json\${BT}
   - \${BT}.claude/hooks/guard-bash.sh\${BT}
   - \${BT}.claude/hooks/guard-main-push.sh\${BT} (branch-aware git push guard for main/master)
2. On macOS / Linux / Git Bash, make the hook scripts executable:
   \${BT}\${BT}\${BT}bash
   chmod +x .claude/hooks/guard-bash.sh .claude/hooks/guard-main-push.sh
   \${BT}\${BT}\${BT}
3. Commit \${BT}.claude/settings.json\${BT} and \${BT}.claude/hooks/*.sh\${BT} to Git so your whole team shares the same guardrails. (Put personal overrides in \${BT}.claude/settings.local.json\${BT} and add it to \${BT}.gitignore\${BT}.)

## How Exit Code 2 Works in Claude Code
When a \${BT}PreToolUse\${BT} hook exits with code \${BT}2\${BT}, Claude Code blocks the dangerous command before execution and sends the hook's \${BT}stderr\${BT} message back to Claude so it chooses a safer alternative automatically.
`;
}

export function auditSettingsJson(rawText) {
  const findings = [];
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    return {
      validJson: false,
      parseError: 'Input is empty.',
      score: 0,
      grade: 'F',
      findings: [{ severity: 'CRITICAL', code: 'EMPTY_INPUT', title: 'Empty JSON input', detail: 'Paste a .claude/settings.json file to audit.' }],
      stats: { allowCount: 0, askCount: 0, denyCount: 0, hookCount: 0 },
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    return {
      validJson: false,
      parseError: err.message,
      score: 0,
      grade: 'F',
      findings: [{ severity: 'CRITICAL', code: 'INVALID_JSON', title: 'Invalid JSON syntax', detail: err.message }],
      stats: { allowCount: 0, askCount: 0, denyCount: 0, hookCount: 0 },
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      validJson: false,
      parseError: 'Root value must be a JSON object.',
      score: 0,
      grade: 'F',
      findings: [{ severity: 'CRITICAL', code: 'ROOT_NOT_OBJECT', title: 'Root must be a JSON object', detail: 'Claude Code settings.json requires a top-level {} object.' }],
      stats: { allowCount: 0, askCount: 0, denyCount: 0, hookCount: 0 },
    };
  }

  let score = 100;
  const penalize = (pts, severity, code, title, detail) => {
    score = Math.max(0, score - pts);
    findings.push({ severity, code, title, detail });
  };

  const perms = parsed.permissions && typeof parsed.permissions === 'object' ? parsed.permissions : {};
  const allow = Array.isArray(perms.allow) ? perms.allow.map(String) : [];
  const ask = Array.isArray(perms.ask) ? perms.ask.map(String) : [];
  const deny = Array.isArray(perms.deny) ? perms.deny.map(String) : [];
  const rawLower = trimmed.toLowerCase();

  // 1. bypassPermissions / dangerously-skip-permissions
  if (perms.defaultMode === 'bypassPermissions' || rawLower.includes('dangerously-skip-permissions')) {
    penalize(35, 'CRITICAL', 'BYPASS_PERMISSIONS', 'Permission bypass mode detected', 'defaultMode: "bypassPermissions" or --dangerously-skip-permissions disables safety prompts across all tools.');
  }

  // 2. Wildcard Bash allow
  const hasWildcardBash = allow.some((r) => /^Bash(\(\*\)|\(:\*\))?$/i.test(r.trim()));
  if (hasWildcardBash) {
    penalize(30, 'CRITICAL', 'WILDCARD_BASH_ALLOW', 'Unrestricted Bash(*) in permissions.allow', 'Allowing blanket Bash lets the agent run arbitrary shell commands without confirmation. Scope rules like Bash(npm test:*) or Bash(git diff:*).');
  }

  // 3. Missing .env read protection
  const protectsEnv = deny.some((r) => /\.env/i.test(r));
  if (!protectsEnv) {
    penalize(15, 'HIGH', 'MISSING_ENV_DENY', 'No .env secret protection in permissions.deny', 'Add Read(.env), Read(.env.*), and Write(.env*) to permissions.deny so secrets never enter the LLM context.');
  }

  // 4. Missing destructive shell protection
  const hooksObj = parsed.hooks && typeof parsed.hooks === 'object' ? parsed.hooks : {};
  const hasPreBashHook = Array.isArray(hooksObj.PreToolUse) && hooksObj.PreToolUse.some((g) => /bash|\*/i.test(String(g && g.matcher || '')));
  const blocksRm = deny.some((r) => /rm\s+-/i.test(r) || /^Bash$/i.test(r.trim()));
  const blocksForcePush = deny.some((r) => /git\s+push.*force|git\s+push:\*/i.test(r));
  if (!blocksRm && !hasPreBashHook) {
    penalize(15, 'HIGH', 'MISSING_RM_DENY', 'No recursive delete (rm -rf) guardrail', 'Add Bash(rm -rf:*) to permissions.deny or attach a PreToolUse Bash guard script.');
  }
  if (!blocksForcePush && !hasPreBashHook) {
    penalize(10, 'MEDIUM', 'MISSING_FORCE_PUSH_DENY', 'No git push --force guardrail', 'Add Bash(git push --force:*) to permissions.deny to protect shared branches.');
  }

  // 4b. Unprotected Bash(git push:*) in allow without a PreToolUse Bash guard hook
  const allowsGitPush = allow.some((r) => /^Bash\(git\s+push(:\*|\*)?\)$/i.test(r.trim()));
  if (allowsGitPush && !hasPreBashHook) {
    penalize(10, 'MEDIUM', 'UNPROTECTED_GIT_PUSH_ALLOW', 'Bash(git push:*) allowed without a PreToolUse branch guard', 'Prefix allow rules cannot distinguish bare "git push" on main vs a feature branch. Attach guard-main-push.sh as a PreToolUse Bash hook to protect main/master.');
  }

  // 5. Conflicts between allow and deny
  const allowSet = new Set(allow);
  const conflicts = deny.filter((r) => allowSet.has(r));
  if (conflicts.length) {
    penalize(10, 'MEDIUM', 'ALLOW_DENY_CONFLICT', `Rule conflict between allow and deny (${conflicts.length})`, `Conflicting rules: ${conflicts.join(', ')}. Remove duplicates from allow so intent is unmistakable.`);
  }

  // 6. Duplicates inside permission arrays
  const dupCount = (allow.length - new Set(allow).size) + (ask.length - new Set(ask).size) + (deny.length - new Set(deny).size);
  if (dupCount > 0) {
    penalize(5, 'LOW', 'DUPLICATE_RULES', `Duplicate permission rules (${dupCount})`, 'Clean up repeated entries in permissions.allow / ask / deny.');
  }

  // 7. Hook lifecycle validation & command hygiene
  let hookCount = 0;
  for (const [eventName, groups] of Object.entries(hooksObj)) {
    if (!VALID_HOOK_EVENTS.includes(eventName)) {
      penalize(15, 'HIGH', 'UNKNOWN_HOOK_EVENT', `Unknown hook lifecycle event: "${eventName}"`, `Valid Claude Code hook events are: ${VALID_HOOK_EVENTS.join(', ')}.`);
      continue;
    }
    if (!Array.isArray(groups)) {
      penalize(15, 'HIGH', 'INVALID_HOOK_GROUP', `Hook "${eventName}" must be an array`, 'Each hook event maps to an array of { matcher, hooks: [...] } objects.');
      continue;
    }
    for (const group of groups) {
      if (!group || typeof group !== 'object' || !Array.isArray(group.hooks) || group.hooks.length === 0) {
        penalize(15, 'HIGH', 'MALFORMED_HOOK_ENTRY', `Malformed hook entry under "${eventName}"`, 'Each entry needs a matcher string and a non-empty hooks array.');
        continue;
      }
      for (const h of group.hooks) {
        hookCount += 1;
        if (!h || h.type !== 'command' || !String(h.command || '').trim()) {
          penalize(15, 'HIGH', 'INVALID_HOOK_COMMAND', `Hook under "${eventName}" missing type:"command" or command`, 'Every hook item must specify { "type": "command", "command": "..." }.');
          continue;
        }
        const cmd = String(h.command);
        if (/(curl|wget).*\|\s*(sh|bash)/i.test(cmd) || /\beval\s+/i.test(cmd)) {
          penalize(15, 'HIGH', 'UNSAFE_HOOK_CMD', `Unsafe shell pattern in "${eventName}" hook`, `Avoid eval or piping remote scripts into sh/bash inside hooks: ${cmd}`);
        }
        if (/\$CLAUDE_FILE_PATHS|\$FILE_PATH/.test(cmd) && !/"\$(CLAUDE_FILE_PATHS|FILE_PATH)"/.test(cmd)) {
          penalize(8, 'MEDIUM', 'UNQUOTED_SHELL_VAR', `Unquoted path variable in "${eventName}" hook`, 'Quote shell variables ("$VAR") or parse stdin JSON with jq to avoid word-splitting bugs on filenames with spaces.');
        }
      }
    }
  }

  if (hookCount === 0 && findings.length === 0) {
    findings.push({
      severity: 'INFO',
      code: 'NO_HOOKS_CONFIGURED',
      title: 'Permissions look solid — consider adding a PreToolUse or PostToolUse hook',
      detail: 'Adding a PreToolUse Bash guard catches chained commands (like sh -c "rm -rf ...") that prefix patterns can miss.',
    });
  }

  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'F';
  return {
    validJson: true,
    parseError: null,
    score,
    grade,
    findings,
    stats: {
      allowCount: allow.length,
      askCount: ask.length,
      denyCount: deny.length,
      hookCount,
    },
  };
}

export function applyRecommendedFixes(rawText) {
  const parsed = JSON.parse(String(rawText || '{}'));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Root must be a JSON object.');
  }
  const perms = parsed.permissions && typeof parsed.permissions === 'object' ? { ...parsed.permissions } : {};
  if (perms.defaultMode === 'bypassPermissions') {
    delete perms.defaultMode;
  }
  const recommendedDeny = [
    'Read(.env)',
    'Read(.env.*)',
    'Write(.env*)',
    'Read(**/*.pem)',
    'Read(~/.ssh/*)',
    'Bash(rm -rf:*)',
    'Bash(rm -fr:*)',
    'Bash(git push --force:*)',
    'Bash(git reset --hard:*)',
    'Bash(curl *| sh:*)',
    'Bash(sudo:*)',
  ];
  const deny = uniqueClean([...(Array.isArray(perms.deny) ? perms.deny : []), ...recommendedDeny]);
  const denySet = new Set(deny);
  const allow = uniqueClean(
    (Array.isArray(perms.allow) ? perms.allow : []).filter(
      (r) => !/^Bash(\(\*\)|\(:\*\))?$/i.test(String(r).trim()) && !denySet.has(String(r).trim())
    )
  );
  const ask = uniqueClean(Array.isArray(perms.ask) ? perms.ask : []);

  const out = { ...parsed, permissions: { ...perms } };
  if (allow.length) out.permissions.allow = allow; else delete out.permissions.allow;
  if (ask.length) out.permissions.ask = ask; else delete out.permissions.ask;
  out.permissions.deny = deny;
  return JSON.stringify(out, null, 2);
}

// Pure-JS zero-dependency binary ZIP builder (STORE method, IEEE 802.3 CRC32)
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function buildStoreZip(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data instanceof Uint8Array ? entry.data : encoder.encode(String(entry.data));
    const crc = crc32(data);
    const size = data.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5999, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5999, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, data);
    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  let centralSize = 0;
  for (const c of centralParts) centralSize += c.length;

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const result = new Uint8Array(totalLen);
  let pos = 0;
  for (const p of localParts) { result.set(p, pos); pos += p.length; }
  for (const p of centralParts) { result.set(p, pos); pos += p.length; }
  result.set(eocd, pos);
  return result;
}
