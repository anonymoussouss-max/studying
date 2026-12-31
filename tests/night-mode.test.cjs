'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const INDEX = process.env.KG_INDEX || path.join(__dirname, '..', 'index.html');

function loadSP() {
  const html = fs.readFileSync(INDEX, 'utf8');
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  const src = scripts.find(s => s.includes('function templateDay('));
  assert.ok(src, 'StudyPlan script found in index.html');
  const store = {};
  const ctx = {
    globalThis: {},
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; },
    },
    Date, Math, JSON, Object, Array, Number, String, Boolean, Set, Map, RegExp, Error, Infinity, NaN, isFinite, parseFloat, parseInt, console,
  };
  ctx.globalThis = ctx;
  ctx.window = ctx;
  vm.runInNewContext(src, ctx);
  assert.ok(ctx.StudyPlan && ctx.StudyPlan.templateDay, 'StudyPlan attached');
  return { SP: ctx.StudyPlan, store };
}

function makeLab(SP, extra = {}) {
  const L = {
    syl: SP.seedSyllabus(),
    sched: { reading: true, nightMode: true, german: 30, courses: 60 },
  };
  return Object.assign(L, extra);
}

test('daytime mode (default) is unchanged: wake 10:30 AM, meals present, study ends <= 9:30 PM', () => {
  const { SP } = loadSP();
  const L = makeLab(SP, { sched: { reading: true, nightMode: false, german: 30, courses: 60 } });
  const day = '2026-12-21'; // Monday
  const t = SP.templateDay(L, day, 1, 630, { actual14: {}, loggedAny: false });
  assert.equal(t.nightMode, false);
  assert.equal(t.wake, 630);
  const study = t.rows.filter(r => r.kind === 'study');
  assert.ok(study.length > 0);
  assert.ok(study.every(r => r.s >= 630 && r.e <= 1290), 'daytime study stays in 10:30 AM–9:30 PM');
  assert.ok(t.rows.some(r => r.id === 'lunch'), 'daytime lunch present');
  assert.ok(t.rows.some(r => r.id === 'dinner'), 'daytime dinner present');
});

test('nighttime mode removes all daytime study and schedules 1:00 AM–11:00 AM (~9 h study + micro breaks)', () => {
  const { SP } = loadSP();
  const L = makeLab(SP);
  const day = '2026-12-21'; // Monday
  const t = SP.templateDay(L, day, 1, 60, { actual14: {}, loggedAny: false });
  assert.equal(t.nightMode, true);
  assert.equal(t.wake, 60, 'starts at 1:00 AM (60)');

  const study = t.rows.filter(r => r.kind === 'study');
  const breaks = t.rows.filter(r => r.kind === 'life' && /^brk-/.test(r.id || ''));
  assert.ok(study.length > 0, 'has study blocks');
  assert.ok(breaks.length >= 2, 'has micro breaks');

  // Zero daytime study: every study block strictly within 1:00 AM (60) to 11:00 AM (660)
  for (const r of study) {
    assert.ok(r.s >= 60, `study starts at or after 1:00 AM, got ${SP.clk(r.s)}`);
    assert.ok(r.e <= 660, `study ends at or before 11:00 AM, got ${SP.clk(r.e)}`);
  }

  // No daytime meals or personal commitment
  assert.ok(!t.rows.some(r => /^(lunch|snacks|personal|dinner|tea)$/.test(r.id || '')), 'no daytime anchors');

  // Total study ~9 hours (480..540 min) and micro breaks ~30..70 min inside the 600-min 1–11 AM span
  const studyMin = study.reduce((n, r) => n + (r.e - r.s), 0);
  const brkMin = breaks.reduce((n, r) => n + (r.e - r.s), 0);
  assert.ok(studyMin >= 480 && studyMin <= 545, `expected ~9 h study (480-545 min), got ${studyMin}`);
  assert.ok(brkMin >= 30 && brkMin <= 90, `expected micro breaks (30-90 min), got ${brkMin}`);

  // Sleep is protected 11:30 AM – 7:30 PM, followed by evening free time 7:30 PM – 1:00 AM
  const sleep = t.rows.find(r => r.kind === 'sleep');
  assert.ok(sleep && sleep.s === 690 && sleep.e === 1170, 'sleep 11:30 AM – 7:30 PM');
  const eve = t.rows.find(r => r.id === 'free-eve');
  assert.ok(eve && eve.s === 1170 && eve.e === 1500, 'evening free time 7:30 PM – 1:00 AM');
});

test('nighttime mode works with ALLEN 3-subject packages and keeps lectures whole', () => {
  const { SP } = loadSP();
  const allen = {
    v: 1,
    courses: {
      am: { subj: 'maths', cls: 11, name: 'ALLEN Maths', chapters: [['Quadratics', 10]], done: [0] },
      ap: { subj: 'physics', cls: 11, name: 'ALLEN Physics', chapters: [['Kinematics', 10]], done: [0] },
      ac: { subj: 'chem', cls: 11, name: 'ALLEN Chem', chapters: [['Mole Concept', 10]], done: [0] },
    },
    order: { maths: ['am'], physics: ['ap'], chem: ['ac'] },
    pos: {}, revs: [], hw: [], watch: { maths: [90, 90, 90], physics: [90, 90, 90], chem: [90, 90, 90] },
  };
  const L = makeLab(SP, { lecSource: 'ALLEN', allen });
  const day = '2026-12-21';
  const t = SP.templateDay(L, day, 1, 60, { actual14: {}, loggedAny: false });
  const study = t.rows.filter(r => r.kind === 'study');
  const lecs = study.filter(r => r.task && r.task.type === 'lecture');
  assert.ok(lecs.length >= 2, `ALLEN nighttime should schedule multiple lectures, got ${lecs.length}`);
  assert.ok(study.every(r => r.s >= 60 && r.e <= 660), 'all ALLEN study inside 1:00–11:00 AM');
  // Each lecture is one unbroken block (no fixed rows inside 1–11 AM)
  const lecSubjects = lecs.map(r => r.subj);
  assert.equal(new Set(lecSubjects).size, lecSubjects.length, 'each lecture is a single unbroken block');
});

test('all plain inline scripts in index.html parse without syntax errors', () => {
  const html = fs.readFileSync(INDEX, 'utf8');
  const re = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
  let m, count = 0;
  while ((m = re.exec(html))) {
    if (/\bsrc=/.test(m[1]) || /\btype=/.test(m[1])) continue;
    count++;
    new Function(m[2]);
  }
  assert.ok(count >= 5, `expected multiple plain inline scripts, parsed ${count}`);
});

test('nighttime mode respects Sunday, Gentle Return, Stop, onlySubj, and shiftDay (11:00 AM hard stop)', () => {
  const { SP } = loadSP();
  const L = makeLab(SP);

  // Sunday: 60 min PCM + 30 min German starting at 1:00 AM, ends well before 11:00 AM
  const sun = SP.templateDay(L, '2026-12-27', 0, 60, { actual14: {}, loggedAny: false });
  const sunSt = sun.rows.filter(r => r.kind === 'study');
  assert.equal(sunSt.reduce((n, r) => n + (r.e - r.s), 0), 90);
  assert.ok(sunSt.every(r => r.s >= 60 && r.e <= 660));

  // Stop for today: zero study
  const Lstop = makeLab(SP, { sched: { reading: true, nightMode: true, plan: { '2026-12-21': 'stop' } } });
  const stp = SP.templateDay(Lstop, '2026-12-21', 1, 60, { actual14: {}, loggedAny: false });
  assert.equal(stp.rows.filter(r => r.kind === 'study').length, 0);

  // Re-plan from now at 3:00 AM (180) with 60 min logged: hard limit is 11:00 AM (660)
  const Lsh = makeLab(SP, { sched: { reading: true, nightMode: true, shift: { '2026-12-21': { at: 180, used: 60 } } } });
  const sh = SP.templateDay(Lsh, '2026-12-21', 1, 180, { actual14: {}, loggedAny: true, used: 60 });
  assert.ok(sh.shift && sh.shift.limit === 660, `shift limit should be 660 (11:00 AM), got ${sh.shift && sh.shift.limit}`);
  assert.ok(sh.rows.filter(r => r.kind === 'study').every(r => r.s >= 60 && r.e <= 660), 'shifted study never crosses 11:00 AM');

  // onlySubj: only Maths
  const Lo = makeLab(SP, { sched: { reading: true, nightMode: true, onlySubj: { '2026-12-21': 'maths' } } });
  const only = SP.templateDay(Lo, '2026-12-21', 1, 60, { actual14: {}, loggedAny: false });
  const pcm = only.rows.filter(r => r.kind === 'study' && ['maths', 'physics', 'chem'].includes(r.subj));
  assert.ok(pcm.length > 0 && pcm.every(r => r.subj === 'maths'), 'onlySubj maths respected in nighttime mode');
});

test('forecast and pcmCapacity reflect nighttime 9 h capacity and weekPreview stays within 1–11 AM', () => {
  const { SP } = loadSP();
  const Lday = makeLab(SP, { sched: { reading: true, nightMode: false, german: 30, courses: 60 } });
  const Lnight = makeLab(SP, { sched: { reading: true, nightMode: true, german: 30, courses: 60 } });

  const capDay = SP.pcmCapacity(Lday, '2026-12-21');
  const capNight = SP.pcmCapacity(Lnight, '2026-12-21');
  assert.ok(capNight.days[0].src.includes('9 h (nighttime)'), `expected 9 h (nighttime) source, got ${capNight.days[0].src}`);
  assert.ok(capNight.weekly > capDay.weekly, `nighttime 9h weekly PCM (${capNight.weekly}) should exceed daytime 8h (${capDay.weekly})`);

  const fcNight = SP.forecast(Lnight, {}, '2026-12-21');
  assert.equal(fcNight.plannedWeekly, capNight.weekly);
  assert.ok(fcNight.pace.weeksLow > 0 && fcNight.pace.weeksHigh >= fcNight.pace.weeksLow);

  const wp = SP.weekPreview(Lnight, '2026-12-21', 60, { actual14: {}, loggedAny: false });
  assert.equal(wp.length, 7);
  assert.ok(wp[0].total >= 480 && wp[0].total <= 545, `weekPreview weekday total ~9h, got ${wp[0].total}`);
});

test('parseClock and templateRows handle 1:00 AM–11:00 AM clocks cleanly in nighttime mode', () => {
  const { SP } = loadSP();
  assert.equal(SP.parseClock('01:00', true), 60);
  assert.equal(SP.parseClock('03:30', true), 210);
  assert.equal(SP.parseClock('11:00', true), 660);
  assert.equal(SP.parseClock('01:00', false), 1500, 'daytime still wraps < 4 AM to +1440');

  const L = makeLab(SP);
  const rows = SP.templateRows(L, '2026-12-21', 1, 60, { actual14: {}, loggedAny: false });
  assert.equal(rows.origin, 60 - 630, 'origin is -570 (1:00 AM relative to 10:30 AM)');
  const studyRows = rows.filter(r => r[2] === 'study');
  assert.ok(studyRows.length > 0);
  assert.ok(studyRows.every(r => r[5].clock >= 60 && r[5].clock + r[3] <= 660));
});

test('evening before 1:00 AM (e.g. 10:58 PM -> nowClock = -62) shows tonight upcoming blocks, never Earlier study block', () => {
  const { SP } = loadSP();
  const L = makeLab(SP);
  const t = SP.templateDay(L, '2026-12-21', 1, -62, { actual14: {}, loggedAny: false });
  const study = t.rows.filter(r => r.kind === 'study');
  assert.ok(study.length > 0);
  assert.ok(study.every(r => !r.past && r.title !== 'Earlier study block'), 'no block marked past before 1:00 AM');
});

test('nighttime sleep lock, sleep guard, wind-down, shutdown, and veil never fire during 1:00 AM–11:00 AM study (including 3:52 AM)', () => {
  const { SP } = loadSP();
  const Lnight = makeLab(SP, { sched: { reading: true, nightMode: true } });
  const Lday = makeLab(SP, { sched: { reading: true, nightMode: false } });
  const at = (h, m) => new Date(2027, 0, 1, h, m, 0);

  // During 1:00 AM – 10:59 AM in Nighttime mode: NEVER locked, NEVER sleep-guarded, NEVER shut down!
  for (const [h, m] of [[1, 0], [1, 35], [2, 30], [3, 52], [4, 59], [7, 0], [10, 55]]) {
    const t = at(h, m);
    assert.equal(SP.isSleepLock(t, Lnight), false, `not sleep-locked at ${h}:${m}`);
    assert.equal(SP.isSleepGuard(t, Lnight), false, `not sleep-guarded at ${h}:${m}`);
    assert.equal(SP.isWindDown(t, Lnight), false, `not wind-down at ${h}:${m}`);
    assert.equal(SP.isEveningShutdown(t, Lnight), false, `not shut down at ${h}:${m}`);
    assert.equal(SP.isVeilActive(t, Lnight), true, `veil active during night study at ${h}:${m}`);
  }

  // Wind-down at 11:05 AM
  assert.equal(SP.isWindDown(at(11, 5), Lnight), true);
  assert.equal(SP.isEveningShutdown(at(11, 5), Lnight), true);
  assert.equal(SP.isSleepLock(at(11, 5), Lnight), false, 'not locked yet at 11:05 AM');

  // Sleep lock active 11:30 AM – 7:29 PM
  assert.equal(SP.isSleepLock(at(11, 30), Lnight), true);
  assert.equal(SP.isSleepLock(at(15, 0), Lnight), true);
  assert.equal(SP.isSleepGuard(at(15, 0), Lnight), true);
  assert.equal(SP.isVeilActive(at(15, 0), Lnight), false);

  // Evening awake 7:30 PM – 12:59 AM: NOT sleep-locked, NOT shut down!
  for (const [h, m] of [[19, 30], [22, 58], [0, 30]]) {
    const t = at(h, m);
    assert.equal(SP.isSleepLock(t, Lnight), false, `open at ${h}:${m}`);
    assert.equal(SP.isSleepGuard(t, Lnight), false, `no sleep guard at ${h}:${m}`);
    assert.equal(SP.isEveningShutdown(t, Lnight), false, `no shutdown at ${h}:${m}`);
  }

  // Daytime mode still locks at 3:52 AM as before
  assert.equal(SP.isSleepLock(at(3, 52), Lday), true);
  assert.equal(SP.isSleepGuard(at(3, 52), Lday), true);
  assert.equal(SP.isEveningShutdown(at(22, 30), Lday), true);
});
