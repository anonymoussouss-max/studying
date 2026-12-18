// Lecture-package days (approved 29 Nov 2026). A package is one lecture in a single sitting plus its same-day follow-up; day sizes
// are package sets (6 h: Maths, or Physics + Chemistry; 8 h: Maths + one of them; 10 h: all three). Lectures never split or cross
// a fixed break, a package that doesn't fit moves whole to tomorrow, German and Courses sit outside the study budget, and the
// real day's fixed times hold. Lecture length comes from the chapter's listed runtime. All fixtures are synthetic.
// Run: node --test tests/packages.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(process.env.KG_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const NOW = new Date('2026-11-24T12:00:00').getTime();
class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
const ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => (k === 'kg-lab-v1' ? '{}' : null), setItem() {} } };
ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); const SP = ctx.StudyPlan;
const TUE = '2026-11-24', FRI = '2026-11-27', SUN = '2026-11-29', C0 = { actual14: {}, loggedAny: false, diplomaToday: 0, noCExam: true };
const dow = d => new Date(d + 'T12:00:00').getDay();
const day = (sched, d = TUE, c = {}, syl = SP.seedSyllabus()) => SP.templateDay({ syl, sched }, d, dow(d), -1, Object.assign({}, C0, c));
const study = t => t.rows.filter(r => r.kind === 'study'), pcm = t => study(t).filter(r => ['maths', 'physics', 'chem'].includes(r.subj));
const sum = rs => rs.reduce((n, r) => n + r.e - r.s, 0), lecs = t => pcm(t).filter(r => r.part === 'lec');
const fixed = t => t.rows.filter(r => r.kind === 'life' && !r.brk);
const behindPC = { maths: 900, physics: 10, chem: 10 }; // Maths far ahead of its 45% share: Physics + Chemistry are behind

test('a lecture never crosses a fixed break, and is split only by one (study ends at 9:30 PM)', () => {
  for (const d of [TUE, FRI]) for (const W of [600, 660, 720, 780, 840, 900]) for (const h of [0, 8, 10]) {
    const t = day({ wake: { [d]: W }, hours: h ? { [d]: h } : {} }, d);
    for (const s of ['maths', 'physics', 'chem']) { const p = lecs(t).filter(r => r.subj === s).sort((a, b) => a.s - b.s);
      for (let i = 1; i < p.length; i++) assert.ok(fixed(t).some(f => f.s >= p[i - 1].e && f.e <= p[i].s), `${d} ${W} ${h}h: ${s} lecture parts are split only by a fixed row`); }
    for (const r of lecs(t)) assert.ok(!fixed(t).some(f => f.s < r.e && r.s < f.e), `${d} ${W} ${h}h: ${r.title} crosses a fixed row`);
  }
});

test('the lecture length is the chapter\'s listed runtime per lecture, rounded up to 5 minutes', () => {
  const t = day({ wake: { [TUE]: 720 } }), m = lecs(t).find(r => r.subj === 'maths');
  assert.ok(/Basic Mathematics/.test(m.title));
  assert.strictEqual(lecs(t).filter(r => r.subj === 'maths').reduce((n, r) => n + r.e - r.s, 0), 144, 'Basic Mathematics 21 is 2:23:20 of video: 144 minutes');
  const syl = SP.seedSyllabus(), n = SP.nextLecture(syl, 'physics'), pt = SP.buildTasks({ syl }, TUE).find(x => x.type === 'lecture' && x.subj === 'physics');
  assert.strictEqual(n.chapter, 'Motion in a Straight Line'); assert.strictEqual(pt.rem, 96, 'Motion in a Straight Line 08 is 1:35:16 of video');
});

test('each day size gets its package set', () => {
  assert.deepStrictEqual([...day({ wake: { [TUE]: 720 } }).packages], ['maths', 'physics'], 'unset hours: the 8 h default day (18 Dec 2026)');
  assert.deepStrictEqual([...day({ wake: { [TUE]: 720 }, hours: { [TUE]: 6 } }).packages], ['maths'], '6 h, Maths furthest behind');
  assert.deepStrictEqual([...day({ wake: { [TUE]: 720 }, hours: { [TUE]: 6 } }, TUE, { actual14: behindPC }).packages], ['physics', 'chem'], '6 h, Physics + Chemistry behind');
  assert.deepStrictEqual([...day({ wake: { [TUE]: 720 }, hours: { [TUE]: 8 } }).packages], ['maths', 'physics']);
  assert.deepStrictEqual([...day({ wake: { [TUE]: 720 }, hours: { [TUE]: 8 } }, TUE, { actual14: { maths: 0, physics: 300, chem: 0 } }).packages], ['maths', 'chem'], 'the one further behind');
  assert.deepStrictEqual([...day({ wake: { [TUE]: 600 }, hours: { [TUE]: 10 } }).packages], ['maths', 'physics', 'chem']);
  assert.deepStrictEqual([...SP.DAY_HOURS], [6, 8, 10]);
});

test('Maths follow-up is the same day: re-solving, then TAH/KCLS, then KTK', () => {
  const t = pcm(day({ wake: { [TUE]: 720 } })).map(r => r.title);
  const l = t.findIndex(x => /^Watch Basic Mathematics/.test(x)), r = t.findIndex(x => /^Revise Basic Mathematics/.test(x)), a = t.findIndex(x => /TAH\/KCLS/.test(x)), k = t.findIndex(x => /KTK/.test(x));
  assert.ok(l >= 0 && r > l && a > r && k > a);
});

test('a package that doesn\'t fit moves whole to tomorrow; it is never squeezed or cut short', () => {
  const t = day({ wake: { [TUE]: 900 }, hours: { [TUE]: 8 } }); // 3 PM wake, study ends at 10 PM: not every package fits
  assert.ok(t.moved.length >= 1, 'a package moves');
  for (const p of t.moved) assert.ok(!lecs(t).some(r => r.subj === p.subj), p.subj + ': none of its lecture is planned today');
  const ten = day({ wake: { [TUE]: 720 }, hours: { [TUE]: 10 } });
  for (const p of ten.moved) assert.ok(!lecs(ten).some(r => r.subj === p.subj), p.subj + ' lecture is not partly planned');
  assert.ok(ten.moved.length >= 1, 'a 12 PM wake cannot hold all three packages');
  const late = day({ wake: { [TUE]: 1260 } });
  assert.strictEqual(lecs(late).length, 0); assert.ok(late.moved.length >= 1, 'a very late wake moves the package');
});

test('unfinished follow-up of a subject comes before its new lecture', () => {
  const syl = SP.seedSyllabus(); syl.revs.push({ id: 'rv0', subj: 'maths', title: 'Basic Mathematics · lecture 20', done: false, made: TUE });
  const t = pcm(day({ wake: { [TUE]: 600 }, hours: { [TUE]: 10 } }, TUE, {}, syl)).map(r => r.title);
  const old = t.findIndex(x => /^Revise Basic Mathematics · lecture 20/.test(x)), l = t.findIndex(x => /^Watch Basic Mathematics/.test(x));
  assert.ok(old >= 0, 'the earlier re-solving is planned'); assert.ok(l >= 0, 'the new Maths lecture is planned today'); assert.ok(old < l, 'before the new lecture');
});

test('pauses between subjects are 10-20 minutes, never forced inside a package', () => {
  for (const [W, h, c] of [[720, 8, {}], [600, 10, {}], [720, 0, { actual14: behindPC }]]) {
    const t = day({ wake: { [TUE]: W }, hours: h ? { [TUE]: h } : {} }, TUE, c), rows = t.rows;
    for (const p of rows.filter(r => /^Pause/.test(r.title))) assert.ok(p.e - p.s >= 5 && p.e - p.s <= 20, 'pause ' + (p.e - p.s));
    const k = pcm(t).filter(r => r.role === 'K'); for (let i = 1; i < k.length; i++) if (k[i].subj === k[i - 1].subj && k[i].s > k[i - 1].e) assert.ok(rows.some(r => r.kind === 'life' && !r.brk && r.s >= k[i - 1].e && r.e <= k[i].s) || rows.some(r => r.kind === 'study' && r.s >= k[i - 1].e && r.e <= k[i].s && !['maths', 'physics', 'chem'].includes(r.subj)), 'a gap inside a package is only a fixed break');
  }
});

test('fixed times: tea 45 min, lunch 4 h after waking (noon -> 4:00 PM), evening tea 7:30, IRL 8:30 (Fridays 9:00, none on Sundays), dinner 11:15', () => {
  const t = day({ wake: { [TUE]: 720 } }), at = (x, id) => { const r = x.rows.find(y => y.id === id); return r && [r.s, r.e]; };
  assert.deepStrictEqual(at(t, 'tea'), [720, 765]); assert.deepStrictEqual(at(t, 'lunch'), [960, 990]); assert.deepStrictEqual(at(t, 'snacks'), [1170, 1185]);
  assert.deepStrictEqual(at(t, 'personal'), [1230, 1260]); assert.deepStrictEqual(at(t, 'dinner'), [1395, 1415]);
  assert.deepStrictEqual(at(day({ wake: { [FRI]: 720 } }, FRI), 'personal'), [1260, 1290], 'Friday 9:00-9:30 PM');
  assert.strictEqual(at(day({ wake: { [SUN]: 720 }, plan: { [SUN]: 'normal' } }, SUN), 'personal'), undefined, 'none on Sundays');
  assert.strictEqual(sum(study(day({ wake: { [SUN]: 720 } }, SUN))), 90, 'Sunday stays the 90-minute light day');
});

test('nothing is scheduled after dinner; reading, getting ready and bedtime are untouched', () => {
  for (const W of [600, 720, 900]) for (const h of [0, 8, 10]) {
    const t = day({ wake: { [TUE]: W }, hours: h ? { [TUE]: h } : {} });
    assert.ok(study(t).every(r => r.e <= 1395), W + ' ' + h + 'h: nothing after 11:15 PM');
    const r = t.rows.find(x => x.id === 'free-open'), g = t.rows.find(x => x.id === 'ready'), s = t.rows.find(x => x.kind === 'sleep');
    assert.deepStrictEqual([r.s, r.e, g.s, g.e, s.s], [1415, 1520, 1520, 1530, 1530]);
  }
});

test('Courses (1 h) and German (30 min) sit outside the PCM budget and only use free time; German goes first (18 Dec 2026)', () => {
  const t = day({ wake: { [TUE]: 630 } }), c = study(t).filter(r => r.subj === 'courses'), g = study(t).filter(r => r.subj === 'german');
  assert.strictEqual(sum(c) + (t.noRoom.find(x => x.what === 'Courses') || { min: 0 }).min, 60, 'Courses placed whole or named "no room today"');
  assert.strictEqual(sum(g) + (t.noRoom.find(x => x.what === 'German') || { min: 0 }).min, 30, 'German placed whole or named "no room today"');
  assert.ok(c.some(r => r.s === 1155), 'Courses get the free gap before evening tea');
  assert.ok(g.every(r => r.s >= 1185), 'German sits after the evening tea slot when Courses take that gap first');
  assert.ok(sum(pcm(t)) >= 420, 'the Maths + Physics packages are whole beside them');
  const sat = day({ wake: { [TUE]: 720 }, hours: { [TUE]: 8 } });
  assert.strictEqual(sum(study(sat).filter(r => r.subj === 'german')) + (sat.noRoom.find(x => x.what === 'German') || { min: 0 }).min, 30, 'German is placed whole or named "no room today"');
  for (const x of sat.noRoom) assert.ok(['German', 'Courses'].includes(x.what));
  const w = SP.weekPreview({ syl: SP.seedSyllabus(), sched: {} }, TUE, -1, C0);
  for (const d of w.filter(x => x.dow !== 0)) assert.strictEqual(d.total, d.items.filter(i => !['german', 'courses'].includes(i.subj)).reduce((n, i) => n + i.min, 0), d.d + ': week totals leave out German and Courses');
});

test('a slipped day: a lecture is never cut short by the automatic re-plan', () => {
  const t = SP.templateDay({ syl: SP.seedSyllabus(), sched: { wake: { [TUE]: 720 }, hours: { [TUE]: 8 } } }, TUE, 2, 900, Object.assign({}, C0, { used: 400 }));
  for (const r of lecs(t)) assert.ok(r.e - r.s >= 100, r.title + ' kept whole');
  assert.ok(study(t).every(r => r.e <= 1395), 'nothing after 11:15 PM');
});

test('a day size chosen mid-day lays its packages from that moment, so 10 h never comes out shorter than 6 h (12 Dec 2026)', () => {
  const fut = h => { const t = SP.templateDay({ syl: SP.seedSyllabus(), sched: { wake: { [TUE]: 720 }, hours: { [TUE]: h }, hoursAt: { [TUE]: 880 } } }, TUE, dow(TUE), 882, Object.assign({}, C0));
    assert.ok(pcm(t).filter(r => r.role === 'K').every(r => r.s >= 880), h + 'h: no package lands before the choice'); return lecs(t).filter(r => r.s >= 880).length; };
  assert.ok(fut(10) >= fut(8) && fut(8) >= fut(6) && fut(6) >= 1, 'a bigger day has no fewer lectures from now, and 6 h still gets one');
});
