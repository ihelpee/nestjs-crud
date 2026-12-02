#!/usr/bin/env node
/**
 * Session worktree guard for agent hosts (Cursor, Claude Code, Codex, Gemini, Antigravity).
 *
 * Inside an isolated session worktree: allow all tools.
 * Outside: allow read-only inspection and `prumo session start` / `resume`; deny mutations.
 */
import { spawnSync } from 'node:child_process';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';

function readInput() {
  return new Promise((done) => {
    let text = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => (text += chunk));
    process.stdin.on('end', () => done(text));
  });
}

function isSessionStart(event) {
  return event?.hook_event_name === 'SessionStart' || event?.hook_event_name === 'sessionStart';
}

/**
 * Antigravity session-start payloads carry no `hook_event_name`: they are the session
 * object itself (conversationId + workspacePaths) without a toolCall. D-008: Antigravity
 * is its own integration, detected by shape, not by the host flag alone.
 */
function isAntigravityStartShape(event) {
  if (!event || typeof event !== 'object') return false;
  if (event.toolCall || event.tool_name || event.toolName || event.tool_input || event.toolInput) return false;
  return Array.isArray(event.workspacePaths) || Boolean(event.conversationId);
}

function isStartEvent(host, event) {
  return isSessionStart(event) || (host === 'antigravity' && isAntigravityStartShape(event));
}

/**
 * D-002/D-015: on Antigravity the answer result is not supplied by the host, so the
 * session start must say out loud that only the skill guidance applies and the model
 * can ignore it (asserted by the black-box oracle).
 */
const ANTIGRAVITY_START_WARNING =
  'Prumo: the answer protection is unavailable for this agent; only skill guidance applies and the model can ignore it.';

function startReason(host, base) {
  return host === 'antigravity' ? `${ANTIGRAVITY_START_WARNING}\n${base}` : base;
}

function allow(host, event, reason = '') {
  if (isStartEvent(host, event)) {
    if (host === 'codex' || host === 'gemini') {
      const payload = reason
        ? { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: reason } }
        : { hookSpecificOutput: { hookEventName: 'SessionStart' } };
      process.stdout.write(`${JSON.stringify(payload)}\n`);
    } else if (host === 'cursor') {
      const payload = reason ? { additional_context: reason } : {};
      process.stdout.write(`${JSON.stringify(payload)}\n`);
    } else {
      const payload = reason ? { systemMessage: reason } : {};
      process.stdout.write(`${JSON.stringify(payload)}\n`);
    }
    return;
  }
  if (host === 'gemini') {
    process.stdout.write(`${JSON.stringify({ decision: 'allow', ...(reason && { reason }) })}\n`);
  } else if (host === 'cursor') {
    process.stdout.write(
      `${JSON.stringify({
        permission: 'allow',
        ...(reason && { agent_message: reason, user_message: reason }),
      })}\n`,
    );
  } else if (host === 'claude-code') {
    process.stdout.write(
      `${JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'allow',
          ...(reason && { permissionDecisionReason: reason }),
        },
      })}\n`,
    );
  } else {
    process.stdout.write(
      `${JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'allow',
          ...(reason && { permissionDecisionReason: reason }),
        },
      })}\n`,
    );
  }
}

function respond(host, event, reason) {
  if (isStartEvent(host, event)) {
    if (host === 'codex' || host === 'gemini') {
      process.stdout.write(
        `${JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: reason } })}\n`,
      );
    } else if (host === 'cursor') {
      process.stdout.write(`${JSON.stringify({ additional_context: reason })}\n`);
    } else {
      process.stdout.write(`${JSON.stringify({ systemMessage: reason })}\n`);
    }
    return;
  }
  if (host === 'gemini') {
    process.stdout.write(`${JSON.stringify({ decision: 'deny', reason })}\n`);
  } else if (host === 'cursor') {
    process.stdout.write(`${JSON.stringify({ permission: 'deny', user_message: reason, agent_message: reason })}\n`);
  } else if (host === 'claude-code') {
    process.stdout.write(
      `${JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'deny',
          permissionDecisionReason: reason,
        },
      })}\n`,
    );
  } else {
    process.stdout.write(
      `${JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'deny',
          permissionDecisionReason: reason,
        },
      })}\n`,
    );
  }
}

async function isRegisteredWorktree(repositoryRoot, worktreeRoot) {
  const sessionDir = resolve(repositoryRoot, '.worktrees', '.sessions');
  let entries = [];
  try {
    entries = await readdir(sessionDir);
  } catch {
    return false;
  }
  const wanted = resolve(worktreeRoot);
  for (const name of entries) {
    if (!name.endsWith('.json')) continue;
    try {
      const record = JSON.parse(await readFile(resolve(sessionDir, name), 'utf8'));
      if (record?.worktreePath && resolve(String(record.worktreePath)) === wanted) return true;
    } catch {
      // ignore malformed session records
    }
  }
  return false;
}

const READ_TOOLS = new Set([
  'Read',
  'Grep',
  'Glob',
  'SemanticSearch',
  'WebSearch',
  'WebFetch',
  'FetchMcpResource',
  'ListMcpResources',
  'GetDynamicTools',
  'ReadLints',
  'SearchConversations',
  'AskQuestion',
]);

const MUTATION_TOOLS = new Set(['Write', 'StrReplace', 'ApplyPatch', 'Delete', 'EditNotebook']);

/**
 * Issue #139: Prumo's own setup commands must work from the main checkout, otherwise the
 * guard blocks the very commands that install it. They write only Prumo configuration.
 */
const SESSION_BOOTSTRAP =
  /^(?:(?:npx|pnpm\s+(?:exec|dlx)|yarn|bunx)\s+(?:--no-install\s+|-y\s+)?)?(?:@ihelpee-ai\/)?prumo(?:@\S+)?\s+(?:session\s+(?:start|resume)|begin|setup|init|interview|harness\s+sync|gaps|doctor)\b/;

const MUTATING_SHELL =
  /\b(git\s+(?:commit|push|add|reset|checkout|merge|rebase|cherry-pick)|pnpm\s+(?:install|add|remove|update)|npm\s+(?:install|ci|add|uninstall)|yarn\s+(?:add|install)|rm\s+(-rf?\s+)?[^\s;|&]*\/?src\b|\btee\s+[^\s;|&]+\s*>|cargo\s+install\b|pip\s+install\b)/;

const INSPECTION_SEGMENT =
  /^(?:cd\b|git\s+(?:status|log|diff|show|branch|rev-parse|remote|fetch)\b|ls\b|pwd\b|which\b|tea\b|npx\s+prumo\s+(?:status|gate|report|skills)\b|prumo\s+(?:status|gate|report|skills)\b|node\s+(?:--check\s+)?\.?\.?\/?(?:packages\/core\/assets\/session\/)?prumo-session-guard(?:\.js|cjs)?\b|cat\b|head\b|tail\b|sed\s+-n\b|awk\b|find\b|rg\b|grep\b)/;

function shellSegments(cmd) {
  return String(cmd || '')
    .split(/(?:&&|\|\||;)/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function classifyShell(cmd) {
  const segments = shellSegments(cmd);
  if (segments.length === 0) return 'allow';
  for (const segment of segments) {
    if (SESSION_BOOTSTRAP.test(segment)) continue;
    if (MUTATING_SHELL.test(segment)) return 'deny';
    if (INSPECTION_SEGMENT.test(segment)) continue;
    return 'deny';
  }
  return 'allow';
}

/**
 * Antigravity nests the tool under `toolCall` (`{name, args}`), with the shell command
 * in `args.CommandLine` and the working directory in `args.Cwd`. Normalize that shape to
 * the flat `{tool, input}` shape the other hosts use.
 */
function unwrapToolCall(event) {
  const call = event?.toolCall;
  if (!call || typeof call !== 'object') return null;
  const args = call.args && typeof call.args === 'object' ? call.args : {};
  const input = { ...args };
  if (args.CommandLine !== undefined && input.command === undefined) input.command = args.CommandLine;
  if (args.Cwd !== undefined && input.cwd === undefined) input.cwd = args.Cwd;
  return { tool: String(call.name || ''), input };
}

function extractTool(event, raw) {
  const unwrapped = unwrapToolCall(event);
  const tool = unwrapped?.tool || event.tool_name || event.toolName || event.name || '';
  const input = unwrapped?.input || event.tool_input || event.toolInput || event.input || event.arguments || {};
  if (tool) return { tool: String(tool), input };
  try {
    const data = JSON.parse(raw);
    const nested = unwrapToolCall(data);
    return {
      tool: String(nested?.tool || data.tool_name || data.toolName || data.name || ''),
      input: nested?.input || data.tool_input || data.toolInput || data.input || data.arguments || {},
    };
  } catch {
    return { tool: '', input: {} };
  }
}

const RELAXED_START_HINT = [
  'Prumo session guard: outside an isolated worktree you may inspect (Read/Grep/Glob and read-only shell) and run `prumo session start` / `resume`.',
  'Mutations require a session worktree:',
  '  prumo session start --host <host> --task <tarefa>',
  '  prumo session resume --host <host> --task <tarefa>',
].join('\n');

const DENY_MUTATION =
  'Mutação fora da worktree isolada não permitida. Use `prumo session start` / `resume`.';

const DENY_SHELL = [
  'Shell mutável fora da worktree isolada não permitida.',
  'Permitidos aqui: inspeção, `tea`, `git status/log/diff`, `prumo setup|interview|harness sync` e `prumo session start|resume`.',
  'Próximo passo: `npx prumo session start --host <host> --task <tarefa>` e continue dentro da worktree criada.',
].join('\n');

const DENY_SIDE_EFFECT =
  'Ferramenta com efeitos colaterais bloqueada fora da worktree. Entre na WT com `prumo session resume`.';

function evaluateOutsideWorktree(host, event, raw) {
  const { tool, input } = extractTool(event, raw);
  if (!raw?.trim() && !tool) {
    allow(host, event, 'guard-heartbeat');
    return;
  }
  if (READ_TOOLS.has(tool)) {
    allow(host, event, 'read-only-outside-wt');
    return;
  }
  if (MUTATION_TOOLS.has(tool) || /write|edit|apply/i.test(tool)) {
    respond(host, event, DENY_MUTATION);
    return;
  }
  if (tool === 'Shell' || tool === 'Bash' || tool === 'run_shell_command' || tool === 'run_command') {
    const cmd = input.command || input.cmd || '';
    if (classifyShell(cmd) === 'allow') {
      allow(host, event, 'inspection-or-session-bootstrap');
    } else {
      respond(host, event, DENY_SHELL);
    }
    return;
  }
  if (tool === 'Task' || tool === 'CallDynamicTool' || tool === 'TodoWrite') {
    respond(host, event, DENY_SIDE_EFFECT);
    return;
  }
  if (!tool) {
    allow(host, event, 'guard-heartbeat');
    return;
  }
  respond(host, event, DENY_SIDE_EFFECT);
}

async function main() {
  const host = process.argv[2] || 'unknown';
  const raw = await readInput();
  let event = {};
  try {
    event = raw?.trim() ? JSON.parse(raw) : {};
  } catch {
    respond(host, event, 'Prumo could not verify the session worktree. Restart through `prumo session start` before using tools.');
    if (host === 'gemini') process.exitCode = 2;
    return;
  }


  const cwd = resolve(
    event.cwd || event.workspacePaths?.[0] || event.workspace_roots?.[0] || process.env.CURSOR_PROJECT_DIR || process.env.CLAUDE_PROJECT_DIR || process.cwd(),
  );

  const commonDirResult = spawnSync('git', ['-C', cwd, 'rev-parse', '--path-format=absolute', '--git-common-dir'], {
    encoding: 'utf8',
  });
  if (commonDirResult.status !== 0) {
    if (isStartEvent(host, event)) {
      allow(host, event, startReason(host, RELAXED_START_HINT));
      return;
    }
    evaluateOutsideWorktree(host, event, raw);
    return;
  }

  const repositoryRoot = dirname(resolve(commonDirResult.stdout.trim()));
  const localPath = relative(repositoryRoot, cwd).split(sep).join('/');
  const segments = localPath.split('/');
  const gitDirResult = spawnSync('git', ['-C', cwd, 'rev-parse', '--path-format=absolute', '--git-dir'], {
    encoding: 'utf8',
  });
  const isLinkedWorktree =
    gitDirResult.status === 0 && resolve(gitDirResult.stdout.trim()) !== resolve(commonDirResult.stdout.trim());
  const topLevelResult = spawnSync('git', ['-C', cwd, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' });
  const worktreeRoot =
    topLevelResult.status === 0 ? resolve(topLevelResult.stdout.trim()) : resolve(cwd);
  const taskName = worktreeRoot.split(sep).pop();
  const underPrumoWorktrees =
    !isAbsolute(localPath) && segments[0] === '.worktrees' && Boolean(segments[1]) && segments[1] !== '.sessions';
  const underClaudeWorktrees =
    !isAbsolute(localPath) && segments[0] === '.claude' && segments[1] === 'worktrees' && Boolean(segments[2]);
  const registered = await isRegisteredWorktree(repositoryRoot, worktreeRoot);
  const inTaskWorktree = isLinkedWorktree || underPrumoWorktrees || underClaudeWorktrees || registered;

  if (inTaskWorktree) {
    const sessionId = String(event.session_id || '');
    if (/^[A-Za-z0-9_-]+$/.test(sessionId)) {
      const sessionDir = resolve(repositoryRoot, '.worktrees', '.sessions');
      await mkdir(sessionDir, { recursive: true });
      await writeFile(
        resolve(sessionDir, `${host}-${sessionId}.json`),
        `${JSON.stringify({ host, sessionId, task: taskName, worktreePath: worktreeRoot }, null, 2)}\n`,
        'utf8',
      );
    }
    allow(host, event, startReason(host, 'isolated-worktree'));
    return;
  }

  if (isStartEvent(host, event)) {
    allow(host, event, startReason(host, RELAXED_START_HINT));
    return;
  }

  evaluateOutsideWorktree(host, event, raw);
}

main().catch(() => {
  allow(process.argv[2] || 'unknown', {}, 'guard-fallback-allow');
});