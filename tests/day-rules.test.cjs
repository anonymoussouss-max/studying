'use strict';
// Ayan's day rules (7 Dec 2026, times moved 18 Dec 2026): study ends by 9:30 PM, dinner 11:15-11:35 PM, an unset day is 8 h; when time is short PCM comes first, then German, then Courses; PCM fills
// free time up to the day's hours with owed work; after 3 hours logged the latest lecture's follow-ups come first; ✓ Done on a
// lecture block can finish the lecture. Synthetic fixtures only. Run: node --test tests/day-rules.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const D = '2026-12-07', NOW = new Date(D + 'T12:00:00').getTime();
class FD extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
const ctx = { Date: FD, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => (k === 'kg-lab-v1' ? '{}' : null), setItem() {} } };
ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(src, ctx); const SP = ctx.StudyPlan;
const day = (W, h, now = null, used = 0, syl = SP.seedSyllabus()) => SP.templateDay({ syl, sched: { reading: true, wake: { [D]: W }, hours: h ? { [D]: h } : {} } }, D, 1, now, { actual14: {}, loggedAny: true, diplomaToday: 0, noCExam: true, used });
const study = t => t.rows.filter(r => r.kind === 'study' && r.e > r.s);
const pcm = t => study(t).filter(r => /^(maths|physics|chem)$/.test(r.subj));

test('study ends by 9:30 PM on every wake time and day size; meals, the commitment and bed keep their times', () => {
  for (const W of [600, 630, 660, 720, 780, 840, 895, 960]) for (const h of [0, 6, 8, 10]) {
    const t = day(W, h);
    for (const r of study(t)) assert.ok(r.e <= 1290, `wake ${W} ${h}h: ${r.title} ends at ${r.e}`);
    const fx = id => JSON.stringify(t.rows.filter(r => r.id === id).map(r => [r.s, r.e]));
    assert.strictEqual(fx('personal'), '[[1230,1260]]', `wake ${W} ${h}h: the commitment keeps 8:30-9 PM`);
    assert.strictEqual(fx('dinner'), '[[1395,1415]]'); assert.strictEqual(fx('ready'), '[[1520,1530]]');
  }
});

test('PCM before German before Courses: German takes a 30 min piece first, Courses only shorter leftovers, and PCM is never below what fits', () => {
  for (const W of [630, 720, 780, 840, 895, 960]) for (const h of [0, 6, 8, 10]) {
    const t = day(W, h), has = s => study(t).some(r => r.subj === s);
    // German is offered free time first; when it is "no room today" no 30+ min window is left, so Courses only gets shorter pieces
    if (has('courses') && !has('german')) assert.ok(study(t).filter(r => r.subj === 'courses').every(r => r.e - r.s < 30), `wake ${W} ${h}h: Courses took a 30+ min piece while German had none`);
  }
  // a 2:55 PM wake (as on 7 Dec): about 4 hours of PCM before the 9:30 PM stop (251 min on 8 h), not 2
  const late = day(895, 8), m = pcm(late).reduce((n, r) => n + r.e - r.s, 0);
  assert.ok(m >= 240, 'PCM ' + m + ' min');
  assert.ok(!study(late).some(r => r.subj === 'german'), 'German gave way to PCM');
});

test('extra PCM blocks take owed work only, never a new lecture, and never go past the day\'s hours', () => {
  for (const W of [630, 660, 720, 895]) for (const h of [0, 6, 8]) {
    const t = day(W, h), f = study(t).filter(r => r.role === 'F');
    for (const r of f) assert.ok(!(r.task && r.task.type === 'lecture' && !r.task.cont), `wake ${W} ${h}h: ${r.title} starts a new lecture`);
    assert.ok(pcm(t).reduce((n, r) => n + r.e - r.s, 0) <= (h || 8) * 60 + 30, `wake ${W} ${h}h: over the day's hours`);
  }
});

test('the 10:30 AM wake, unset-hours default day is the early 8-hour day: PCM 480 min before 9:30 PM, German 30 min kept (18 Dec 2026)', () => {
  const t = day(630, 0), st = study(t);
  assert.deepStrictEqual([...t.packages], ['maths', 'physics']);
  assert.strictEqual(pcm(t).reduce((n, r) => n + r.e - r.s, 0), 480, '8 h of PCM');
  assert.strictEqual(st.filter(r => r.subj === 'german').reduce((n, r) => n + r.e - r.s, 0), 30, 'German kept');
  assert.ok(st.every(r => r.e <= 1290), 'nothing after 9:30 PM');
  assert.strictEqual(st.find(r => r.role === 'K').s, 675, 'first lecture starts at 11:15 AM, after tea');
});

test('after 3 hours logged, the latest finished lecture\'s revision comes before older follow-ups', () => {
  const mk = () => { const syl = SP.seedSyllabus(); syl.revs.push({ id: 'rv' + (1.7e12).toString(36), subj: 'maths', title: 'Basic Mathematics · lecture 19', done: false, made: '2026-12-05' },
    { id: 'rv' + (1.8e12).toString(36), subj: 'maths', title: 'Basic Mathematics · lecture 20', done: false, made: D }); return syl; };
  const first = t => (study(t).find(r => /^Revise Basic Mathematics/.test(r.title)) || {}).title || '';
  assert.match(first(day(720, 8, 900, 200, mk())), /lecture 20/, '200 min logged: the newest revision first');
  assert.match(first(day(720, 8, 900, 60, mk())), /lecture 19/, 'under 3 hours: the usual order (oldest first)');
});

test('✓ Done on a lecture block asks, then finishes the lecture so its revision and homework appear', () => {
  assert.match(html, /const lk=swapped\|\|\/\^\(Finish\|Watch\) \.\*· lecture \/\.test\(b\.title\|\|''\)\?\(\{Maths:'maths',Physics:'physics',Chemistry:'chem'\}\[sub\]/);
  assert.match(html, /if\(lk&&window\.__kgFinishLecture&&confirm\(swapped\?'Did you finish a whole '\+sub\+' lecture in this block\?/);
  assert.match(html, /'Did you finish the whole lecture\?\\n'\+b\.title/);
});

test('✓ Done on a PCM block asks which subject was studied and credits that subject', () => {
  assert.match(html, /prompt\('Which subject did you study in this block\? Maths, Physics or Chemistry'\+\(mixed\?' \(or Other\)':''\),mixed\?'':plannedSub\)/);
  assert.match(html, /if\(mixed\|\|\['Maths','Physics','Chemistry'\]\.includes\(plannedSub\)\)/, 'an earlier (subject-less) block asks too');
  assert.match(html, /if\(b\.past&&b\.minutes<5\)return '';/, 'no buttons on a leftover sliver of an earlier slot');
  assert.match(html, /const swapped=sub!==plannedSub;/);
  assert.match(html, /task:swapped\?sub\+\(mixed\?' · '\+b\.title:' \(instead of the planned block\)'\):b\.title,topic:swapped\?sub:b\.title,subject:sub,/);
  assert.match(html, /window\.__kgFinishLecture = subj => \{ syncLectureTime\(\); const t = finishLecture\(subj, timerTake\(subj\)\);/);
});

test('a lecture finished by mistake can be undone: newest finish only, 3 days, revision and homework untouched', () => {
  assert.match(html, /if \(!r \|\| r\.done \|\| \(r\.stage && r\.stage !== 'reattempt'\) \|\| Date\.now\(\) - rvTime\(r\.id\) > 3 \* 864e5\) return null;/);
  assert.match(html, /h\.lec === r\.title && h\.status !== 'open'\)\) return null;/, 'started homework blocks the undo');
  assert.match(html, /f\.c\.done\[f\.ci\] -= 1; sy\.revs = sy\.revs\.filter\(x => x !== f\.r\);/);
  assert.match(html, /kgdlecundo: b => \{ const s = b\.dataset\.v, f = lastFinish\(s\);/);
  assert.match(html, /if \(!confirm\('Undo "' \+ f\.r\.title \+ '" finished\?/, 'asks first');
  assert.match(html, /b\('kgdlecundo', s, '↩ Undo “' \+ esc\(t\.r\.title\) \+ '” finished'/, 'on the writing table');
});
