'use strict';
// B22 (13 Dec 2026): Iroha's recall-check grade is tied to that question and that message; a failed or timed-out check leaves nothing pending.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(process.env.KG_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8');
test('the pending grade carries the question key and the exact message', () => {
  assert.match(html, /window\.__kgPendingSrGrade = \{ mode: 'auto', key: askKey\(L\.ask\), text: msg, at: Date\.now\(\) \}; window\.__irohaAsk\?\.\(msg\)/);
  assert.ok(!html.includes("window.__kgPendingSrGrade = 'auto'"));
});
test('only her reply to that message grades, and only that question', () => {
  assert.match(html, /if \(from === 'iroha' && P && typeof P === 'object' && P\.text === userText\)/);
  assert.match(html, /if \(g\) window\.__kgSrGrade\?\.\(g, P\.key\)/);
  assert.match(html, /\(!key \|\| key === askKey\(L\.ask\)\)\) grade\(g\)/);
});
test('a failed or timed-out check clears the pending grade', () => {
  assert.match(html, /failLine\("iroha", r, text\)\); face\("stern", 4000\); const P = window\.__kgPendingSrGrade; if \(P && P\.text === text\) window\.__kgPendingSrGrade = null;/);
});
test('askKey separates two asks of the same card', () => {
  const m = /const askKey = (k => [^\n]+);/.exec(html); assert.ok(m); const askKey = eval(m[1]);
  const q = { kind: 'card', id: 'c1', text: 'x' };
  assert.notStrictEqual(askKey({ q, at: 1 }), askKey({ q, at: 2 })); assert.strictEqual(askKey({ q: null }), ''); assert.strictEqual(askKey({ q, at: 5 }), 'card:c1@5');
});
