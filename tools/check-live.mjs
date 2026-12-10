// Compare the live desk with this working copy. Run: node tools/check-live.mjs [url]
// Exits 1 on a difference, so a deploy that did not land is easy to see.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const local = readFileSync(join(here, '..', 'index.html'));
const url = process.argv[2] || 'https://anonymoussouss-max.github.io/studying/index.html';
const res = await fetch(url, { cache: 'no-store' });
if (!res.ok) { console.error(`Live page did not load: HTTP ${res.status}`); process.exit(1); }
const live = Buffer.from(await res.arrayBuffer());
// git stores LF, the working copy may use CRLF: compare the same text, not the line endings
const norm = b => Buffer.from(b.toString('utf8').replace(/\r\n/g, '\n'));
const hash = b => createHash('sha256').update(norm(b)).digest('hex');
if (hash(live) === hash(local)) { console.log(`Live matches this copy: ${url}`); process.exit(0); }
console.error(`Live DIFFERS from this copy.\n  live  ${hash(live)} (${live.length} bytes)\n  local ${hash(local)} (${local.length} bytes)\nWait for the Pages build, then run again.`);
process.exit(1);
