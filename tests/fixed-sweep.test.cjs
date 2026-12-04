// Regression (Dec 2026): after adaptation the desk once showed the personal commitment at 20:18-20:48 and dinner at 23:08-23:38,
// because screens added up block durations instead of using each block's own clock. This sweeps the adaptations the desk supports
// through both the Calendar (templateDay) and Today / Writing Table (fallback) and checks every fixed start and end exactly.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const D = '2026-12-09', DOW = 3, FIX = new Date('2026-12-09T15:00:00');
function load(lab) { const RD = class extends Date { constructor(...a) { if (a.length) super(...a); else super(FIX.getTime()); } static now() { return FIX.getTime(); } };
  const mem = { 'kg-lab-v1': JSON.stringify(lab) }; const ctx = { Date: RD, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } } };
  ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); return ctx.StudyPlan; }
const FIXED = { personal: [1230, 1260], dinner: [1400, 1430], reading: [1430, 1520], ready: [1520, 1530] };
const SCEN = [['original plan', {}]];
for (const w of [660, 733, 780, 845, 900]) SCEN.push(['late start ' + w, { sched: { wake: { [D]: w } } }]);
for (const p of ['early', 'late', 'later', 'verylate', 'gentle', 'reduced', 'stop']) SCEN.push(['plan ' + p, { sched: { plan: { [D]: p } } }]);
for (const at of [1000, 1250]) SCEN.push(['switch to gentle at ' + at, { sched: { switches: { [D]: [{ at, from: 'auto', plan: 'gentle' }] } } }]);
for (const rp of [420, 555, 600]) SCEN.push(['re-plan from ' + rp, { replanAt: { [D]: rp } }]);
SCEN.push(['re-plan twice', { replanAt: { [D]: 600 }, sched: { switches: { [D]: [{ at: 1100, from: 'auto', plan: 'late' }] } } }]);
for (const [name, lab] of SCEN) test('fixed times hold: ' + name, () => {
  for (const nowC of [null, 1000, 1240, 1405]) {
    const P = load(lab), t = P.templateDay(lab, D, DOW, nowC), rows = t.rows || t, f = P.fallback(DOW);
    for (const [id, [s, e]] of Object.entries(FIXED)) {
      const r = rows.find(x => x.id === id); if (r) { assert.strictEqual(r.e, e, `${id} end (calendar, now ${nowC})`); assert.ok(r.s === s || (nowC != null && r.s > s), `${id} start (calendar)`); }
      const g = f.filter(x => x.id === id || x.id === id + '-2'); if (g.length) { assert.strictEqual(g[0].start + 630, s, `${id} start (today)`); assert.strictEqual(g[g.length - 1].end + 630, e, `${id} end (today)`); }
    }
  }
});
