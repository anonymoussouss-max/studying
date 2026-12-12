'use strict';
// Planner bugs found by sweeping whole days (12 Dec 2026): wake times, day sizes, a size chosen mid-day, re-plans and logged study.
// An 8 h day never plans fewer lectures than a 6 h day; free-time blocks follow the 3-hour rule; follow-up spread across a fixed
// row never leaves a piece under 10 minutes; a re-plan keeps a lecture whole (or moves it whole) and never makes a tiny lecture block.
// Synthetic fixtures only. Run: node --test tests/planner-sweep.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(process.env.KG_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const NOW = new Date('2026-11-24T12:00:00').getTime();
class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
const ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => (k === 'kg-lab-v1' ? '{}' : null), setItem() {} } };
ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); const SP = ctx.StudyPlan;
const TUE = '2026-11-24', C0 = { actual14: {}, loggedAny: true, diplomaToday: 0, noCExam: true };
const day = (sched, now = -1, c = {}, syl = SP.seedSyllabus()) => SP.templateDay({ syl, sched }, TUE, 2, now, Object.assign({}, C0, c));
const study = t => t.rows.filter(r => r.kind === 'study' && r.e > r.s);
const lectures = t => new Set(study(t).filter(r => /^(Watch|Finish) /.test(r.title)).map(r => r.title)).size;
const fixedOnly = (t, a, b) => t.rows.filter(y => y.s >= a && y.e <= b).every(y => y.kind === 'life' && !y.brk);

test('a bigger day size never plans fewer lectures than a smaller one', () => {
  for (const W of [600, 660, 720, 780, 840, 900]) {
    const n = h => { const syl = SP.seedSyllabus(); syl.revs.push({ id: 'rv' + (1.7e12).toString(36), subj: 'maths', title: 'Basic Mathematics · lecture 20', done: false, made: '2026-11-23' });
      return lectures(day({ wake: { [TUE]: W }, hours: { [TUE]: h } }, -1, {}, syl)); };
    const [six, eight, ten] = [6, 8, 10].map(n);
    assert.ok(eight >= six, `wake ${W}: 8 h has ${eight} lectures, 6 h has ${six}`); // 1 PM wake: Maths alone filled 8 h, 6 h fitted Physics + Chemistry
    assert.ok(ten >= eight, `wake ${W}: 10 h has ${ten} lectures, 8 h has ${eight}`);
  }
});

test('after 3 hours logged, free-time blocks also take the newest follow-up first', () => {
  const syl = SP.seedSyllabus();
  syl.revs.push({ id: 'rv' + (1.7e12).toString(36), subj: 'maths', title: 'Basic Mathematics · lecture 19', done: false, made: '2026-11-22' },
    { id: 'rv' + (1.8e12).toString(36), subj: 'maths', title: 'Basic Mathematics · lecture 20', done: false, made: TUE });
  const t = day({ wake: { [TUE]: 720 }, hours: { [TUE]: 6 } }, 900, { used: 200, actual14: { maths: 900, physics: 10, chem: 10 } }, syl); // Physics + Chemistry day: Maths only in free time
  const first = study(t).find(r => r.s >= 900 && /^Revise Basic Mathematics/.test(r.title));
  assert.ok(first && first.role === 'F', 'Maths revision sits in a free-time block');
  assert.match(first.title, /lecture 20/);
});

test('follow-up spread across a fixed row never leaves a piece under 10 minutes', () => {
  for (const W of [600, 630, 660, 690, 720, 780, 840, 900]) for (const h of [0, 6, 8, 10]) for (const a14 of [{}, { maths: 900, physics: 10, chem: 10 }]) for (const at of [null, W + 90, 1020]) {
    const sc = { wake: { [TUE]: W }, hours: h ? { [TUE]: h } : {} }; if (at && h) sc.hoursAt = { [TUE]: at };
    const t = day(sc, at == null ? -1 : at, { actual14: a14 }), runs = [];
    for (const r of study(t).filter(r => r.role === 'K').sort((a, b) => a.s - b.s)) { const p = runs[runs.length - 1];
      if (p && p.subj === r.subj && p.e === r.s && (p.part === 'lec') === (r.part === 'lec')) p.e = r.e; else runs.push({ subj: r.subj, s: r.s, e: r.e, part: r.part }); }
    const fu = runs.filter(r => r.part !== 'lec');
    for (let i = 1; i < fu.length; i++) { const a = fu[i - 1], b = fu[i]; if (a.subj !== b.subj || !fixedOnly(t, a.e, b.s) || a.e === b.s) continue;
      assert.ok(a.e - a.s >= 10 && b.e - b.s >= 10, `wake ${W}, ${h} h, from ${at}: ${a.subj} follow-up ${a.e - a.s} + ${b.e - b.s} min around a fixed row`); }
  }
});

test('a re-plan keeps every lecture still ahead whole or moves it whole, split only by fixed rows', () => {
  const full = t => { const m = /(\d+):(\d\d):(\d\d) video runtime/.exec(t); return Math.ceil((+m[1] * 3600 + +m[2] * 60 + +m[3]) / 60); };
  for (const W of [600, 660, 720, 780, 840]) for (const off of [15, 60, 120, 180, 240]) for (const h of [6, 8, 10]) for (const used of [0, 20, 60]) for (const fresh of [[], ['maths', 'physics', 'chem']]) {
    const at = W + off, base = day({ wake: { [TUE]: W }, hours: { [TUE]: h } }, at, { used });
    const t = day({ wake: { [TUE]: W }, hours: { [TUE]: h }, shift: { [TUE]: { at, used, fresh } } }, at, { used }), tag = `wake ${W}, re-plan ${at}, ${h} h, ${used} min logged`;
    const ahead = new Set(study(base).filter(r => /^Watch .* video runtime/.test(r.title)).filter(r => !base.rows.some(x => x.title === r.title && x.s < at)).map(r => r.title));
    for (const title of ahead) {
      const p = study(t).filter(r => r.title === title && r.s >= at).sort((a, b) => a.s - b.s), got = p.reduce((n, r) => n + r.e - r.s, 0);
      assert.ok(got === 0 || Math.abs(got - full(title)) <= 1, `${tag}: ${title.slice(6, 40)} planned ${got} of ${full(title)} min`); // 9 Dec layout: 75 of 96 min
      for (let i = 1; i < p.length; i++) assert.ok(p[i].s === p[i - 1].e || fixedOnly(t, p[i - 1].e, p[i].s), `${tag}: lecture split by free time`);
    }
  }
});

test('a re-plan never makes a lecture block under 5 minutes from a few minutes of rounding', () => {
  for (const at of [960, 1020, 1100]) for (let used = 100; used < 280; used += 3) {
    const t = day({ wake: { [TUE]: 720 }, hours: { [TUE]: 8 }, shift: { [TUE]: { at, used, fresh: [] } } }, at, { used });
    for (const r of study(t).filter(r => r.s >= at)) assert.ok(r.e - r.s >= 5, `re-plan ${at}, ${used} min logged: ${r.e - r.s} min of ${r.title}`); // 142 min logged left 2 min of lecture 21
  }
});

test('a food break never plans a lecture short: one just before a lecture, before a fixed row, or pushing the next lecture into lunch', () => {
  const full = t => { const m = /(\d+):(\d\d):(\d\d) video runtime/.exec(t); return Math.ceil((+m[1] * 3600 + +m[2] * 60 + +m[3]) / 60); };
  const check = (sc, now, c, tag) => { const t = day(sc, now, c), by = {};
    for (const r of study(t).filter(r => /^Watch .* video runtime/.test(r.title))) by[r.title] = (by[r.title] || 0) + r.e - r.s;
    for (const k in by) assert.ok(Math.abs(by[k] - full(k)) <= 1, `${tag}: ${k.slice(6, 40)} planned ${by[k]} of ${full(k)} min`); };
  // 12 Dec 2026 simulation: 62 of 96 (break ending as a lecture began), 66 of 96 (break moved before evening tea), 84 of 96 (next lecture pushed into lunch)
  check({ wake: { [TUE]: 590 }, food: { [TUE]: [{ at: 765, len: 45 }] } }, -1, { used: 0, actual14: { maths: 900, physics: 10, chem: 10 } }, 'break before a lecture');
  check({ wake: { [TUE]: 600 }, hours: { [TUE]: 10 }, food: { [TUE]: [{ at: 1140, len: 45 }] } }, -1, { used: 0, actual14: { maths: 10, physics: 900, chem: 10 } }, 'break before evening tea');
  check({ wake: { [TUE]: 700 }, hours: { [TUE]: 6 }, food: { [TUE]: [{ at: 830, len: 20 }] } }, -1, { used: 0, actual14: { maths: 900, physics: 10, chem: 10 } }, 'next lecture into lunch');
  for (const W of [570, 630, 690, 750, 810]) for (const h of [0, 6, 8, 10]) for (let at = W + 30; at < 1300; at += 25) for (const len of [15, 30, 45]) {
    const sc = { wake: { [TUE]: W }, food: { [TUE]: [{ at, len }] } }; if (h) sc.hours = { [TUE]: h };
    check(sc, -1, { used: 0 }, `wake ${W}, ${h} h, break ${at}+${len}`);
  }
});
