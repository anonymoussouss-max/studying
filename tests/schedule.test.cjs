// Tests for the personal day templates (22 Nov 2026): wake-time templates, protected anchors, the 1:30 AM bedtime,
// the priority queue, switching, diploma and exams, German and the forecast. All fixtures are synthetic.
// Run: node --test tests/schedule.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(process.env.KG_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
function plan(isoNow, lab = {}, extra = {}) {
  const NOW = new Date(isoNow).getTime();
  class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
  const store = Object.assign({ 'kg-lab-v1': JSON.stringify(lab) }, extra);
  const ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } } };
  ctx.globalThis = ctx; ctx.__noCExam = true; /* the dated C exam timetable (23–26 Nov) is tested in cexam.test.cjs */ vm.runInNewContext(src, ctx); return ctx.StudyPlan;
}
const MON = '2026-11-23', SUN = '2026-11-29';
const iso = (d, c) => { const h = Math.floor(c / 60) % 24, m = c % 60, day = c >= 1440 ? '2026-11-24' : d; return `${day}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`; };
const CTX = { actual14: {}, loggedAny: false, diplomaToday: 0, noCExam: true }; // the dated C exam plan (23–26 Nov) is tested in cexam.test.cjs
const P0 = plan(iso(MON, 600));
const seeded = (more = {}) => Object.assign({ syl: P0.seedSyllabus() }, more);
const study = rows => rows.filter(r => r.kind === 'study');
const total = rows => study(rows).reduce((n, r) => n + (r.e != null ? r.e - r.s : r.minutes), 0);
const day = (lab, now, ctx = CTX, d = MON, dow = 1) => plan(iso(d, now), lab).templateDay(lab, d, dow, now, ctx);
// whole desk rows (offsets from 10:30 AM) for a wake time, seen at the wake time
const deskRows = (W, more = {}) => { const lab = seeded(Object.assign({ sched: Object.assign({ reading: false, wake: { [MON]: W } }, more) })); return plan(iso(MON, W), lab).fallback(1); };
// lunch is 4 h after waking (clamped 1-5 PM, 18 Dec 2026): the 1 PM and 3 PM wakes lunch later than before and plan 300 / 240 study minutes
const TEMPLATES = { normal: [720, 340], early: [600, 460], late: [780, 300], later: [840, 280], verylate: [900, 240] };

test('1. every template has its checked study total, German included', () => {
  for (const [name, [W, want]] of Object.entries(TEMPLATES)) {
    const rows = deskRows(W);
    assert.strictEqual(total(rows), want, name);
    assert.strictEqual(study(rows).filter(r => r.subj === 'german').reduce((n, r) => n + r.minutes, 0), 30, name + ' German');
  }
  assert.strictEqual(total(deskRows(720, { extend: { [MON]: true } })), 340, 'the optional extension is free time now that study ends at 9:30 PM (18 Dec 2026)');
  assert.strictEqual(total(deskRows(690)), 370, '11:30 wake (lunch 3:30 PM, 18 Dec 2026)');
});

test('2. no overlaps or gaps: the day is one continuous line from waking to sleep', () => {
  for (const W of [600, 690, 720, 780, 840, 900]) for (const ext of [false, true]) {
    const rows = deskRows(W, ext ? { extend: { [MON]: true } } : {});
    assert.strictEqual(rows[0].start, W - 630);
    for (let i = 1; i < rows.length; i++) assert.strictEqual(rows[i].start, rows[i - 1].end, `${W} ${ext} ${rows[i].id}`);
  }
});

test('3. never more than 90 minutes of continuous study', () => {
  for (const W of [600, 690, 720, 780, 840, 900]) for (const ext of [false, true]) {
    let run = 0; for (const r of deskRows(W, ext ? { extend: { [MON]: true } } : {})) { run = r.kind === 'study' ? run + r.minutes : 0; assert.ok(run <= 90, `${W} ${ext} ${r.id} ${run}`); }
  }
});

test('4. more German replaces PCM time; the total and bedtime stay', () => {
  const rows = deskRows(720, { german: 60 });
  assert.strictEqual(total(rows), 340);
  assert.strictEqual(study(rows).filter(r => r.subj === 'german').reduce((n, r) => n + r.minutes, 0), 60);
  assert.strictEqual(rows.find(r => r.id === 'sleep').start, 1530 - 630);
});

test('5. a 2 h 24 Maths lecture spans blocks, and an unfinished one continues from its timestamp', () => {
  const d = day(seeded({ sched: { reading: false, wake: { [MON]: 720 }, focus: { [MON]: 'maths' } } }), 720);
  const lec = study(d.rows).filter(r => r.task?.type === 'lecture' && r.subj === 'maths' && !r.task.cont);
  assert.ok(lec.length >= 2, 'one lecture over several blocks');
  assert.strictEqual(new Set(lec.map(r => r.title)).size, 1);
  assert.strictEqual(lec.reduce((n, r) => n + r.e - r.s, 0), 144, 'Basic Mathematics 21: 2:23:20 of video');
  const syl = P0.seedSyllabus(); syl.pos.maths = { course: 'm11', ci: 0, chapter: 'Basic Mathematics', lec: 21, active: true, at: '1:02:30', spent: 60 };
  const t = P0.buildTasks({ syl }, MON).find(x => x.subj === 'maths' && x.type === 'lecture');
  assert.ok(t.cont && /from 1:02:30/.test(t.title) && t.rem === 81, '2:23:20 minus the 1:02:30 timestamp, logged time not subtracted again: ' + t.rem);
});

test('6. a lecture is revised only after the whole lecture, never before', () => {
  for (const f of ['maths', 'physics', 'chem']) {
    const rows = study(day(seeded({ sched: { reading: false, wake: { [MON]: 720 }, focus: { [MON]: f } } }), 720).rows);
    rows.forEach((r, i) => { if (r.task?.type !== 'revision') return; const watched = rows.slice(0, i).filter(x => x.task?.type === 'lecture' && x.subj === r.subj).reduce((n, x) => n + x.e - x.s, 0);
      assert.ok(watched >= { maths: 144, physics: 96, chem: 96 }[r.subj], `${f}: revision before the lecture ended`); });
  }
});

test('7. homework carries over: what does not fit is deferred, not squeezed in', () => {
  const syl = P0.seedSyllabus(); for (let i = 0; i < 8; i++) syl.hw.push({ id: 'h' + i, subj: 'physics', title: 'Exercise ' + i, mins: 60, essential: true, status: 'open' });
  syl.hw.push({ id: 'x', subj: 'chem', title: 'Extra', mins: 30, essential: false, status: 'open' });
  const d = day({ syl, sched: { reading: false, wake: { [MON]: 840 } } }, 840);
  assert.ok(d.deferred.some(x => x.type === 'homework'));
  assert.ok(!study(d.rows).some(r => /Extra/.test(r.title)), 'additional homework is not scheduled');
  assert.ok(d.rows.every(r => r.kind !== 'study' || r.e <= 1520));
});

test('8. switching mid-day keeps everything before the switch and re-plans only the rest', () => {
  const base = day(seeded({ sched: { reading: false, wake: { [MON]: 720 } } }), 1000);
  const sw = day(seeded({ sched: { reading: false, wake: { [MON]: 720 }, plan: { [MON]: 'reduced' }, switches: { [MON]: [{ at: 1000, from: 'auto', plan: 'reduced' }] } } }), 1000);
  const before = rows => rows.filter(r => r.e <= 1000).map(r => [r.s, r.e, r.kind].join()).join('|');
  assert.strictEqual(before(sw.rows), before(base.rows));
  assert.ok(total(sw.rows.filter(r => r.s >= 1000)) <= 90 && total(sw.rows.filter(r => r.s >= 1000)) < total(base.rows.filter(r => r.s >= 1000)));
  for (let i = 1; i < sw.rows.length; i++) assert.strictEqual(sw.rows[i].s, sw.rows[i - 1].e, 'gap at ' + sw.rows[i].s);
});

test('9. waking late recalculates from the real time; expired blocks are never replayed', () => {
  const d = day(seeded({ sched: { reading: false, wake: { [MON]: 860 } } }), 860);
  assert.ok(study(d.rows).every(r => r.s >= 890), 'study before tea finished');
  const later = day(seeded({ sched: { reading: false, wake: { [MON]: 720 } } }), 1100);
  for (const r of study(later.rows).filter(r => r.e <= 1100)) { assert.strictEqual(r.title, 'Earlier study block'); assert.ok(!r.task); }
});

test('10. meals, the personal commitment, getting ready and sleep survive every template and a food break', () => {
  const at = (rows, id) => rows.find(r => r.id === id);
  for (const W of [600, 720, 780, 840, 900]) for (const ext of [false, true]) {
    const rows = deskRows(W, ext ? { extend: { [MON]: true } } : {}), c = id => at(rows, id) && 630 + at(rows, id).start;
    const L = Math.max(780, Math.min(1020, W + 240)); // lunch 4 h after waking, held between 1 PM and 5 PM (18 Dec 2026)
    assert.deepStrictEqual([c('lunch'), c('snacks'), c('personal'), c('dinner'), c('ready'), c('sleep')], [L, 1170, 1230, 1395, 1520, 1530], `${W} ${ext}`);
  }
  const f = day(seeded({ sched: { reading: false, wake: { [MON]: 720 }, food: { [MON]: [{ at: 1050, len: 20 }] } } }), 720);
  assert.ok(f.rows.some(r => r.id === 'food-0' && r.s === 1050 && r.e === 1070));
  assert.ok(f.cutMinutes === 20 && total(f.rows) === 320);
  assert.ok(f.rows.some(r => r.id === 'lunch' && r.s === 960));
});

test('the desk keeps fixed clock times when Gentle Return shortens a study block', () => {
  for (const [reading, now, max] of [[true, 1160, 32], [false, 1160, 42], [false, 1305, 25]]) {
    const lab = seeded({ sched: { reading, wake: { [MON]: 720 }, gentle: { on: true, max } } });
    const P = plan(iso(MON, now), lab);
    const explicit = P.templateDay(lab, MON, 1, now, CTX).rows;
    const rendered = P.fallback(1);
    for (const id of ['lunch', 'snacks', 'personal', 'dinner', 'ready', 'sleep']) {
      const expected = explicit.find(r => r.id === id);
      const row = rendered.find(r => r.id === id);
      assert.deepStrictEqual([row.start + 630, row.end + 630], [expected.s, expected.e], `${id} with reading=${reading}, now=${now}, max=${max}`);
    }
    for (let i = 1; i < rendered.length; i++) assert.strictEqual(rendered[i].start, rendered[i - 1].end);
  }
});

test('11. Sunday is 90 minutes in total: 60 of the PCM subject furthest below its share, then 30 of German, all optional', () => {
  const P = plan(iso(SUN, 720), seeded());
  assert.strictEqual(P.dayKind(SUN).t, 'normal');
  const d = P.templateDay(seeded(), SUN, 0, 720, CTX);
  assert.strictEqual(d.plan, 'sunday');
  assert.strictEqual(total(d.rows), 90, 'never a catch-up day');
  const s = study(d.rows);
  assert.strictEqual(s.filter(r => r.subj === 'german').reduce((n, r) => n + r.e - r.s, 0), 30);
  assert.strictEqual(s.filter(r => ['maths', 'physics', 'chem'].includes(r.subj)).reduce((n, r) => n + r.e - r.s, 0), 60);
  assert.ok(s.every(r => r.optional), 'lowering or stopping stays available');
  assert.ok(!s.some(r => r.task?.type === 'lecture' && !r.task.cont), 'no new lecture on Sunday');
});

test('12. a difficult day: 15 minutes of Physics is the whole plan; a lighter day stays small', () => {
  const g = day(seeded({ sched: { reading: false, wake: { [MON]: 720 }, plan: { [MON]: 'gentle' } } }), 900);
  assert.strictEqual(study(g.rows).length, 1);
  assert.strictEqual(total(g.rows), 15);
  assert.strictEqual(study(g.rows)[0].task.type, 'gentle');
  const r = day(seeded({ sched: { reading: false, wake: { [MON]: 720 }, plan: { [MON]: 'reduced' } } }), 900);
  assert.ok(total(r.rows) <= 90 && total(r.rows) >= 45);
});

test('13. stopping needs no conversation: after Stop nothing is planned, and nothing is owed', () => {
  const d = day(seeded({ sched: { reading: false, wake: { [MON]: 720 }, plan: { [MON]: 'stop' }, switches: { [MON]: [{ at: 1000, from: 'auto', plan: 'stop' }] } } }), 1000);
  assert.strictEqual(total(d.rows.filter(r => r.s >= 1000)), 0);
  const off = plan(iso(MON, 720), seeded({ dayTypes: { [MON]: { t: 'rest' } } })).fallback(1);
  assert.strictEqual(total(off), 0);
  assert.match(off[0].title, /nothing owed, no catch-up/);
});

test('14. diploma hours replace PCM time inside the same day', () => {
  const d = day(seeded({ sched: { reading: false, wake: { [MON]: 720 } } }), 720, Object.assign({}, CTX, { diplomaToday: 60 }));
  assert.strictEqual(total(d.rows), 340);
  // the within-15-min rule takes a whole block for the last bit of diploma time, so 60 can land as 70 (18 Dec 2026 layout)
  assert.strictEqual(study(d.rows).filter(r => r.subj === 'diploma').reduce((n, r) => n + r.e - r.s, 0), 70);
});

test('15. exam mode: diploma first, no new lectures, exam time reserved with travel, German lighter', () => {
  const ex = [{ id: 'e', name: 'Winter exams', from: '2026-11-20', end: '2026-12-02', days: [{ d: MON, at: 780, len: 180, travel: 45 }] }];
  const d = day(seeded({ sched: { reading: false, wake: { [MON]: 600 }, exams: ex, germanExam: 'light' } }), 600);
  assert.ok(d.examPrep && d.examDays === 1);
  const exam = d.rows.find(r => r.id === "exam-780"); assert.ok(exam && exam.s === 735 && exam.e === 1005);
  const lunch = d.rows.find(r => r.id === "lunch"); assert.ok(lunch && lunch.s === 1005 && lunch.e - lunch.s === 60, "lunch moves whole to after the exam");
  assert.ok(!study(d.rows).some(r => r.task?.type === 'lecture' && !r.task.cont), 'a new lecture during exams');
  assert.ok(!study(d.rows).some(r => r.s < 1005 && r.e > 735), 'study during the exam');
  const g = rows => study(rows).filter(r => r.subj === 'german').reduce((n, r) => n + r.e - r.s, 0);
  assert.ok(g(d.rows) <= 15, 'German lighter or paused on an exam day');
  const prepDay = day(seeded({ sched: { reading: false, wake: { [MON]: 720 }, exams: [{ id: 'e', name: 'W', from: '2026-11-20', end: '2026-12-02', days: [] }], germanExam: 'light' } }), 720);
  assert.strictEqual(g(prepDay.rows), 15);
  assert.ok(study(prepDay.rows).some(r => r.subj === 'diploma') && !study(prepDay.rows).some(r => r.task?.type === 'lecture' && !r.task.cont));
  assert.ok(study(d.rows).some(r => r.subj === 'diploma'));
});

test('16. older-topic practice is charged once, in one ledger', () => {
  const P = plan(iso(MON, 720), { deskSettings: { reviewMinutes: 15 }, reviewLedger: [{ d: MON, src: 'flow', id: 'a', budgetMinutes: 5 }, { d: MON, src: 'flow', id: 'a', budgetMinutes: 5 }] });
  assert.ok(P.mixLeft() >= 5);
});

test('17. planned minutes never count as study; the forecast says when it is provisional', () => {
  const f = P0.forecast(seeded(), {});
  assert.ok(f.provisional && f.weeksLow < f.weeksHigh && f.aimWeeks === 104);
  assert.ok(f.missing.some(m => /Organic/.test(m)) && f.missing.some(m => /Inorganic/.test(m)), 'missing counts are named, not zero');
  const real = P0.forecast(seeded(), { weeks: [900, 1100] });
  assert.ok(!real.provisional && real.actualWeekly === 1000);
  const P = plan(iso(MON, 1300), seeded({ sched: { reading: false, wake: { [MON]: 720 } } }));
  assert.strictEqual(P.schedCtx(MON).loggedAny, false);
  assert.strictEqual(P.loggedToday ? Object.values(P.loggedToday()).reduce((a, b) => a + b, 0) : 0, 0);
});

test('18. the first block of the day starts with an easy entry inside the block', () => {
  const d = day(seeded({ sched: { reading: false, wake: { [MON]: 720 } } }), 720);
  const first = study(d.rows).find(r => r.entry); assert.ok(first && first.s === 750);
  const later = day(seeded({ sched: { reading: false, wake: { [MON]: 720 } } }), 720, Object.assign({}, CTX, { loggedAny: true }));
  assert.ok(!study(later.rows).some(r => r.entry));
});

test('19. saved data is kept: schedule defaults fill in without overwriting', () => {
  const s = P0.schedOf({ sched: { reading: false, german: 45, wake: { '2026-11-01': 700 }, custom: 1 } });
  assert.strictEqual(s.german, 45); assert.strictEqual(s.wake['2026-11-01'], 700); assert.strictEqual(s.custom, 1);
  assert.deepStrictEqual(Object.keys(s.split), ['maths', 'physics', 'chem']);
  const old = plan(iso(MON, 720), { dayTypes: { [MON]: { t: 'college', end: 900 } }, mathsNext: { [MON]: 155 } }).fallback(1);
  assert.ok(old.some(r => r.kind === 'study'), 'saved college days still plan');
});

test('20. bedtime is fixed: nothing after 1:20 AM but getting ready, and sleep from 1:30', () => {
  for (const W of [600, 720, 780, 840, 900]) for (const ext of [false, true]) {
    const rows = deskRows(W, ext ? { extend: { [MON]: true } } : {});
    assert.ok(rows.filter(r => r.kind === 'study' || r.id === 'piano').every(r => r.end <= 1520 - 630), `${W} ${ext}`);
    assert.strictEqual(rows.find(r => r.id === 'sleep').start, 900);
  }
});

test('the night-meds reminder appears on template days at the set time', () => {
  const rows = plan(iso(MON, 720), seeded({ sched: { reading: false, wake: { [MON]: 720 } }, medsAt: 840 })).fallback(1);
  assert.strictEqual(rows.find(r => r.id === 'meds').start, 840);
});

// ---- review fixes (22 Nov 2026) ----
test('German is exactly the chosen minutes in every template, and the total never changes', () => {
  const plans = { normal: 720, early: 600, late: 780, later: 840, verylate: 900 };
  // Sunday is fixed at 60 PCM + 30 German (handoff 25 Nov); a lower German choice is kept, a higher one is not added
  for (const g of [15, 30, 45, 90]) { const s = P0.skeleton(720, 'sunday', { german: g, from: 750 }).filter(x => x.kind === 'study');
    assert.strictEqual(s.filter(x => x.role === 'G').reduce((n, x) => n + x.e - x.s, 0), Math.min(g, 30), 'Sunday German ' + g);
    assert.strictEqual(s.filter(x => x.role === 'SUN').reduce((n, x) => n + x.e - x.s, 0), 60, 'Sunday PCM ' + g); }
  for (const [p, W] of Object.entries(plans)) {
    const base = P0.skeleton(W, p, { german: 30, from: W + 30 }).filter(x => x.kind === 'study').reduce((n, x) => n + x.e - x.s, 0);
    for (const g of [15, 30, 45, 60, 75, 90]) {
      const s = P0.skeleton(W, p, { german: g, from: W + 30 }).filter(x => x.kind === 'study');
      assert.strictEqual(s.filter(x => x.role === 'G').reduce((n, x) => n + x.e - x.s, 0), g, `${p} German ${g}`);
      assert.strictEqual(s.reduce((n, x) => n + x.e - x.s, 0), base, `${p} total with German ${g}`);
    }
  }
  for (const g of [60, 90]) {
    const s = P0.skeleton(720, 'normal', { german: g, extend: true, from: 750 }).filter(x => x.kind === 'study');
    assert.ok(!s.some(x => x.role === 'G' && x.ext), 'German never moves into the optional extension');
    assert.strictEqual(s.reduce((n, x) => n + x.e - x.s, 0), 340);
    assert.ok(s.every(x => x.e <= 1290), 'study ends by 9:30 PM');
  }
  const r = P0.skeleton(720, 'reduced', { german: 60, from: 900 }).filter(x => x.kind === 'study');
  assert.strictEqual(r.filter(x => x.role === 'G').reduce((n, x) => n + x.e - x.s, 0), 60, 'a lighter day keeps the chosen German');
});

test('a subject\'s next lecture waits for its unfinished revision and essential homework', () => {
  const syl = P0.seedSyllabus();
  syl.revs.push({ id: 'r1', subj: 'maths', title: 'Basic Mathematics · lecture 20', done: false });
  syl.hw.push({ id: 'h1', subj: 'maths', title: 'Ex 3', mins: 45, essential: true, status: 'open' });
  const rows = study(day({ syl, sched: { reading: false, wake: { [MON]: 720 }, focus: { [MON]: 'maths' } } }, 720).rows).filter(r => r.subj === 'maths');
  const first = type => rows.findIndex(r => r.task?.type === type && (type !== 'lecture' || !r.task.cont));
  assert.ok(first('revision') >= 0 && first('homework') > first('revision'), 'revision, then homework');
  assert.ok(first('lecture') > first('homework'), 'the next lecture comes after both');
  const syl2 = P0.seedSyllabus(); syl2.pos.maths = { course: 'm11', ci: 0, chapter: 'Basic Mathematics', lec: 21, active: true, spent: 30 };
  syl2.revs.push({ id: 'r2', subj: 'maths', title: 'Basic Mathematics · lecture 20', done: false });
  const r2 = study(day({ syl: syl2, sched: { reading: false, wake: { [MON]: 720 }, focus: { [MON]: 'maths' } } }, 720).rows).filter(r => r.subj === 'maths');
  assert.ok(r2[0].task.type === 'lecture' && r2[0].task.cont, 'an interrupted lecture is finished first');
});

test('progress wording is shared, and zero minutes never "counts" on a study day', () => {
  for (const plan of ['normal', 'stop', 'gentle']) {
    const P = plan === 'normal' ? plan_(720) : plan_(1000, { plan: { [MON]: plan }, switches: plan === 'stop' ? { [MON]: [{ at: 1000, from: 'auto', plan: 'stop' }] } : {} });
    const p0 = P.dayProgress(0), p15 = P.dayProgress(15);
    assert.strictEqual(p0.counts, false, plan); assert.ok(p0.need >= 15, plan); assert.match(p0.text, /min until today counts/);
    if (plan !== 'normal') assert.strictEqual(p15.counts, true, plan + ': 15 real minutes count');
  }
  const off = plan(iso(MON, 720), seeded({ dayTypes: { [MON]: { t: 'rest' } } })).dayProgress(0);
  assert.ok(off.rest && !off.counts);
  function plan_(now, sched = {}) { return plan(iso(MON, now), seeded({ sched: Object.assign({ reading: false, wake: { [MON]: 720 } }, sched), planLog: { [MON]: sched.plan ? 0 : 6 } })); }
});

test('one clock for every view: fixed commitments keep their configured times in every adaptation; nothing overlaps or goes missing', () => {
  const FIX = { personal: [1230, 1260], dinner: [1395, 1415], ready: [1520, 1530] };
  const cases = [
    ['normal day', { sched: { reading: true, wake: { [MON]: 720 } } }, 1100],
    ['Gentle Return (block shortened, 12 min freed)', { sched: { reading: true, wake: { [MON]: 720 }, gentle: { on: true, max: 48 } } }, 1160],
    ['late wake-up', { sched: { reading: true, wake: { [MON]: 900 } } }, 1000],
    ['Re-plan at 8:45 PM', { sched: { reading: true, wake: { [MON]: 720 } }, replanAt: { [MON]: 1245 - 630 } }, 1245],
    ['old save with a stored delay', { sched: { reading: true, wake: { [MON]: 720 } }, replanAt: { [MON]: 500 }, replanPush: { [MON]: 40 } }, 1150],
  ];
  for (const [name, extra, now] of cases) {
    const lab = seeded(extra), P = plan(iso(MON, now), lab), explicit = P.templateDay(lab, MON, 1, now, CTX).rows, rendered = P.fallback(1);
    for (const [id, [s, e]] of Object.entries(FIX)) {
      const r = rendered.filter(x => x.id === id); assert.strictEqual(r.length, 1, `${name}: ${id} is one row`);
      assert.deepStrictEqual([r[0].start + 630, r[0].end + 630], [s, e], `${name}: ${id} at its configured time`);
      const t = explicit.find(x => x.id === id); if (t) assert.deepStrictEqual([t.s, t.e], [s, e], `${name}: the planner agrees for ${id}`);
    }
    for (let i = 1; i < rendered.length; i++) assert.ok(rendered[i].start >= rendered[i - 1].end || rendered[i].kind === 'conflict' || rendered[i - 1].kind === 'conflict', `${name}: no overlap at ${rendered[i].id}`);
    for (let i = 1; i < rendered.length; i++) assert.ok(rendered[i].start <= rendered[i - 1].end, `${name}: no unexplained gap before ${rendered[i].id}`);
  }
  assert.strictEqual(plan(iso(MON, 1150), seeded({ replanPush: { [MON]: 40 } })).oldDelay(), true, 'a stored delay from an old save is reported, not applied');
});
