// Busy day ahead (idea #17): hours you are out cut study like an exam reservation; meals move whole; fixed rows keep their times.
// Run: node --test tests/busy-day.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const ctx = { Date, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: () => null, setItem() {} } }; ctx.globalThis = ctx; ctx.__noCExam = true;
vm.runInNewContext(scripts.find(s => s.includes('root.StudyPlan=api')), ctx);
const P = ctx.StudyPlan, D = '2026-12-01', DOW = 2;
const day = away => { const t = P.templateDay({ sched: away ? { away: { [D]: away } } : {} }, D, DOW); return t.rows || t; };
const len = r => r.e - r.s, study = rows => rows.filter(r => r.kind === 'study');

test('a busy afternoon: no study inside it, the out row is shown, meals keep their length, bedtime and the commitment stay', () => {
  const base = day(null), r = day([{ at: 780, len: 240, what: "cousin's wedding" }]);
  const out = r.find(x => x.id === 'away-0'); assert.ok(out && out.s === 780 && out.e === 1020 && /cousin's wedding · out \(busy day\)/.test(out.title), JSON.stringify(out));
  for (const x of study(r)) assert.ok(x.e <= 780 || x.s >= 1020, 'study overlaps the time out: ' + JSON.stringify(x));
  assert.ok(study(r).reduce((n, x) => n + len(x), 0) < study(base).reduce((n, x) => n + len(x), 0), 'less study that day');
  for (const id of ['lunch', 'dinner']) { const a = base.find(x => x.id === id), b = r.find(x => x.id === id); if (a && b) assert.strictEqual(len(b), len(a), id + ' is never shortened'); }
  for (const id of ['personal', 'ready']) { const a = base.find(x => x.id === id), b = r.find(x => x.id === id); assert.deepStrictEqual([b.s, b.e], [a.s, a.e], id + ' keeps its time'); }
});
test('bad entries are ignored: before 5 AM, under 15 minutes', () => {
  const r = day([{ at: 200, len: 120 }, { at: 900, len: 10 }]); assert.ok(!r.some(x => /^away-/.test(x.id || '')));
});
