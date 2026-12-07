// Exact PW lecture runtimes (4 Dec 2026): one lookup for new, unfinished and week-preview lectures, exact runtime ->
// chapter average -> subject estimate, and fixed commitments that never move. Run: node --test tests/pw-runtimes.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(process.env.KG_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
function plan(isoNow, lab) {
  const NOW = new Date(isoNow).getTime();
  class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
  const store = { 'kg-lab-v1': JSON.stringify(lab || {}) }; // a disposable profile: nothing outside this object is read or written
  const ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } } };
  ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); return ctx.StudyPlan;
}
const MON = '2026-12-07', FRI = '2026-12-11', SP = plan(MON + 'T12:00:00');
const CTX = { actual14: {}, loggedAny: true, diplomaToday: 0, noCExam: true };
const dowOf = d => new Date(d + 'T12:00:00').getDay();
const lab = (syl, sched = {}, more = {}) => Object.assign({ syl: syl || SP.seedSyllabus(), sched: Object.assign({ reading: true, wake: { [MON]: 720, [FRI]: 720 } }, sched) }, more);
const day = (L, now, used = 0, d = MON) => plan(d + 'T12:00:00', L).templateDay(L, d, dowOf(d), now, Object.assign({}, CTX, { used }));
const ref = (course, chapter, lec, of) => ({ course, chapter, lec, of });
const est = (r, s) => SP.lecEst(SP.seedSyllabus(), s, r);
const at = (syl, course, ci, done) => { syl.courses[course].done[ci] = done; return syl; };
const lecRows = (t, subj, lec) => t.rows.filter(r => r.kind === 'study' && r.task && r.task.type === 'lecture' && r.subj === subj && (lec == null || (r.task.ref && r.task.ref.lec === lec)));
const FIXED = /^(personal|dinner|lunch|snacks|tea|ready|sleep)$/;
const fixed = rows => rows.filter(r => FIXED.test(r.id)).map(r => `${r.id}@${r.s}-${r.e}`).join(' ');

test('the bundled data: 538 cards from the three verified files, kept apart by track', () => {
  const T = SP.PW11.tracks, n = id => Object.values(T[id].ch).reduce((a, c) => a + c.cards.length, 0);
  assert.strictEqual(SP.PW11.cards, 538, '541 cards less the 3 Physics "Basic Maths" cards, which have no desk chapter');
  assert.deepStrictEqual([n('m11'), n('p11'), n('pc11'), n('oc11'), n('ic11')], [155, 198, 78, 56, 51]);
  for (const id of Object.keys(T)) assert.strictEqual(T[id].id, SP.KHAZANA11.tracks[id].id, id + ' track id');
});

test('Maths: Basic Mathematics 01 and 08 allocate 123 and 114 minutes across enough blocks; Quadratic Equations 09 (extra) matches', () => {
  assert.deepStrictEqual(est(ref('m11', 'Basic Mathematics', 1, 23), 'maths').secs, 7360);
  assert.strictEqual(est(ref('m11', 'Basic Mathematics', 1, 23), 'maths').min, 123, '02:02:40 rounds up to 123');
  assert.strictEqual(est(ref('m11', 'Basic Mathematics', 8, 23), 'maths').min, 114, '01:53:16 rounds up to 114');
  for (const [done, min, wake] of [[0, 123, 720], [7, 114, 720], [0, 123, 660], [7, 114, 660]]) { // a 2 PM wake no longer holds the Maths package by 10 PM
    const L = lab(at(SP.seedSyllabus(), 'm11', 0, done), { focus: { [MON]: 'maths' }, wake: { [MON]: wake } }), t = day(L, wake), r = lecRows(t, 'maths', done + 1);
    assert.strictEqual(r.reduce((a, x) => a + x.e - x.s, 0), min, `lecture ${done + 1}: ${min} minutes in total`);
    assert.ok(r.every(x => x.task.est.src === 'video' && /video runtime/.test(x.title)));
    const fx = t.rows.filter(x => FIXED.test(x.id)); for (const x of r) assert.ok(!fx.some(f => f.s < x.e && x.s < f.e), 'never across a fixed row');
  }
  const q = SP.pwCard(SP.seedSyllabus(), ref('m11', 'Quadratic Equations', 9, 11)).card;
  assert.strictEqual(q[5], 'Quadratic Equations 09'); assert.strictEqual(q[4], 1, 'marked extra, and inside the planned 11');
  assert.strictEqual(est(ref('m11', 'Quadratic Equations', 9, 11), 'maths').src, 'video');
});

test('a lecture longer than any free window is spread over the next windows, around fixed rows; a whole-day miss carries forward', () => {
  // Hydrogen (2:52:23, 173 min) on a 2 PM wake: no free window holds it (lunch, evening tea and 8:30 PM sit in between)
  const syl = SP.seedSyllabus(); syl.order.chem = ['ic11']; syl.courses.ic11.done = [13, 23, 5, 2, 0];
  const L = lab(syl, { focus: { [MON]: 'chem' }, wake: { [MON]: 840 } }), t = day(L, 840), r = lecRows(t, 'chem', 1);
  assert.strictEqual(r.reduce((a, x) => a + x.e - x.s, 0), 173);
  assert.ok(r.length >= 2, 'split: ' + r.map(x => x.s + '-' + x.e).join(' '));
  assert.ok(r.every(x => x.title === r[0].title && /Hydrogen and its Compounds · lecture 1 of 1 · 2:52:23 video runtime/.test(x.title)), 'the same lecture in each block');
  const fx = t.rows.filter(x => FIXED.test(x.id)); for (const x of r) assert.ok(!fx.some(f => f.s < x.e && x.s < f.e), 'never across a fixed row');
  const rv = t.rows.findIndex(x => x.task && x.task.type === 'revision' && x.subj === 'chem');
  assert.ok(rv < 0 || rv > t.rows.indexOf(r[r.length - 1]), 'its re-solving only after the whole lecture');
  // a 10 PM start: the 100 minutes before dinner cannot hold 173, so nothing is squeezed and the lecture is named for the next day
  const late = day(lab(syl, { focus: { [MON]: 'chem' }, wake: { [MON]: 1300 } }), 1300);
  assert.strictEqual(lecRows(late, 'chem', 1).filter(x => x.e > 1300).length, 0);
  assert.ok((late.moved || []).some(m => m.subj === 'chem' && m.lec === 173), 'carried forward: ' + JSON.stringify(late.moved));
});

test('Physics: Units and Dimensions 01 is exact; Motion in a Straight Line 12 and 12 Part 02 stay separate cards, summed as the one lecture you confirmed', () => {
  const u = est(ref('p11', 'Units and Dimensions', 1, 10), 'physics'); assert.strictEqual(u.secs, 6499); assert.strictEqual(u.min, 109);
  const msl = SP.PW11.tracks.p11.ch['Motion in a Straight Line'].cards.filter(c => c[1] === 12);
  assert.strictEqual(JSON.stringify(msl.map(c => [c[2], c[3]]).sort()), '[[0,5792],[2,4948]]', '12 (01:36:32) and 12 Part 02 (01:22:28)');
  assert.notStrictEqual(msl[0][0], msl[1][0], 'different source cards');
  const e = est(ref('p11', 'Motion in a Straight Line', 12, 15), 'physics');
  assert.deepStrictEqual([e.src, e.secs, e.min, e.label], ['video', 10740, 179, 'Motion in a Straight Line 12 + Motion in a Straight Line 12 (Part 02)'], '1:36:32 + 1:22:28, confirmed 4 Dec');
  assert.deepStrictEqual([est(ref('p11', 'Motion in a Straight Line', 13, 15), 'physics').secs, est(ref('p11', 'Motion in a Plane', 7, 13), 'physics').secs], [11987, 8108], 'MSL 13 and MiP 07 parts summed too');
  assert.strictEqual(SP.pwCard(SP.seedSyllabus(), ref('p11', 'Motion in a Straight Line', 12, 15)).parts.length, 2, 'each part card kept');
  assert.strictEqual(est(ref('p11', 'Motion in a Straight Line', 11, 15), 'physics').src, 'video', 'the neighbours still match');
});

test('Chemistry: one real lecture from each branch, and each Thermodynamics draws only from its own track', () => {
  for (const [c, ch, secs, min, label] of [['pc11', 'Basic Concepts', 5282, 89, 'Some Basic Concepts of Chemistry 01'], ['oc11', 'IUPAC Naming / Basic Principles and Techniques', 6722, 113, 'IUPAC Nomenclature 01'], ['ic11', 'Classification of Elements and Periodicity in Properties', 5608, 94, 'Periodic Table 01']]) {
    const e = est(ref(c, ch, 1, 10), 'chem'); assert.deepStrictEqual([e.src, e.secs, e.min, e.label], ['video', secs, min, label], c);
  }
  for (let n = 1; n <= 19; n++) assert.match(est(ref('pc11', 'Thermodynamics', n, 19), 'chem').label, /^Thermodynamics \d+$/, 'Physical Chemistry ' + n);
  for (let n = 1; n <= 6; n++) assert.match(est(ref('p11', 'Thermodynamics and KTG', n, 6), 'physics').label, /^KTG and Thermodynamics \d+$/, 'Physics ' + n);
  assert.strictEqual(est(ref('p11', 'Thermodynamics', 1, 19), 'physics').src, 'subject', 'a chemistry chapter name under Physics finds nothing');
});

test('both fallbacks, labelled: chapter average when the card is unclear, subject estimate when there is no runtime file', () => {
  const c = est(ref('oc11', 'Isomerism', 13, 13), 'chem');
  assert.deepStrictEqual([c.src, c.min], ['chapter', 95], 'PW numbers Isomerism only to 12: 18:36:39 over 12 cards, rounded up to 5 minutes');
  const s = est(ref('m12', 'Class 12 Maths · 135 lectures (chapter split approximate)', 1, 135), 'maths');
  assert.deepStrictEqual([s.src, s.min], ['subject', 150]);
  const syl = SP.seedSyllabus(); syl.order.chem = ['oc11']; syl.courses.oc11.done = [10, 11, 12];
  const t = SP.buildTasks({ syl }, MON).find(x => x.type === 'lecture' && x.subj === 'chem');
  assert.match(t.title, /Isomerism · lecture 13 of 13 · about 95 min, chapter average$/);
});

test('a resumed lecture: timestamp first, else logged time; elapsed time subtracted once, a short remainder kept', () => {
  const syl = SP.seedSyllabus(), task = () => SP.buildTasks({ syl }, MON).find(x => x.subj === 'maths' && x.type === 'lecture');
  syl.pos.maths = { course: 'm11', ci: 0, chapter: 'Basic Mathematics', lec: 21, active: true, spent: 60 };
  assert.strictEqual(task().rem, 84, 'no timestamp: 144 minus 60 logged');
  syl.pos.maths.at = '2:20:30';
  const t = task(); assert.strictEqual(t.rem, 3, '2:23:20 - 2:20:30 = 2 min 50 s, rounded up; the 60 logged minutes are not taken off again');
  assert.match(t.title, /0:02:50 left of 2:23:20 video runtime/);
  const d = day(lab(syl, { focus: { [MON]: 'maths' } }), 720), r = lecRows(d, 'maths', 21);
  assert.ok(r.length >= 1 && r.reduce((a, x) => a + x.e - x.s, 0) >= 3, 'the 3-minute remainder is scheduled, not dropped');
});

test('Day and Week agree: today\'s lectures, and every fixed commitment on all seven days', () => {
  const L = lab(null, { wake: { [MON]: 720 } }), SPd = plan(MON + 'T12:00:00', L), w = SPd.weekPreview(L, MON, 720, CTX);
  const t = SPd.templateDay(L, MON, 1, 720, CTX), sum = {}; for (const r of t.rows) if (r.kind === 'study' && r.task && r.task.type === 'lecture') sum[r.title] = (sum[r.title] || 0) + r.e - r.s;
  const wk = {}; for (const i of w[0].items) if (i.type === 'lecture') wk[i.title] = (wk[i.title] || 0) + i.min;
  assert.deepStrictEqual(wk, sum);
  for (let k = 0; k < 7; k++) {
    const d = w[k]; if (d.off) continue; const one = SPd.templateDay(L, d.d, d.dow, k ? null : 720, CTX).rows;
    assert.strictEqual(fixed(d.fixed), fixed(one), d.d);
  }
});

test('late start and overrun: personal commitment and dinner keep both clock times (Monday and Friday)', () => {
  for (const d of [MON, FRI]) {
    const L = lab(), base = day(L, 720, 0, d), keep = rows => rows.filter(r => /^(personal|dinner)$/.test(r.id)).map(r => `${r.id}@${r.s}-${r.e}`).join(' ');
    assert.match(keep(base.rows), /personal@\d+-\d+ dinner@1400-1430$/);
    const late = day(lab(null, { wake: { [d]: 840 } }), 840, 0, d);
    assert.strictEqual(keep(late.rows), keep(base.rows), d + ' late start');
    const done = base.rows.filter(r => r.kind === 'study').reduce((n, r) => n + Math.max(0, Math.min(r.e, 1200) - r.s), 0), over = day(L, 1200, done + 45, d);
    assert.ok(over.replan && over.replan.over === 45, 'an overrun re-plan happened');
    assert.strictEqual(keep(over.rows), keep(base.rows), d + ' overrun');
    assert.strictEqual(fixed(over.rows), fixed(base.rows));
  }
});
