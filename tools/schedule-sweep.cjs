'use strict';
// Schedule sweep (14 Dec 2026): drives the real planner from index.html in a sandbox and checks every schedule feature.
//   node tools/schedule-sweep.cjs [runs=50]
// Sweep A: each run lays out every day size, wake time and day type and checks the rules of each one.
// Sweep B: 50 study days in a row with lectures, revisions and missed days, watching subjects that stop appearing.
// Synthetic data only. Prints a coverage count per feature and every rule that broke, with the run and the scenario.
// SWEEP_DEBUG=1 also prints the day's study blocks for the first few problems.
const fs = require('fs'), path = require('path'), vm = require('vm');
const RUNS = +process.argv[2] || 50;

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
if (!src) { console.error('planner script not found'); process.exit(1); }
const ctx = { Date, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: () => null, setItem() {} } };
ctx.globalThis = ctx; ctx.__noCExam = true;
vm.runInNewContext(src, ctx);
const SP = ctx.StudyPlan;

let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = a => a[Math.floor(rnd() * a.length)];
const addD = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const dowOf = d => new Date(d + 'T12:00:00').getDay();
const clone = o => JSON.parse(JSON.stringify(o));
const SUB = ['maths', 'physics', 'chem'];

const count = {}, findings = new Map();
let dbg = 0;
const hit = k => { count[k] = (count[k] || 0) + 1; };
const bad = (run, where, msg) => { const k = msg.replace(/\d+/g, '#'); const f = findings.get(k) || { n: 0, first: `run ${run} · ${where}: ${msg}`, where }; f.n++; findings.set(k, f); };
const mins = r => r.e - r.s;
const runtime = t => { const m = /(\d+):(\d\d):(\d\d) video runtime/.exec(t); return m ? Math.ceil((+m[1] * 3600 + +m[2] * 60 + +m[3]) / 60) : null; };
const dump = (tag, where, day, opt, study) => {
  if (!process.env.SWEEP_DEBUG || dbg++ >= 6) return;
  console.log('DEBUG ' + tag + ' ' + where + ' ' + day + ' hours=' + (opt.hours || 'default'));
  for (const r of study) console.log('  ' + r.s + '-' + r.e + ' ' + r.subj + ' ' + String(r.title).slice(0, 46));
};

function baseSyl(day, ages) {
  const syl = clone(SP.seedSyllabus());
  syl.lastFin = {};
  for (const s of SUB) syl.lastFin[s] = Date.parse(addD(day, -(ages[s] == null ? 20 : ages[s])) + 'T12:00:00');
  return syl;
}

function plan(day, opt) {
  const syl = opt.syl || baseSyl(day, opt.ages || {});
  const sched = Object.assign({ reading: true, wake: { [day]: opt.wake == null ? 720 : opt.wake }, hours: opt.hours ? { [day]: opt.hours } : {}, plan: {}, extend: {}, food: {}, piano: {}, switches: {}, edits: {}, german: 30, courses: 60, diploma: { week: 120, heavy: {} }, exams: [], split: { maths: 45, physics: 30, chem: 25 }, focus: {} }, opt.sched || {});
  const L = { syl, sched, dayTypes: opt.dayTypes || {} };
  const t = SP.templateDay(L, day, dowOf(day), -1, { actual14: opt.actual14 || {}, loggedAny: true, diplomaToday: 0, used: opt.used || 0, pool: opt.pool });
  return { t, L };
}

function check(run, where, day, opt, t) {
  const rows = (t.rows || []).filter(r => r && r.e > r.s).sort((a, b) => a.s - b.s);
  const study = rows.filter(r => r.kind === 'study');
  const pcm = study.filter(r => SUB.includes(r.subj));
  const slow = !!(opt.slow), examPrep = !!opt.examPrep, wake = opt.wake == null ? 720 : opt.wake;
  hit(where);

  for (let i = 1; i < rows.length; i++) if (rows[i].s < rows[i - 1].e) bad(run, where, `rows overlap: ${String(rows[i - 1].title).slice(0, 28)} and ${String(rows[i].title).slice(0, 28)}`);
  for (const r of rows) if (r.kind !== 'sleep' && r.e > 1530) bad(run, where, `row past 1:30 AM: ${String(r.title).slice(0, 40)} ends ${r.e}`);
  for (const r of study) {
    if (mins(r) < 5) bad(run, where, `study block under 5 min: ${mins(r)}`);
    if (r.e > 1410) bad(run, where, `study after 11:30 PM: ${String(r.title).slice(0, 36)} ends ${r.e}`);
    if (r.s < wake) bad(run, where, `study before wake: ${String(r.title).slice(0, 30)} at ${r.s}`);
  }
  if (opt.hours) {
    const got = pcm.reduce((n, r) => n + mins(r), 0);
    if (got > opt.hours * 60 + 31) bad(run, where, `PCM ${got} min over the ${opt.hours} h day (+30)`);
  }
  // a lecture is whole, or in pieces of 15+ minutes that add up to its runtime
  const byLec = {};
  for (const r of study) if (/^Watch .* video runtime/.test(String(r.title))) (byLec[r.title] = byLec[r.title] || []).push(r);
  for (const k in byLec) {
    const ps = byLec[k].slice().sort((a, b) => a.s - b.s), full = runtime(k);
    const sum = ps.reduce((n, r) => n + mins(r), 0);
    // (14 Dec 2026) a lecture the day cannot hold whole is correct when the rest is named under "Deferred to the next study day"
    const named = full != null && (t.deferred || []).some(x => x.type === 'lecture' && String(x.title) === String(k) && Math.abs((+x.min || 0) - (full - sum)) <= 2);
    if (named) hit('partial lecture named as deferred');
    if (!named && opt.plan !== 'reduced' && full != null && Math.abs(sum - full) > 1) { bad(run, where, `lecture cut short and not named: ${sum} of ${full} min (${String(k).slice(0, 34)})`); dump('cut', where, day, opt, study); }
    if (!named && Math.abs(sum - full) > 1) for (const p of ps) if (mins(p) < 15) { bad(run, where, `lecture piece under 15 min and not named: ${mins(p)}`); dump('piece', where, day, opt, study); }
    for (let i = 1; i < ps.length; i++) {
      const between = rows.filter(y => y.s >= ps[i - 1].e && y.e <= ps[i].s && y.kind !== 'sleep');
      if (between.some(y => y.kind === 'rest' || y.kind === 'study')) { bad(run, where, 'lecture split by free time or other study'); dump('split', where, day, opt, study); }
    }
  }
  // fixed rows of a normal weekday
  if (!slow && !examPrep && dowOf(day) !== 0 && dowOf(day) !== 5 && wake <= 840) {
    const fixed = (id, s, e) => { const r = rows.find(x => x.id === id); if (!r || r.s !== s || r.e !== e) bad(run, where, `${id} moved: ${r ? r.s + '-' + r.e : 'missing'}`); };
    fixed('personal', 1230, 1260); fixed('dinner', 1395, 1415); fixed('ready', 1520, 1530);
  }
  // gentle, stop and Sunday never start a new lecture (a reduced day cuts the day's one lecture by design)
  if (slow && opt.plan !== 'reduced') for (const r of study) if (r.task && r.task.type === 'lecture' && !r.task.cont) bad(run, where, `a new lecture on a ${opt.plan} day: ${String(r.title).slice(0, 34)}`);
  // exam preparation pauses new PCM lectures
  if (examPrep) for (const r of study) if (r.task && r.task.type === 'lecture' && !r.task.cont && SUB.includes(r.subj)) bad(run, where, `a new PCM lecture during exam preparation: ${r.subj}`);
  // a package's lecture is either on the plan or reported as moving whole
  const moved = t.moved || [];
  if (!slow && !examPrep && (opt.hours || 0) >= 6) {
    for (const s of (t.packages || [])) {
      const has = study.some(r => r.subj === s);
      const deferredSubj = (t.deferred || []).some(x => x.subj === s);
      if (!has && !moved.some(m => m.subj === s) && !deferredSubj) { bad(run, where, `package ${s} has no block and is not reported as moved`); dump('drop', where, day, opt, study); }
    }
    // maths fairness: 2+ days without a maths lecture gives maths its day and its lecture
    if (opt.ages && opt.ages.maths >= 2 && (t.packages || []).includes('maths')) {
      const lec = study.some(r => r.subj === 'maths' && r.task && r.task.type === 'lecture');
      if (!lec && !moved.some(m => m.subj === 'maths')) bad(run, where, 'maths is 2+ days behind but gets no lecture and no move note');
    }
  }
  for (const r of rows) if (/^Food break/.test(String(r.title)) && study.some(x => x.s < r.e && x.e > r.s)) bad(run, where, 'study inside a food break');
  for (const r of rows) if (r.kind === 'life' && /· out \(busy day\)/.test(String(r.title)) && study.some(x => x.s < r.e && x.e > r.s)) bad(run, where, 'study inside time out');
}

// ---------------- sweep A ----------------
const WAKES = [600, 630, 660, 690, 720, 750, 780, 840, 895, 960];
const HOURS = [0, 4, 6, 8, 10];
const START = '2026-12-14';
let plans = 0;
for (let run = 1; run <= RUNS; run++) {
  const day = addD(START, (run - 1) % 28);
  const ages = { maths: pick([0, 1, 2, 3, 5]), physics: pick([0, 1, 2, 3]), chem: pick([0, 1, 2, 3]) };
  for (const wake of WAKES) for (const h of HOURS) {
    const opt = { wake, hours: h, ages };
    check(run, `wake ${wake} ${h || 'default'} h`, day, opt, plan(day, opt).t); plans++;
  }
  const specials = [
    ['sunday', { plan: { [day]: 'sunday' } }, true, true],
    ['gentle', { plan: { [day]: 'gentle' } }, true, true],
    ['reduced', { plan: { [day]: 'reduced' } }, true, true],
    ['stop', { plan: { [day]: 'stop' } }, true, true],
    ['early', { plan: { [day]: 'early' } }, false, true],
    ['late', { plan: { [day]: 'late' } }, false, true],
    ['verylate', { plan: { [day]: 'verylate' } }, false, true],
    ['extended evening', { extend: { [day]: true } }, false, true],
    ['reading off', { reading: false }, false, false],
    ['german 60', { german: 60 }, false, true],
    ['German exam pause', { germanExam: 'pause' }, false, true],
    ['light German', { germanExam: 'light' }, false, true],
    ['food at 9 PM', { food: { [day]: [{ at: 1260, len: 20 }] } }, false, true],
    ['piano at 9 PM', { piano: { [day]: 1260 } }, false, true],
    ['time out 3-7 PM', { away: { [day]: [{ at: 900, len: 240, what: 'out' }] } }, false, true],
    ['block moved', { edits: { [day]: [{ from: 1020, s: 1020, e: 1080 }] } }, false, true],
    ['focus maths', { focus: { [day]: 'maths' } }, false, true],
    ['focus chem', { focus: { [day]: 'chem' } }, false, true]
  ];
  for (const [name, sch, slow, reading] of specials) {
    const opt = { wake: pick([660, 720, 780]), hours: pick([0, 6, 8, 10]), ages, sched: sch, plan: name, slow, reading };
    check(run, name, day, opt, plan(day, opt).t); plans++;
  }
  const ex = { exams: [{ id: 'ex1', name: 'Physics unit test', from: addD(day, -3), end: addD(day, 3), days: [] }], germanExam: 'light' };
  { const opt = { wake: 720, hours: 8, ages, sched: ex, examPrep: true }; check(run, 'exam period preparation', day, opt, plan(day, opt).t); plans++; }
  { const opt = { wake: 720, hours: 8, ages, sched: Object.assign({}, ex, { exams: [{ id: 'ex2', name: 'Physics unit test', from: addD(day, -3), end: addD(day, 3), days: [{ d: day, at: 840, len: 180, travel: 45 }] }] }) }; check(run, 'exam today', day, opt, plan(day, opt).t); plans++; }
}

// ---------------- sweep B ----------------
let syl = baseSyl(START, { maths: 3, physics: 1, chem: 0 });
let mathsGap = 3;
for (let k = 0; k < RUNS; k++) {
  const day = addD(START, k), wake = pick([660, 690, 720, 780, 840]), hours = pick([0, 6, 8, 10]);
  const opted = { wake, hours, ages: { maths: mathsGap, physics: 0, chem: 0 }, syl: clone(syl) };
  const t = plan(day, opted).t; check(2000 + k, `day ${k + 1} ${hours || 'default'} h`, day, opted, t); plans++;

  const nl = SP.nextLecture(syl, 'maths');
  if (mathsGap >= 2 && nl && !nl.missing) {
    const study = (t.rows || []).filter(r => r.kind === 'study');
    const lec = study.some(r => r.subj === 'maths' && r.task && r.task.type === 'lecture');
    if (!lec) { bad(2000 + k, `day ${k + 1}`, `maths gap ${mathsGap} days and no maths lecture on the plan`); dump('maths-gap', `day ${k + 1}`, day, opted, study); } hit('maths gap day');
  }
  for (const r of (t.rows || [])) {
    if (r.kind !== 'study' || !r.task || r.task.type !== 'lecture' || !r.task.ref) continue;
    const s = r.subj, n = SP.nextLecture(syl, s);
    if (!n || n.missing || r.task.ref.lec !== n.lec || r.task.ref.chapter !== n.chapter) continue;
    const c = syl.courses[n.course];
    if (!c) continue;
    c.done = c.done || []; c.done[n.ci] = Math.min(c.chapters[n.ci][1] || 999, (c.done[n.ci] || 0) + 1);
    syl.lastFin = syl.lastFin || {}; syl.lastFin[s] = Date.parse(day + 'T12:00:00');
    syl.revs = syl.revs || []; syl.revs.push({ id: 'rv' + day + s, subj: s, title: n.chapter + ' · lecture ' + n.lec, done: false, made: day, stage: 'reattempt' });
  }
  for (const rv of syl.revs || []) if (!rv.done && rnd() < 0.45) { rv.done = true; rv.doneD = day; }
  const lm = (syl.lastFin || {}).maths;
  mathsGap = lm ? Math.round((Date.parse(day + 'T12:00:00') - lm) / 864e5) : mathsGap + 1;
}

// ---------------- report ----------------
const cov = Object.entries(count).sort((a, b) => b[1] - a[1]);
console.log(`runs: ${RUNS} · plans checked: ${plans} · scenarios: ${cov.length} · findings: ${findings.size}`);
console.log('\ncoverage (scenario → checks):');
for (const [k, n] of cov) console.log(`  ${k}: ${n}`);
if (!findings.size) console.log('\nNo rule broke.');
else {
  console.log('\nfindings:');
  let i = 0;
  for (const [, f] of findings) { i++; console.log(`\n${i}. (${f.n}×) ${f.where}\n   first: ${f.first}`); }
}
