// node src/lib/csp.test.ts — a CSP de public/_headers precisa liberar cada <script> embutido do index.html
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const headers = readFileSync('public/_headers', 'utf8');
const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
assert.ok(inline.length > 0, 'esperava scripts embutidos no index.html');
for (const code of inline) {
  const hash = `'sha256-${createHash('sha256').update(code).digest('base64')}'`;
  assert.ok(headers.includes(hash), `script embutido mudou: troque o hash em public/_headers por ${hash}`);
}
assert.ok(!/script-src[^;]*'unsafe-inline'/.test(headers), 'script-src não pode ter unsafe-inline');
console.log('csp.test ok');
