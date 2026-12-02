#!/usr/bin/env node
/**
 * Stop: blocks the end of a turn when the last assistant message asks the human for a reply
 * in plain text, without the question tool (R-met-048). Blocks at most once per turn, using
 * `stop_hook_active` to avoid a loop (R-met-049). Detection is a heuristic.
 * Installed by `prumo harness sync` when `.claude/` exists.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ASK_PHRASES = /\b(me diga|me conte|responda|escolha|informe|qual|quais)\b/i;

export function asksInText(message) {
  const text = String(message ?? '').trim();
  if (text === '') return false;
  return text.endsWith('?') || ASK_PHRASES.test(text);
}

/**
 * R-triage-008: the hook blocks only when the current branch has declared work (a draft idea or
 * a fix record names the branch). Returns null outside git or on a detached HEAD, where the
 * hook keeps blocking.
 */
export function hasDeclaredWork(root) {
  let branch = '';
  try {
    branch = execFileSync('git', ['branch', '--show-current'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
  if (!branch) return null;
  for (const folder of ['idea', 'fix']) {
    const dir = join(root, '.prumo', folder);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
      const front = readFileSync(join(dir, file), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
      const m = front && front[1].match(/^branch:\s*["']?([^"'\r\n]*?)["']?\s*$/m);
      if (m && m[1] === branch) return true;
    }
  }
  return false;
}

/** Decides for one Stop event: block a question in text once per turn, only with declared work. */
export function shouldBlock(root, input) {
  if (input?.stop_hook_active) return false;
  if (!asksInText(input?.last_assistant_message ?? input?.last_model_message)) return false;
  return hasDeclaredWork(root) !== false;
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
  if (shouldBlock(input?.cwd ?? process.cwd(), input)) {
    process.stdout.write(
      `${JSON.stringify({
        decision: 'block',
        reason: 'Prumo: a última mensagem pede resposta em texto. Use a ferramenta de perguntas, com bloco prumo:question antes.',
      })}\n`,
    );
  }
  process.exit(0);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
