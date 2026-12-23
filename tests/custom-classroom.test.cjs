'use strict';
// The revision classroom: pick any lectures from one subject, 6 questions each, hardest first.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');

test('the Spaced reviews panel offers a revision classroom with subject and lecture pickers', () => {
  for (const s of ['REVISION CLASSROOM', 'data-a="kgcustomsubj"', 'data-kgcustomlec', 'data-a="kgcustomstart"', 'One subject per session. Each lecture gets 6 questions, hardest first.'])
    assert.ok(html.includes(s), s);
});

test('startCustom enforces one subject, six questions per lecture, and hardest first', () => {
  const fn = /async function startCustom\(subj, ids\) \{([\s\S]*?)\n  \}/.exec(html);
  assert.ok(fn, 'startCustom is on the page');
  for (const s of ['One subject per session', 'plan: 6 * items.length', 'items.sort((a, b) => avg(a) - avg(b))'])
    assert.ok(fn[1].includes(s), s);
  assert.ok(html.includes('window.__kgStartCustom = startCustom'), 'the function is exposed');
  assert.ok(html.includes('M.ACTIONS.kgcustomstart'), 'the start action is wired');
});

test('ticking a revision lecture updates the button and count in place without a full render or scroll jump', () => {
  const handler = /document\.addEventListener\('change', e => \{ const c = e\.target\.closest\?\.\('\[data-kgcustomlec\]'\);\s*if \(!c\) return;([\s\S]*?)\n  M\.PANELS\.srs/.exec(html);
  assert.ok(handler, 'the lecture change handler is on the page');
  assert.ok(!/M\.render\(\)|render\(\)/.test(handler[1]), 'no full render on tick');
  assert.ok(handler[1].includes('sb.disabled = !customSel.ids.length'));
  assert.ok(handler[1].includes("cnt.textContent = `${k} lecture${k === 1 ? '' : 's'} · ${k * 6} questions`"));
});
