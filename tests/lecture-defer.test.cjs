const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// The planner runs from index.html in a sandbox, so these tests drive the real code, not a copy.
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const ctx = { Date, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: () => null, setItem() {} } };
ctx.globalThis = ctx; ctx.__noCExam = true;
vm.runInNewContext(src, ctx);
const SP = ctx.StudyPlan;
const clone = o => JSON.parse(JSON.stringify(o));
const addD = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const dowOf = d => new Date(d + 'T12:00:00').getDay();
const DAY = '2026-12-14';
const full = t => { const m = /(\d+):(\d\d):(\d\d) video runtime/.exec(String(t)); return m ? Math.ceil((+m[1] * 3600 + +m[2] * 60 + +m[3]) / 60) : null; };

function plan(extra, hours = 8, wake = 720) {
  const syl = clone(SP.seedSyllabus()); syl.lastFin = {};
  for (const s of ['maths', 'physics', 'chem']) syl.lastFin[s] = Date.parse(addD(DAY, -2) + 'T12:00:00');
  const sched = Object.assign({ reading: true, wake: { [DAY]: wake }, hours: { [DAY]: hours }, plan: {}, extend: {}, food: {}, piano: {}, switches: {}, edits: {}, german: 30, courses: 60, diploma: { week: 120, heavy: {} }, exams: [], split: { maths: 45, physics: 30, chem: 25 }, focus: {} }, extra);
  return SP.templateDay({ syl, sched, dayTypes: {} }, DAY, dowOf(DAY), -1, { actual14: {}, loggedAny: true, diplomaToday: 0 });
}

const cases = [
  ['reading off', { reading: false }],
  ['time out 3-7 PM', { away: { [DAY]: [{ at: 900, len: 240, what: 'out' }] } }],
  ['block moved', { edits: { [DAY]: [{ from: 1020, s: 1020, e: 1080 }] } }]
];

for (const [name, extra] of cases) {
  test(`a lecture is planned whole, or its rest is named as deferred: ${name}`, () => {
    const t = plan(extra), missed = [];
    const by = {};
    for (const r of t.rows || []) if (r.kind === 'study' && /^Watch .* video runtime/.test(String(r.title))) by[r.title] = (by[r.title] || 0) + (r.e - r.s);
    for (const k in by) {
      const f = full(k);
      if (f == null || Math.abs(by[k] - f) <= 1) continue; // whole
      const d = (t.deferred || []).find(x => x.type === 'lecture' && String(x.title) === String(k));
      if (!d || Math.abs((+d.min || 0) - (f - by[k])) > 2) missed.push(`${k.slice(0, 40)}: ${by[k]} of ${f} min, rest not named`);
    }
    assert.deepStrictEqual(missed, [], name);
  });
}

test('the planner note stays a text string and can never show a function source', () => {
  // plannerTell sets it, the plan card reads it. A function here printed its own source on the page (14 Dec 2026).
  assert.match(html, /window\.__kgPlannerNote = m \|\| ''/);
  assert.match(html, /window\.__kgPlannerNote = ''/);
  assert.doesNotMatch(html, /window\.__kgPlannerNote\s*=\s*(?:function|\()/, 'the planner note is only ever a string');
  assert.match(html, /data-kg="planner-note">🧭 \$\{esc\(window\.__kgPlannerNote\)\}/, 'the note is escaped text in the card');
  // the planner's account for Iroha lives under its own name
  assert.match(html, /window\.__kgPlannerFacts = \(\) => \{/);
  assert.doesNotMatch(html, /window\.__kgPlannerNote\?\.\(\)/, 'nothing calls the note string as a function');
});
