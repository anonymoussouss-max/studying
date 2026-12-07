'use strict';
// The automatic re-plan never drops a lecture for an overrun smaller than the lecture (7 Dec 2026: 7 min over freed a 2 h 24 min
// Maths lecture and the day shrank to about three hours). Synthetic fixture: woke 2:55 PM, diploma work in the later blocks.
// Run: node --test tests/replan-lecture.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const NOW = new Date('2026-12-07T16:28:00').getTime();
class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
const ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => (k === 'kg-lab-v1' ? '{}' : null), setItem() {} } };
ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); const SP = ctx.StudyPlan;
const D = '2026-12-07', AT = 16 * 60 + 28;
const day = used => SP.templateDay({ syl: SP.seedSyllabus(), sched: { wake: { [D]: 895 }, hours: { [D]: 8 } } }, D, 1, AT, { actual14: {}, loggedAny: true, diplomaToday: 300, noCExam: true, used });
const lec = t => t.rows.find(r => r.kind === 'study' && r.part === 'lec' && r.s >= AT);

test('a few minutes over keeps the lecture after lunch', () => {
  const base = lec(day(0)); assert.ok(base, 'the fixture has a lecture after now');
  for (const used of [55, 70, (base.e - base.s) - 10]) {
    const t = day(used), l = lec(t);
    assert.ok(t.replan && t.replan.over >= 5, `${used} min logged is past the plan`);
    assert.ok(l && l.s === base.s && l.e === base.e, `${used} min: the lecture stays whole at its time`);
    assert.ok(t.replan.trimmed.every(x => x.e <= l.s || x.s >= l.e), `${used} min: only other blocks give way, never the lecture`);
  }
});

test('an overrun as long as the lecture still gives it way whole, never cut short', () => {
  const base = lec(day(0)), t = day(400);
  assert.ok(!lec(t), 'the lecture gave way');
  assert.ok(t.rows.some(r => r.kind === 'rest' && /re-planned/.test(r.title) && r.s === base.s && r.e === base.e), 'freed as one whole block');
  assert.ok(t.replan.over >= base.e - base.s);
});
