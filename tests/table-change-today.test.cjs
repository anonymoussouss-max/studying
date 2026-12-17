// "Change today" on the writing table: today's hours, exam-only days, and the everyday switches. Run: node --test tests/table-change-today.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
function load(dayIso, hour) {
  const NOW = new Date(dayIso + 'T' + String(hour).padStart(2, '0') + ':00:00').getTime();
  class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
  const store = { 'kg-lab-v1': '{}' };
  const ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } } };
  ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); return ctx.StudyPlan;
}
const D = '2026-12-09';
const day = (SP, sched) => { const L = { syl: SP.seedSyllabus(), sched: Object.assign({ wake: { [D]: 630 } }, sched) }; return SP.templateDay(L, D, 3, -1, { actual14: {}, noCExam: true }); };
const study = t => t.rows.filter(r => r.kind === 'study');

test('an exam-only day makes every study block that exam\'s preparation and keeps meals and bedtime', () => {
  const SP = load(D, 9), base = day(SP, {}), ex = day(SP, { exams: [{ id: 'x', name: 'Applied Physics', from: D, end: D, days: [], only: true }] });
  const s = study(ex);
  assert.ok(s.length > 0);
  for (const r of s) assert.match(r.title, /^Applied Physics preparation$|German|Course|Astro/, r.title);
  assert.ok(s.every(r => r.title === 'Applied Physics preparation'), 'no German, Courses or Astrophysics blocks: ' + s.map(r => r.title).join(' | '));
  const life = t => JSON.stringify(t.rows.filter(r => r.kind !== 'study' && /lunch|tea|wind|sleep|dinner|meal/i.test(r.title + ' ' + r.id)).map(r => [r.s, r.e, r.title]));
  assert.strictEqual(life(ex), life(base), 'meals, wind-down and sleep stay where they were');
  assert.ok(Math.max(...ex.rows.filter(r => r.kind === 'study').map(r => r.e)) <= Math.max(...base.rows.filter(r => r.kind === 'study').map(r => r.e)));
});

test('a normal exam period still behaves as before (only lecture and priority blocks become diploma prep)', () => {
  const SP = load(D, 9), t = day(SP, { exams: [{ id: 'x', name: 'Diploma exams', from: D, end: D, days: [] }] });
  assert.ok(study(t).some(r => r.title === 'Diploma exam preparation'));
  assert.ok(study(t).some(r => r.title !== 'Diploma exam preparation'));
});

test("today's hours follow the 6/8/10 choice", () => {
  const SP = load(D, 9), min = h => study(day(SP, h ? { hours: { [D]: h } } : {})).filter(r => !/German|Course|Astro/.test(r.title)).reduce((a, r) => a + r.e - r.s, 0);
  assert.ok(min(6) < min(8) && min(8) <= min(10) && min(10) <= 600, [min(6), min(8), min(10)].join(' ') + ' (study ends at 10 PM, so 10 h may not fit)');
});

test('the writing table panel offers hours, focus, only-subject, study start, exam-only and the everyday switches, and asks before stopping', () => {
  for (const s of ["b('kgdhrs', h", "b('kgdfocus', s", "b('kgdonly', s", "b('kgdonly', 'lectures'", 'data-tqf="kgdstart"', 'data-tqf="kgdexamonly"', "b('kgdexamdel', ex.id", "b('kgdwake', 'now'", "b('kgdfood'", "b('kgdtalk'", "b('kgdplan', 'stop'", "b('kgdoff'", 'CHANGE TODAY · bedtime stays 1:30 AM', "!confirm("])
    assert.ok(html.includes(s), s);
  assert.ok(html.includes("window.__kgTableCtl?.()"), 'rendered inside the day map, which is all the table shows');
  assert.ok(html.includes('.kg-tq{display:none}body.kt-p-table .kg-tq{display:grid'), 'only on the writing table');
});

test('30 Nov evening follows the exam timeline: 5 h 45 of Applied Physics from 4 PM to 11:20, meals and bedtime unchanged', () => {
  const T = '2026-11-30', SP = load(T, 15);
  const run = sched => SP.templateDay({ syl: SP.seedSyllabus(), sched: Object.assign({ wake: { [T]: 630 } }, sched) }, T, 1, 15 * 60 + 55, { actual14: {}, noCExam: true });
  const t = run({}), st = t.rows.filter(r => r.kind === 'study');
  assert.strictEqual(t.special, 'Applied Physics exam evening');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(st.map(r => [r.s, r.e]))), [[960, 990], [1020, 1095], [1105, 1130], [1130, 1170], [1185, 1230], [1260, 1335], [1345, 1400]]);
  assert.strictEqual(st.reduce((a, r) => a + r.e - r.s, 0), 345);
  assert.ok(st.every(r => /^Applied Physics · /.test(r.title) && r.subj === 'diploma'));
  const fixed = t.rows.filter(r => /Lunch|Evening tea|Personal commitment|Dinner|bed|Sleep/.test(r.title)).map(r => [r.s, r.title.split(' · ')[0]]);
  for (const [s, n] of [[990, 'Lunch'], [1170, 'Evening tea'], [1230, 'Personal commitment'], [1400, 'Dinner'], [1530, 'Sleep']]) assert.ok(fixed.some(f => f[0] === s && f[1] === n), n);
  let at = t.rows[0].s; for (const r of t.rows) { assert.strictEqual(r.s, at, 'no gaps or overlaps at ' + r.s); at = r.e; }
  assert.strictEqual(run({ plan: { [T]: 'stop' } }).special, '', 'Stop for today still wins');
  assert.strictEqual(SP.templateDay({ syl: SP.seedSyllabus(), sched: { wake: { '2026-12-01': 630 } } }, '2026-12-01', 2, -1, { actual14: {}, noCExam: true }).special, '', 'only that one day');
});

test('2 Dec evening follows the maths timeline: 3 PM to the break, rest until 9 PM, then statistics; IRL, dinner and bedtime unchanged', () => {
  const T = '2026-12-02', SP = load(T, 14);
  const t = SP.templateDay({ syl: SP.seedSyllabus(), sched: { wake: { [T]: 630 } } }, T, 3, 14 * 60 + 30, { actual14: {}, noCExam: true }), st = t.rows.filter(r => r.kind === 'study');
  assert.strictEqual(t.special, 'Maths exam evening');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(st.map(r => [r.s, r.e]))), [[900, 990], [1020, 1095], [1260, 1335], [1345, 1380]]);
  assert.strictEqual(st.reduce((a, r) => a + r.e - r.s, 0), 275);
  assert.ok(st.every(r => /^Maths · /.test(r.title) && r.subj === 'diploma'));
  const fixed = t.rows.filter(r => /Lunch|Evening tea|Personal commitment|Dinner|bed|Sleep/.test(r.title)).map(r => [r.s, r.title.split(' · ')[0]]);
  for (const [s, n] of [[990, 'Lunch'], [1230, 'Personal commitment'], [1400, 'Dinner'], [1530, 'Sleep']]) assert.ok(fixed.some(f => f[0] === s && f[1] === n), n);
  assert.ok(t.rows.some(r => r.s === 1105 && /^Rest/.test(r.title)), 'rest until 9 PM');
  let at = t.rows[0].s; for (const r of t.rows) { assert.strictEqual(r.s, at, 'no gaps or overlaps at ' + r.s); at = r.e; }
});
