'use strict';
// (16 Dec 2026) a proof answer often carries the working ("total length = 4", "product = -16/5"): the final answer
// after the last "=" or "is" is read, and a fraction like -16/5 is handled, instead of only a number at the start.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = /const answerNum = s => \{([\s\S]*?)\n  \};/.exec(html);
const SUPD = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
const M = { num: s => { const t = String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, c => SUPD[c]).replace(/,/g, '').replace(/\s/g, '').replace(/[x×*·]10\^?/i, 'e').replace(/−/g, '-'); const m = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(t); return m ? Number(m[0]) : NaN; } };
const answerNum = new Function('SUPD', 'M', 'return s => {' + src[1] + '\n};')(SUPD, M);

test('proof answers with working are read from the final answer', () => {
  assert.strictEqual(answerNum('total length = 4'), 4);
  assert.strictEqual(answerNum('product = -16/5'), -16 / 5);
  assert.strictEqual(answerNum('belongs to [1/3, 1] U [2, 3], greatest integer is 3'), 3);
  assert.strictEqual(answerNum('-4/5 and x = 4, product = -16/5'), -16 / 5);
  assert.strictEqual(answerNum('4'), 4);
  assert.strictEqual(answerNum('-2/3'), -2 / 3);
});

test('a finished proof can be re-marked with the working included', () => {
  assert.match(html, /proofremark: \(\) => \{/);
  assert.match(html, /data-a="proofremark"/);
});
