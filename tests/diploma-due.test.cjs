'use strict';
// Diploma time only from assignments Ayan adds (8 Dec 2026): none added = no diploma blocks; an assignment's minutes, less diploma
// time logged since it was added, spread over the days before it is due. Synthetic fixtures only. Run: node --test tests/diploma-due.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const D = '2026-12-08', NOW = new Date(D + 'T12:00:00').getTime();
class FD extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
const ctx = { Date: FD, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => (k === 'kg-lab-v1' ? '{}' : null), setItem() {} } };
ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); const SP = ctx.StudyPlan;
const S = due => ({ diploma: { week: 120, heavy: {}, due } });

test('no assignment, no diploma time, whatever the old weekly amount says', () => {
  assert.strictEqual(SP.diplomaPlan(S([]), D, []).today, 0);
  assert.strictEqual(SP.schedCtx(D).diplomaToday, 0);
});

test('an assignment spreads over the days before its due date; logged diploma time counts against the earliest due first', () => {
  const a = { id: 'dp1', what: 'C assignment 3', due: '2026-12-12', min: 120, made: '2026-12-06' };
  let p = SP.diplomaPlan(S([a]), D, []);
  assert.strictEqual(p.today, 30, '120 min over 4 days');
  assert.match(p.title, /C assignment 3 \(due 2026-12-12\)/);
  p = SP.diplomaPlan(S([a]), D, [{ subject: 'Diploma', date: '2026-12-07', minutes: 80 }, { subject: 'Physics', date: '2026-12-07', minutes: 60 }]);
  assert.strictEqual(p.items[0].left, 40); assert.strictEqual(p.today, 15, 'never a block under 15 minutes');
  assert.strictEqual(SP.diplomaPlan(S([Object.assign({}, a, { due: D })]), D, []).today, 120, 'due today: all of it today');
  assert.strictEqual(SP.diplomaPlan(S([Object.assign({}, a, { done: D })]), D, []).today, 0, 'done: no time');
  assert.strictEqual(SP.diplomaPlan(S([Object.assign({}, a, { due: '2026-12-07' })]), D, []).today, 0, 'past due: no time');
});

test('the desk adds and finishes assignments; the weekly buttons are gone', () => {
  assert.match(html, /<form data-f="kgddue"/);
  assert.match(html, /kgddue: v => \{/);
  assert.match(html, /kgddipdone: b => \{/);
  assert.ok(!/data-a="kgddip" data-v="\$\{m\}"/.test(html), 'the week type buttons are gone');
});
