#!/usr/bin/env node
/**
 * UserPromptSubmit: tell the agent what Prumo artifacts are missing, so it
 * interviews the human before changing code nobody specified.
 * Installed by `prumo harness sync` when `.claude/` exists. Never blocks: it only
 * adds context.
 */
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '../..');
const MAX_LISTED = 5;

function prumoBin(root) {
  const candidates = [process.env.PRUMO_BIN, join(root, 'node_modules', '.bin', 'prumo')].filter(Boolean);
  return candidates.find((c) => existsSync(c)) ?? null;
}

function gaps(root) {
  const bin = prumoBin(root);
  if (!bin) return null;
  const cmd = bin.endsWith('.js') ? process.execPath : bin;
  const args = [...(bin.endsWith('.js') ? [bin] : []), 'gaps', '--json', '--no-record', '--root', root];
  const r = spawnSync(cmd, args, { cwd: root, encoding: 'utf8', timeout: 20000 });
  try {
    return JSON.parse(r.stdout);
  } catch {
    return null;
  }
}

function main() {
  const result = gaps(ROOT);
  if (!result || !Array.isArray(result.gaps) || result.gaps.length === 0) process.exit(0);

  const byKind = (k) => result.gaps.filter((g) => g.kind === k);
  const modules = byKind('module-without-intent').map((g) => g.target);
  const drafts = byKind('intent-draft');
  const noContract = byKind('rule-without-contract');
  const noOracle = byKind('rule-without-oracle');
  const listed = (items) => items.slice(0, MAX_LISTED).join(', ') + (items.length > MAX_LISTED ? `, +${items.length - MAX_LISTED}` : '');

  const lines = ['Prumo: artifacts missing in this project.'];
  if (modules.length) lines.push(`- ${modules.length} module(s) with no intent: ${listed(modules)}.`);
  if (drafts.length) lines.push(`- ${drafts.length} intent(s) still draft (rules not approved).`);
  if (noContract.length) lines.push(`- ${noContract.length} rule(s) without a frozen contract.`);
  if (noOracle.length) lines.push(`- ${noOracle.length} rule(s) without an oracle.`);
  lines.push(
    'If the request changes code in one of these modules, do not implement yet. Call the MCP tool prumo_gaps with the path as scope (CLI fallback only when MCP is unavailable: `npx prumo gaps <path>`) and interview the user with its questions, one at a time, in the locale set in prumo.config, each one a self-contained brief (skill prumo/spec-interviewer). Write the answers as a draft intent with `covers: <module>` in its frontmatter, show it, and ask the user to approve it. Never mark rules approved without an explicit yes.',
  );

  process.stdout.write(
    `${JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: lines.join('\n') } })}\n`,
  );
  process.exit(0);
}

main();
