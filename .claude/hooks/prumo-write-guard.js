#!/usr/bin/env node
/**
 * PreToolUse (Edit/Write): implementation waits for a frozen contract.
 * Asks `prumo allowed <path>`; when the stage holds implementation back, the
 * write needs the human's approval ("ask"), or is denied with
 * PRUMO_WRITE_GUARD_STRICT=1. Installed by `prumo harness sync` when `.claude/`
 * exists.
 */
import { existsSync, realpathSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = realpathSync(resolve(__dirname, '../..'));

/** Real path of a file that may not exist yet: resolve its nearest existing parent. */
function realPathOf(p) {
  let dir = dirname(p);
  const tail = [basename(p)];
  while (!existsSync(dir) && dirname(dir) !== dir) {
    tail.unshift(basename(dir));
    dir = dirname(dir);
  }
  try {
    return join(realpathSync(dir), ...tail);
  } catch {
    return p;
  }
}


function readStdin() {
  return new Promise((done) => {
    let buf = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => (buf += c));
    process.stdin.on('end', () => done(buf));
  });
}

function prumoBin(root) {
  const candidates = [process.env.PRUMO_BIN, join(root, 'node_modules', '.bin', 'prumo')].filter(Boolean);
  return candidates.find((c) => existsSync(c)) ?? null;
}

function allowed(root, rel) {
  const bin = prumoBin(root);
  if (!bin) return null;
  const cmd = bin.endsWith('.js') ? process.execPath : bin;
  const args = [...(bin.endsWith('.js') ? [bin] : []), 'allowed', rel, '--json', '--root', root];
  const r = spawnSync(cmd, args, { cwd: root, encoding: 'utf8', timeout: 20000 });
  try {
    const out = JSON.parse(r.stdout);
    return typeof out.allowed === 'boolean' ? out : null;
  } catch {
    return null;
  }
}

async function main() {
  let input;
  try {
    input = JSON.parse(await readStdin());
  } catch {
    process.exit(0);
  }
  const filePath = input?.tool_input?.file_path || input?.tool_input?.notebook_path;
  if (!filePath) process.exit(0);
  const rel = relative(ROOT, realPathOf(resolve(ROOT, String(filePath)))).replace(/\\/g, '/');
  if (rel.startsWith('..')) process.exit(0);

  const verdict = allowed(ROOT, rel);
  if (!verdict || verdict.allowed) process.exit(0);

  const decision = process.env.PRUMO_WRITE_GUARD_STRICT === '1' ? 'deny' : 'ask';
  const reason = `Prumo: ${rel} — ${verdict.reason}. Call the MCP tool prumo_gaps with \`${rel}\` as scope (CLI fallback only when MCP is unavailable: \`npx prumo gaps ${rel}\`) and interview the user before implementing.`;
  process.stdout.write(
    `${JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: reason } })}\n`,
  );
  process.exit(0);
}

main().catch(() => process.exit(0));
