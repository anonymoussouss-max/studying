'use strict';
// One new lecture per subject per day, the focus keeps its lecture, and a re-plan never counts logged time against a lecture
// that hadn't started (8 Dec 2026: Motion lecture 9 watched in the Basic Concepts lecture 8 block left that lecture 9 minutes,
// and Motion lecture 10 took the evening). Synthetic fixtures only. Run: node --test tests/lecture-today.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const D = '2026-12-08', NOW = new Date(D + 'T16:05:00').getTime();
class FD extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
const ctx = { Date: FD, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => (k === 'kg-lab-v1' ? '{}' : null), setItem() {} } };
ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); const SP = ctx.StudyPlan;

function syl() {
  const sy = SP.seedSyllabus();
  const set = (subj, ch, n) => { for (const id of sy.order[subj]) { const c = sy.courses[id], k = c.chapters.findIndex(x => x[0] === ch); if (k >= 0) { c.done[k] = n; return; } } throw new Error(ch); };
  set('maths', 'Basic Mathematics', 20); set('chem', 'Basic Concepts', 7); set('physics', 'Motion in a Straight Line', 9);
  sy.revs = [
    { id: 'rvmiaa0001', subj: 'chem', title: 'Basic Concepts · lecture 7', done: false, stage: 'reattempt', made: '2026-12-06' },
    { id: 'rvmiaa0002', subj: 'physics', title: 'Motion in a Straight Line · lecture 8', done: false, stage: 'reattempt', made: '2026-12-07' },
    { id: 'rvmiaa0003', subj: 'physics', title: 'Motion in a Straight Line · lecture 9', done: false, stage: 'reattempt', made: D, owed: true }];
  sy.hw = []; return sy;
}
const day = (shift) => SP.templateDay({ syl: syl(), sched: { reading: true, wake: { [D]: 800 }, hours: { [D]: 10 }, focus: { [D]: 'chem' }, shift: shift ? { [D]: shift } : {} } }, D, 2, 965, { actual14: {}, loggedAny: true, diplomaToday: 0, noCExam: true, used: 90 });
const watch = (t, re) => t.rows.filter(r => r.kind === 'study' && re.test(r.title || '') && /^Watch/.test(r.title || ''));

test('a lecture finished today: by the button, or a count raised by one; a catch-up of several is not today\'s lecture', () => {
  const r = (made, owed) => ({ subj: 'physics', made, owed });
  assert.strictEqual(SP.finishedToday({ revs: [r(D, false)] }, 'physics', D), true);
  assert.strictEqual(SP.finishedToday({ revs: [r(D, true)] }, 'physics', D), true);
  const q = (id, owed) => ({ id: 'rv' + id.toString(36), subj: 'physics', made: D, owed });
  assert.strictEqual(SP.finishedToday({ revs: [q(1765180000000, true), q(1765180000001, true)] }, 'physics', D), false, 'one save of two lectures');
  assert.strictEqual(SP.finishedToday({ revs: [q(1765150000000, true), q(1765180000000, true)] }, 'physics', D), true, 'two saves of one lecture each');
  assert.strictEqual(SP.finishedToday({ revs: [r('2026-12-07', false)] }, 'physics', D), false);
  assert.strictEqual(SP.finishedToday({ revs: [r(D, false)] }, 'chem', D), false);
});

test('no second new lecture of a subject the same day; the week preview still moves on', () => {
  const t = SP.buildTasks({ syl: syl() }, D);
  assert.ok(!t.some(x => x.type === 'lecture' && x.subj === 'physics'), 'Motion lecture 10 was offered today');
  assert.ok(t.some(x => x.type === 'lecture' && x.subj === 'chem' && /Basic Concepts · lecture 8/.test(x.title)));
  assert.ok(SP.buildTasks({ syl: syl() }, D, { week: true }).some(x => x.type === 'lecture' && x.subj === 'physics'));
});

test('8 Dec: Basic Concepts lecture 8 is watched in full after now, Motion lecture 10 is not in the day', () => {
  for (const sh of [null, { at: 965, used: 90 }, { at: 965, used: 90, fresh: ['maths', 'chem'] }]) {
    const t = day(sh), bc = watch(t, /Basic Concepts · lecture 8/), mins = bc.reduce((n, r) => n + r.e - r.s, 0);
    assert.strictEqual(watch(t, /Motion in a Straight Line · lecture 10/).length, 0, JSON.stringify(sh));
    assert.ok(mins >= 95, JSON.stringify(sh) + ': lecture 8 has ' + mins + ' min');
    for (const r of bc) assert.ok(r.s >= 965, 'a lecture block before now');
    for (const re of [/Revise Basic Concepts · lecture 7/, /Revise Motion in a Straight Line · lecture 8/, /Revise Motion in a Straight Line · lecture 9/])
      assert.ok(t.rows.some(r => re.test(r.title || '')), re + ' missing');
    for (const r of t.rows.filter(r => r.kind === 'study')) assert.ok(r.e <= 1320, r.title + ' ends after 10 PM');
  }
});

test('re-plan: a lecture not started at the re-plan gets all its time back; logged time is not counted against it', () => {
  const segs = [{ s: 840, e: 935, kind: 'study', role: 'K', part: 'lec', subj: 'chem' }, { s: 935, e: 965, kind: 'study', role: 'K', part: 'fu', subj: 'chem' }, { s: 990, e: 1020, kind: 'life', id: 'lunch' }, { s: 1400, e: 1430, kind: 'life', id: 'dinner' }];
  const lecMin = r => r.filter(x => x.part === 'lec' && x.s >= 960).reduce((n, x) => n + x.e - x.s, 0);
  assert.strictEqual(lecMin(SP.shiftDay(segs, 960, 95, ["chem"])), 95);
  assert.match(html, /fresh: \['maths', 'physics', 'chem'\]\.filter\(s => !\(\(sy0\.pos \|\| \{\}\)\[s\] && sy0\.pos\[s\]\.active\)\) \};/);
});

test('the day\'s focus keeps its next lecture even when one of its lectures was counted today (8 Dec: Basic Concepts 7 and 8)', () => {
  const sy = syl(); sy.revs.push({ id: 'rvmxefbbz0', subj: 'chem', title: 'Basic Concepts · lecture 6', done: false, stage: 'reattempt', made: D, owed: true });
  assert.strictEqual(SP.finishedToday(sy, 'chem', D), true);
  const t = SP.buildTasks({ syl: sy, sched: { focus: { [D]: 'chem' } } }, D);
  assert.ok(t.some(x => x.type === 'lecture' && x.subj === 'chem'), 'Basic Concepts lecture 8 was dropped');
  assert.ok(!t.some(x => x.type === 'lecture' && x.subj === 'physics'));
  const d = SP.templateDay({ syl: sy, sched: { reading: true, wake: { [D]: 800 }, hours: { [D]: 10 }, focus: { [D]: 'chem' }, shift: { [D]: { at: 1015, used: 117, fresh: ['maths', 'physics'] } } } }, D, 2, 1020, { actual14: {}, loggedAny: true, diplomaToday: 0, noCExam: true, used: 117 });
  assert.ok(watch(d, /Basic Concepts · lecture 8/).reduce((n, r) => n + r.e - r.s, 0) >= 95);
  assert.strictEqual(watch(d, /Motion in a Straight Line · lecture 10/).length, 0);
});

test('re-plan: a 30-min revision is never cut in two around evening tea (9 Dec 2026 screenshot: 19:11-19:30 + 19:45-19:56)', () => {
  const segs = [{ s: 1020, e: 1121, kind: 'study', role: 'K', part: 'lec', subj: 'chem' }, { s: 1121, e: 1151, kind: 'study', role: 'K', part: 'fu', subj: 'chem' },
    { s: 1151, e: 1181, kind: 'study', role: 'K', part: 'fu', subj: 'physics' }, { s: 1170, e: 1185, kind: 'life', id: 'snacks' }, { s: 1230, e: 1260, kind: 'life', id: 'personal' }, { s: 1400, e: 1430, kind: 'life', id: 'dinner' }];
  const r = SP.shiftDay(segs, 1020, 0, []), phys = r.filter(x => x.kind === 'study' && x.subj === 'physics');
  assert.strictEqual(JSON.stringify(phys.map(x => [x.s, x.e])), '[[1185,1215]]', 'one whole block after tea');
  assert.ok(r.some(x => x.kind === 'rest' && x.s === 1151 && x.e === 1170), 'the 19 minutes before tea stay free');
});

test('re-plan: each subject\'s work stays in one run, starting with the subject in hand (Ayan chose "group them", 9 Dec 2026)', () => {
  const segs = [{ s: 780, e: 860, kind: 'study', role: 'K', part: 'lec', subj: 'maths' }, { s: 860, e: 890, kind: 'study', role: 'K', part: 'fu0', subj: 'chem' },
    { s: 890, e: 990, kind: 'study', role: 'K', part: 'lec', subj: 'chem' }, { s: 990, e: 1020, kind: 'life', id: 'lunch' }, { s: 1020, e: 1050, kind: 'study', role: 'K', part: 'fu', subj: 'chem' },
    { s: 1050, e: 1080, kind: 'study', role: 'K', part: 'fu', subj: 'physics' }, { s: 1170, e: 1185, kind: 'life', id: 'snacks' }, { s: 1230, e: 1260, kind: 'life', id: 'personal' }, { s: 1400, e: 1430, kind: 'life', id: 'dinner' }];
  const subj = SP.shiftDay(segs, 890, 30, []).filter(x => x.kind === 'study' && x.s >= 890).map(x => x.subj);
  const runs = subj.filter((x, i) => i === 0 || x !== subj[i - 1]);
  assert.strictEqual(new Set(runs).size, runs.length, 'no subject comes back after another: ' + subj.join(' '));
  assert.strictEqual(subj[0], 'chem', 'the subject in hand continues');
});

test('a lecture with time already logged on it says how much is left and why (9 Dec 2026: "Finish … lecture 21 · 2:23:20" planned as 100 min)', () => {
  const sy = syl(); sy.pos = { maths: { active: true, chapter: 'Basic Mathematics', lec: 21, spent: 43 } };
  const t = SP.buildTasks({ syl: sy }, D).find(x => x.type === 'lecture' && x.subj === 'maths' && x.cont);
  assert.ok(t, 'the lecture in progress is a task');
  assert.match(t.title, /left of .* · 43 min already logged on it/);
});

test('a re-plan made at wake, before any study and with nothing logged, leaves the day as planned (9 Dec 2026)', () => {
  const W = 810, L = () => ({ syl: SP.seedSyllabus(), sched: { wake: { [D]: W }, hours: { [D]: 8 } } });
  const plain = SP.templateDay(L(), D, 1, W + 10, { actual14: {}, loggedAny: true, diplomaToday: 0, noCExam: true, used: 0 });
  const l2 = L(); l2.sched.shift = { [D]: { at: W, used: 0, fresh: ['physics', 'chem'] } };
  const re = SP.templateDay(l2, D, 1, W + 10, { actual14: {}, loggedAny: true, diplomaToday: 0, noCExam: true, used: 0 });
  const sig = t => JSON.stringify(t.rows.filter(r => r.kind === 'study' && r.e > r.s).map(r => [r.subj, r.part, r.s, r.e]));
  assert.strictEqual(sig(re), sig(plain));
});

test('a 6-hour day finishes a lecture already started, whole (9 Dec 2026: Maths lecture 21 got 75 + 34 min on a Physics + Chemistry day)', () => {
  const syl = SP.seedSyllabus(), mid = syl.order.maths[0]; syl.courses[mid].done[0] = 20;
  syl.pos = { maths: { active: true, course: mid, ci: 0, chapter: 'Basic Mathematics', lec: 21 } };
  const t = SP.templateDay({ syl, sched: { wake: { [D]: 810 }, hours: { [D]: 6 }, focus: { [D]: 'chem' } } }, D, 3, 820, { actual14: {}, loggedAny: true, diplomaToday: 0, noCExam: true, used: 0 });
  assert.strictEqual(JSON.stringify(t.packages), JSON.stringify(['maths']));
  const lec = t.rows.filter(r => r.kind === 'study' && r.subj === 'maths' && r.task && r.task.type === 'lecture');
  const tot = lec.reduce((n, r) => n + r.e - r.s, 0), est = SP.lecLeft(syl, 'maths', syl.pos.maths).rem;
  assert.strictEqual(tot, est, 'the whole lecture is planned: ' + JSON.stringify(t.rows.filter(r => r.kind === 'study').map(r => [r.subj, r.part, r.s, r.e])));
  assert.ok(lec.length <= 2, 'split at most once, by a meal');
});
