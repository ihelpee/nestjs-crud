#!/usr/bin/env node
/**
 * PreToolUse (Agent/Task): a delegation needs the Prumo briefing block (R-methodology-006).
 * The lead agent gets the block from the MCP tool `prumo_subagent_brief` and pastes it at the
 * start of the delegation text. A delegation whose text has no block is denied.
 * Installed by `prumo harness sync` when `.claude/` exists.
 */

import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MARKER = 'PRUMO-SUBAGENT-BRIEF v1';

/**
 * The built-in `web-fetch` agent only reads web pages: it cannot change files, create rules or
 * write to git, so it needs no briefing block. The exemption is by name, so it holds only while
 * no project or user agent of the same name exists (such an agent could declare other tools).
 */
export function isBuiltinWebFetch(input, root, home = homedir()) {
  if (input?.tool_input?.subagent_type !== 'web-fetch') return false;
  const definitions = [join(root, '.claude', 'agents', 'web-fetch.md'), join(home, '.claude', 'agents', 'web-fetch.md')];
  return !definitions.some((file) => existsSync(file));
}

function readStdin() {
  return new Promise((done) => {
    let buf = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => (buf += c));
    process.stdin.on('end', () => done(buf));
  });
}

async function main() {
  let input;
  try {
    input = JSON.parse(await readStdin());
  } catch {
    process.exit(0);
  }
  const prompt = input?.tool_input?.prompt;
  if (typeof prompt !== 'string') process.exit(0);
  if (prompt.includes(MARKER)) process.exit(0);
  // The hook lives in <root>/.claude/hooks/; the session cwd wins when the host sends it.
  const root = input?.cwd ?? dirname(dirname(dirname(fileURLToPath(import.meta.url))));
  if (isBuiltinWebFetch(input, root, process.env.HOME)) process.exit(0);

  const reason =
    'Prumo: a delegation needs the briefing block. Call the MCP tool `prumo_subagent_brief` with the task and the files, ' +
    'and paste the block at the start of the delegation text. The block forbids creating rules, ids and seals, freezing, ' +
    'giving approval and git writes, and it tells the subagent to stop and report a question.';
  process.stdout.write(
    `${JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } })}\n`,
  );
  process.exit(0);
}

main().catch(() => process.exit(0));
