// Tests for the evening (protected reading removed 5 Dec 2026; past reading logs are untouched). Moved after dinner on 29 Nov 2026: 11:35 PM-1:20 AM is personal reading time, on by default.
// Study ends by 9:30 PM, dinner is 11:15-11:35 PM (18 Dec 2026). Since 29 Nov 2026 a day is a set of lecture packages (6 / 8 / 10 h), placed before dinner;
// a package that does not fit moves whole to tomorrow. Dinner and the 1:30 AM bedtime stay; piano and the
// after-dinner study block are off. All fixtures are synthetic. Run: node --test tests/reading.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(process.env.KG_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
function load(at = '2026-11-24T12:00:00') {
  const NOW = new Date(at).getTime();
  class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
  const store = { 'kg-lab-v1': '{}' };
  const ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } } };
  ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); return ctx.StudyPlan;
}
const SP = load(), D = '2026-11-24', SUN = '2026-11-29', C0 = { actual14: {}, loggedAny: false, diplomaToday: 0, noCExam: true };
const day = (sched, now = -1, d = D) => SP.templateDay({ syl: SP.seedSyllabus(), sched }, d, new Date(d + 'T12:00:00').getDay(), now, C0);
const study = t => t.rows.filter(r => r.kind === 'study'), sum = rs => rs.reduce((n, r) => n + r.e - r.s, 0);
const find = (t, id) => t.rows.find(r => r.id === id);
const DINNER = 1395;

test('protected reading is gone from the routine (5 Dec 2026): 11:50 PM-1:20 AM is free time, open for planning', () => {
  const t = day({ wake: { [D]: 720 } }), r = find(t, 'free-open');
  assert.ok(r, 'free slot present');
  assert.deepStrictEqual([r.s, r.e, r.kind], [1415, 1520, 'rest']);
  assert.match(r.title, /Free time/);
  assert.ok(!t.rows.some(x => /Reading/.test(x.title)), 'no reading block');
  assert.deepStrictEqual([find(t, 'dinner').s, find(t, 'ready').s], [1395, 1520], 'dinner and getting ready keep their own times');
});

const pcm = t => study(t).filter(r => ['maths', 'physics', 'chem'].includes(r.subj));
test('every wake time: study ends by dinner, the day\'s package is whole or moves to tomorrow, dinner and bedtime stay', () => {
  for (const W of [600, 720, 780, 840, 900]) {
    const t = day({ wake: { [D]: +W } }), lec = pcm(t).filter(r => r.part === 'lec');
    assert.ok(lec.length + t.moved.length >= 1, 'wake ' + W + ': a lecture is planned or moves whole');
    assert.ok(sum(pcm(t)) <= 480, 'wake ' + W + ': within the 8-hour default package set');
    assert.ok(study(t).every(r => r.e <= DINNER), 'nothing after 11:15 PM, wake ' + W);
    const dinner = find(t, 'dinner'), ready = find(t, 'ready'), sleep = t.rows.find(r => r.kind === 'sleep');
    assert.deepStrictEqual([dinner.s, dinner.e], [1395, 1415], 'dinner 11:15-11:35 PM');
    assert.deepStrictEqual([ready.s, ready.e], [1520, 1530], 'getting ready 1:20 AM');
    assert.strictEqual(sleep.s, 1530, 'bed at 1:30 AM');
    assert.ok(!t.rows.some(r => r.id === 'piano'), 'no piano');
  }
});

test('day sizes are package sets (29 Nov 2026): 8 h is Maths + one of Physics or Chemistry, everything before dinner', () => {
  const noon = day({ wake: { [D]: 720 }, hours: { [D]: 8 } });
  assert.deepStrictEqual([...noon.packages], ['maths', 'physics']);
  assert.deepStrictEqual([...new Set(pcm(noon).filter(r => r.part === 'lec').map(r => r.subj))].sort(), ['maths', 'physics'], 'both lectures fit a 12 PM wake');
  assert.ok(study(noon).every(r => r.e <= DINNER));
  const ext = day({ wake: { [D]: 720 }, extend: { [D]: true }, piano: { [D]: 1450 } });
  assert.ok(!ext.rows.some(r => r.id === 'piano'), 'piano stays off while reading is on');
  assert.ok(study(ext).every(r => r.e <= DINNER));
});

test('reduced, gentle return and Sunday stay before dinner and keep reading', () => {
  const late = 1200;
  for (const plan of ['reduced', 'gentle']) {
    const t = day({ wake: { [D]: 720 }, plan: { [D]: plan } }, late);
    assert.ok(study(t).every(r => r.e <= DINNER), plan);
    assert.ok(find(t, 'free-open'), plan + ' keeps reading');
  }
  const g = day({ wake: { [D]: 720 }, gentle: { on: true, max: 120 } });
  assert.ok(sum(study(g)) <= 120 && study(g).every(r => r.e <= DINNER), 'gentle return');
  const s = day({ wake: { [SUN]: 720 } }, -1, SUN);
  assert.ok(study(s).every(r => r.e <= DINNER), 'sunday');
  assert.strictEqual(sum(study(s)), 90, 'Sunday stays 90 minutes');
});

test('an edit cannot move study past dinner into reading', () => {
  const t0 = day({ wake: { [D]: 720 } }), b = pcm(t0)[pcm(t0).length - 1];
  assert.ok(b, 'the last study block');
  const t = day({ wake: { [D]: 720 }, edits: { [D]: [{ from: b.s, s: 1440, e: 1470 }] } });
  assert.ok(study(t).every(r => r.e <= DINNER));
});

test('switching reading off restores the old evening', () => {
  const t = day({ reading: false, wake: { [D]: 720 } });
  assert.ok(!find(t, 'free-open'));
  assert.strictEqual(sum(study(t)), 340);
});
