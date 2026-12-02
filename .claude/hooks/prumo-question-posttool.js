#!/usr/bin/env node
/**
 * PostToolUse (AskUserQuestion): writes the literal answer into the open question block.
 * The block changes from `state="open"` to `state="answered"` and keeps the answer text.
 * The agent never writes the answer itself (D-met-025, D-met-027).
 * Installed by `prumo harness sync` when `.claude/` exists.
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/** Same normalization as prumo-question-pretool.js. Kept inline: each hook is copied on its own. */
export function normalize(text) {
  return String(text).replace(/\s+/g, ' ').trim().toLowerCase();
}

/** Extracts the literal answer from the tool result. Returns null when there is no answer. */
export function literalAnswer(response, questionText) {
  // Real format (live test, 2026-11-20): tool_response.answers maps the question text to the answer.
  if (response && typeof response === 'object' && response.answers && typeof response.answers === 'object') {
    const answer = response.answers[questionText];
    if (typeof answer === 'string' && answer !== '') return { state: 'answered', answer };
    return { state: 'declined', answer: null };
  }
  const text = typeof response === 'string' ? response : JSON.stringify(response ?? '');
  const declined = /did not answer|não respondeu|recus/i.test(text);
  if (declined) return { state: 'declined', answer: null };
  const esc = questionText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = text.match(new RegExp(`"${esc}"\\s*[=:]\\s*"([^"]+)"`));
  if (m) return { state: 'answered', answer: m[1] };
  return null;
}

/** Updates the matching open block in draft ideas. Returns the changed file or null. */
export function recordAnswer(root, questionText, result) {
  const dir = join(root, '.prumo', 'idea');
  if (!existsSync(dir) || !result) return null;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const path = join(dir, file);
    const text = readFileSync(path, 'utf8');
    const front = text.match(/^---\n([\s\S]*?)\n---/);
    if (!front || !/^status:\s*draft\s*$/m.test(front[1])) continue;
    const re = /<!--\s*prumo:question\s+id="([^"]+)"\s+state="open"\s*-->([\s\S]*?)<!--\s*\/prumo:question\s*-->/g;
    let changed = false;
    const next = text.replace(re, (whole, id, body) => {
      if (!normalize(body).includes(normalize(questionText))) return whole;
      changed = true;
      const note = result.answer === null ? '' : `\n**Resposta literal:** "${result.answer}"`;
      return `<!-- prumo:question id="${id}" state="${result.state}" -->${body.replace(/\s*$/, '')}${note}\n<!-- /prumo:question -->`;
    });
    if (changed) {
      writeFileSync(path, next, 'utf8');
      return file;
    }
  }
  return null;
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
  if (input?.tool_name !== 'AskUserQuestion') process.exit(0);
  const questionText = input?.tool_input?.questions?.[0]?.question ?? '';
  const result = literalAnswer(input?.tool_response, questionText);
  recordAnswer(input.cwd ?? process.cwd(), questionText, result);
  process.exit(0);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
