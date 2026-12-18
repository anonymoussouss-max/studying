'use strict';
// Regression tests for two 18 Dec 2026 fixes found by real-browser simulation:
// 1. a JSON null (or any non-object) stored under kg-lab-v1 must not crash the desk: the lab
//    loader falls back to {} instead of handing null to lateSchedule/planLog readers.
// 2. a mid-day "re-plan from now" (16 Dec 2026, wake 11:00, re-plan 4:30 PM) must never split a
//    lecture into a piece under 15 minutes: the 'late' flag is only consumed when the 15-minute
//    shift actually happens. Fixture: tests/fixtures/replan-990.json (syl + sched of that day).
// Run: node --test tests/lab-null-and-late-flag.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const D = '2026-12-16', NOW = new Date(D + 'T16:30:00').getTime();
class FD extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
const lab = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'replan-990.json'), 'utf8'));
const page = stored => {
  const ctx = { Date: FD, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => (k === 'kg-lab-v1' ? stored : null), setItem() {} } };
  ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); return ctx;
};

test('corrupt kg-lab-v1 values do not crash the lab loader', () => {
  for (const bad of ['{bad json', 'null', '[]', '1', '"str"']) {
    const c = page(bad); const SP = c.StudyPlan;
    let t;
    assert.doesNotThrow(() => { t = SP.templateDay(null, D, 3, 990, { actual14: {}, loggedAny: true, noCExam: true }); }, `kg-lab-v1=${JSON.stringify(bad)}: templateDay reads labData without throwing`);
    assert.ok(t && Array.isArray(t.rows) && t.rows.length, `kg-lab-v1=${JSON.stringify(bad)}: the day still plans`);
  }
  const c = page('{"v":1,"lateSchedule":[[540,600,"study",60]]}'); const SP = c.StudyPlan;
  assert.ok(SP.templateDay(null, D, 3, 990, { actual14: {}, loggedAny: true, noCExam: true }).rows.length, 'a valid object is still read');
});

test('re-plan at 16:30 never leaves a lecture piece under 15 minutes', () => {
  const c = page('{}'); const SP = c.StudyPlan;
  const t = SP.templateDay(lab, D, 3, 990, Object.assign({}, { actual14: {}, loggedAny: true, noCExam: true }));
  const lec = t.rows.filter(r => r.kind === 'study' && r.part === 'lec');
  assert.ok(lec.length, 'the day has lecture blocks');
  const pieces = lec.filter(r => !/Earlier study block/.test(r.title)).map(r => r.e - r.s);
  assert.ok(pieces.length, 'a real lecture is planned after the re-plan');
  for (const m of pieces) assert.ok(m >= 15, `every lecture piece is at least 15 min (got ${m})`);
  const total = pieces.reduce((a, b) => a + b, 0);
  assert.strictEqual(total, 125, 'the lecture keeps its whole remaining time (110 + 15, 18 Dec 2026 fix)');
});
