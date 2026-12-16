'use strict';
// (16 Dec 2026) a proof answer often carries the working ("total length = 4", "product = -16/5"): the final answer
// after the last "=" or "is" is read, and a fraction like -16/5 is handled, instead of only a number at the start.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const rootSrc = /const rootSum = s => \{([\s\S]*?)\n  \};/.exec(html);
const src = /const answerNum = s => \{([\s\S]*?)\n  \};/.exec(html);
const SUPD = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
const M = { num: s => { const t = String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, c => SUPD[c]).replace(/,/g, '').replace(/\s/g, '').replace(/[x×*·]10\^?/i, 'e').replace(/−/g, '-'); const m = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(t); return m ? Number(m[0]) : NaN; } };
const rootSum = new Function('return s => {' + rootSrc[1] + '\n};')();
const answerNum = new Function('SUPD', 'M', 'rootSum', 'return s => {' + src[1] + '\n};')(SUPD, M, rootSum);

test('proof answers with working are read from the final answer', () => {
  assert.strictEqual(answerNum('total length = 4'), 4);
  assert.strictEqual(answerNum('product = -16/5'), -16 / 5);
  assert.strictEqual(answerNum('belongs to [1/3, 1] U [2, 3], greatest integer is 3'), 3);
  assert.strictEqual(answerNum('-4/5 and x = 4, product = -16/5'), -16 / 5);
  assert.strictEqual(answerNum('4'), 4);
  assert.strictEqual(answerNum('-2/3'), -2 / 3);
  assert.strictEqual(answerNum('6 + root 13 + root 3'), 6 + Math.sqrt(13) + Math.sqrt(3));
  assert.strictEqual(answerNum('5 + √13'), 5 + Math.sqrt(13));
  assert.strictEqual(answerNum('1 + root 3'), 1 + Math.sqrt(3));
});

test('a proof stuck on loading can be retried or closed', () => {
  assert.match(html, /p\.state === 'loading'\) html \+= `<h3>\$\{esc\(c\.name\)\}<\/h3><p>\$\{p\.at && Date\.now\(\) - p\.at > 120000/);
  assert.match(html, /data-a="proofnew">Try again<\/button>/);
  assert.match(html, /for \(const k of \['proof', 'sprint', 'raid'\]\) if \(L\[k\] && L\[k\]\.state === 'loading'\)/);
});

test('a failed new proof can restore the last finished one', () => {
  assert.match(html, /if \(L\[kind\] && L\[kind\]\.state === 'done' && Array\.isArray\(L\[kind\]\.qs\)\) L\[kind \+ 'Prev'\] = L\[kind\];/);
  assert.match(html, /proofrestore: \(\) => \{/);
  assert.match(html, /data-a="proofrestore">Restore the last proof<\/button>/);
});

test('self-marking is gone: Iroha analyses the paper instead', () => {
  assert.ok(!html.includes('data-a="qmark"'), 'no Mark correct button');
  assert.ok(!html.includes('data-a="proofmaster"'), 'no Mark as mastered button');
  assert.ok(!html.includes('data-a="proofremark"'), 'no Re-mark this paper button');
  assert.match(html, /async function analyzeProof\(set\) \{/);
  assert.match(html, /IROHA'S ANALYSIS/);
  assert.match(html, /if \(kind === 'proof'\) \{ proofResult\(true\); analyzeProof\(set\); \}/);
});

test('a failed proof has a 24-hour cooldown before the next attempt', () => {
  assert.match(html, /set\.doneAt = Date\.now\(\)/);
  assert.match(html, /p\.doneAt \+ 24 \* 3600 \* 1000 - Date\.now\(\)/);
  assert.match(html, /Next proof in \$\{cdH\} h/);
  assert.match(html, /The cooldown stops retrying on a bad day/);
});

test('Abandon closes the proof/sprint, not the lecture study set', () => {
  assert.match(html, /setclose: b => \{ if \(b && b\.dataset && b\.dataset\.set\) \{ L\[b\.dataset\.set\] = null; save\(\); M\.render\(\); return; \} setId = ''; setCards = \[\]; M\.render\(\); \},/);
});
