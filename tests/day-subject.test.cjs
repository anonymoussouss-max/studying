'use strict';
// The day's subject holds all day: study logged today must not switch it (7 Dec 2026: 50 min of Maths logged at lunch switched
// the rest of the day to Chemistry). Synthetic sessions only. Run: node --test tests/day-subject.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const D = '2026-12-07', NOW = new Date(D + 'T16:28:00').getTime();
const load = sessions => {
  class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
  const store = { 'kg-lab-v1': '{}', 'ame-habit-v1': JSON.stringify({ sessions }) };
  const ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => store[k] == null ? null : store[k], setItem() {} } };
  ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); return ctx.StudyPlan;
};
const ses = (date, subject, minutes) => ({ date, subject, minutes });
// the last two weeks: Maths just below its share, so today is a Maths day
const before = [ses('2026-12-01', 'Maths', 400), ses('2026-12-02', 'Physics', 300), ses('2026-12-03', 'Chemistry', 300), ses('2026-12-05', 'Physics', 60)];
const subjects = SP => {
  const c = SP.schedCtx(D), t = SP.templateDay({ syl: SP.seedSyllabus(), sched: { wake: { [D]: 895 } } }, D, 1, 988, Object.assign({}, c, { noCExam: true, used: 0 }));
  return { a14: JSON.parse(JSON.stringify(c.actual14)), focus: t.focus, packages: JSON.stringify(t.packages) };
};

test('logging study today does not change the day\'s subject or packages', () => {
  const a = subjects(load(before)), b = subjects(load(before.concat([ses(D, 'Maths', 50), ses(D, 'Maths', 120)])));
  assert.deepStrictEqual(b.a14, a.a14, 'the 14-day counts leave today out');
  assert.strictEqual(b.focus, a.focus);
  assert.deepStrictEqual(b.packages, a.packages);
});

test('the 14 days before today still count', () => {
  const a = subjects(load(before));
  assert.deepStrictEqual(a.a14, { maths: 400, physics: 360, chem: 300 });
});
