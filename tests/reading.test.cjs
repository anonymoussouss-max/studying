// Tests for protected reading. Moved after dinner on 29 Nov 2026: 11:50 PM-1:20 AM is personal reading time, on by default.
// Study ends by dinner (11:20 PM); the evening 9:00-10:30 and 10:50-11:20 PM is ordinary budgeted study, the hours you pick
// are the real study budget (up to 8 h, as far as the day has room), dinner and the 1:30 AM bedtime stay, piano and the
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
const DINNER = 1400;

test('reading is on by default and sits after dinner, 11:50 PM-1:20 AM, as protected personal time', () => {
  assert.strictEqual(SP.schedOf({}).reading, true);
  const t = day({ wake: { [D]: 720 } }), r = find(t, 'reading');
  assert.ok(r, 'reading block present');
  assert.deepStrictEqual([r.s, r.e, r.kind], [1430, 1520, 'life']);
  assert.match(r.title, /Reading · protected personal time/);
});

test('every wake time: study ends by dinner, a 6-hour day is whole where it fits, dinner and bedtime stay', () => {
  const WANT = { 600: 360, 720: 360, 780: 360, 840: 360, 900: 310 };
  for (const [W, want] of Object.entries(WANT)) {
    const t = day({ wake: { [D]: +W } });
    assert.strictEqual(sum(study(t)), want, 'wake ' + W);
    assert.ok(study(t).every(r => r.e <= DINNER), 'nothing after 11:20 PM, wake ' + W);
    const dinner = find(t, 'dinner'), ready = find(t, 'ready'), sleep = t.rows.find(r => r.kind === 'sleep');
    assert.deepStrictEqual([dinner.s, dinner.e], [1400, 1430], 'dinner 11:20-11:50 PM');
    assert.deepStrictEqual([ready.s, ready.e], [1520, 1530], 'getting ready 1:20 AM');
    assert.strictEqual(sleep.s, 1530, 'bed at 1:30 AM');
    assert.ok(!t.rows.some(r => r.id === 'piano'), 'no piano');
  }
});

test('the hours you pick are the real budget, as far as the day has room before dinner', () => {
  const h8 = W => day({ wake: { [D]: W }, hours: { [D]: 8 } });
  assert.strictEqual(sum(study(h8(600))), 480, 'a 10 AM wake fits a full 8 hours');
  assert.ok(study(h8(600)).every(r => r.e <= 1310), '...and is done by 9:50 PM');
  const noon = h8(720);
  assert.strictEqual(sum(study(noon)), 430, 'a 12 PM wake: everything that fits before dinner, never more');
  assert.ok(study(noon).every(r => r.e <= DINNER));
  assert.ok(find(noon, 'brk-1350'), '20-minute break 10:30-10:50 PM before the last block');
  assert.strictEqual(sum(study(day({ wake: { [D]: 720 }, hours: { [D]: 7 } }))), 420);
  assert.strictEqual(sum(study(day({ wake: { [D]: 720 }, hours: { [D]: 5 } }))), 300);
  const ext = day({ wake: { [D]: 720 }, extend: { [D]: true }, piano: { [D]: 1450 } });
  assert.strictEqual(sum(study(ext)), 430, 'Extend evening on a day without hours: up to 8 hours');
  assert.ok(!ext.rows.some(r => r.id === 'piano'), 'piano stays off while reading is on');
  assert.ok(study(ext).every(r => r.e <= DINNER));
});

test('reduced, gentle return and Sunday stay before dinner and keep reading', () => {
  const late = 1200;
  for (const plan of ['reduced', 'gentle']) {
    const t = day({ wake: { [D]: 720 }, plan: { [D]: plan } }, late);
    assert.ok(study(t).every(r => r.e <= DINNER), plan);
    assert.ok(find(t, 'reading'), plan + ' keeps reading');
  }
  const g = day({ wake: { [D]: 720 }, gentle: { on: true, max: 120 } });
  assert.ok(sum(study(g)) <= 120 && study(g).every(r => r.e <= DINNER), 'gentle return');
  const s = day({ wake: { [SUN]: 720 } }, -1, SUN);
  assert.ok(study(s).every(r => r.e <= DINNER), 'sunday');
  assert.strictEqual(sum(study(s)), 90, 'Sunday stays 90 minutes');
});

test('an edit cannot move study past dinner into reading', () => {
  const t0 = day({ wake: { [D]: 720 } }), b = study(t0).find(r => r.s === 1260);
  assert.ok(b, 'the 9:00 PM block');
  const t = day({ wake: { [D]: 720 }, edits: { [D]: [{ from: 1260, s: 1440, e: 1470 }] } });
  assert.ok(study(t).every(r => r.e <= DINNER));
});

test('switching reading off restores the old evening', () => {
  const t = day({ reading: false, wake: { [D]: 720 } });
  assert.ok(!find(t, 'reading'));
  assert.strictEqual(sum(study(t)), 360);
});
