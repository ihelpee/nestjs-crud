#!/usr/bin/env node
/**
 * PreToolUse (AskUserQuestion): a question needs its question block first.
 * The agent writes a block `<!-- prumo:question id="Q-nnn" state="open" -->` with the question
 * text in a draft idea under `.prumo/idea/`, then asks. This hook denies the question when no
 * open block contains the question text. Errors ask for the human's confirmation (D-met-042).
 * Installed by `prumo harness sync` when `.claude/` exists.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const BLOCK = /<!--\s*prumo:question\s+id="([^"]+)"\s+state="open"\s*-->([\s\S]*?)<!--\s*\/prumo:question\s*-->/g;

export function normalize(text) {
  return String(text).replace(/\s+/g, ' ').trim().toLowerCase();
}

/** Returns the open question blocks in draft ideas under `root/.prumo/idea`. */
export function openBlocks(root) {
  const dir = join(root, '.prumo', 'idea');
  if (!existsSync(dir)) return [];
  const out = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const text = readFileSync(join(dir, file), 'utf8');
    const front = text.match(/^---\n([\s\S]*?)\n---/);
    if (!front || !/^status:\s*draft\s*$/m.test(front[1])) continue;
    for (const m of text.matchAll(BLOCK)) out.push({ file, id: m[1], body: m[2] });
  }
  return out;
}

/**
 * R-triage-008: the hook asks for a question block only when the current branch has declared
 * work (a draft idea or a fix record names the branch). Returns null outside git or on a
 * detached HEAD, where the hook keeps asking for the block.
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

/**
 * A question about the context of the work (state, code, situation), not about the idea in
 * interview. It needs no block and is not recorded. The agent marks it with header "Contexto".
 */
export function isContextQuestion(q) {
  return normalize(q?.header ?? '').startsWith('contexto');
}

/** Decides for one AskUserQuestion input. */
export function decide(root, toolInput) {
  const questions = Array.isArray(toolInput?.questions) ? toolInput.questions : [];
  if (questions.length === 0) return { decision: 'allow' };
  if (hasDeclaredWork(root) === false) return { decision: 'allow' };
  const blocks = openBlocks(root).map((b) => normalize(b.body));
  const missing = questions.filter((q) => {
    if (isContextQuestion(q)) return false;
    const text = normalize(q?.question ?? '');
    return text === '' || !blocks.some((body) => body.includes(text));
  });
  if (missing.length === 0) return { decision: 'allow' };
  return {
    decision: 'deny',
    reason: `Prumo: a pergunta sobre a ideia não tem bloco prumo:question com estado open. Crie o bloco antes de perguntar: ${missing[0].question}. Se a pergunta for sobre o contexto do trabalho, use header "Contexto" e ela passa sem bloco.`,
  };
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
    emit('ask', 'Prumo: não consegui ler a entrada do hook. Confirme com a pessoa.');
    return;
  }
  if (input?.tool_name !== 'AskUserQuestion') process.exit(0);
  const root = input.cwd ?? process.cwd();
  try {
    const result = decide(root, input.tool_input);
    if (result.decision === 'allow') process.exit(0);
    emit('deny', result.reason);
  } catch (err) {
    emit('ask', `Prumo: falha ao checar o bloco de pergunta (${err.message}). Confirme com a pessoa.`);
  }
}

function emit(decision, reason) {
  process.stdout.write(
    `${JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: reason } })}\n`,
  );
  process.exit(0);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
