const vm = require('vm');
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// Doubt review round 1 (9 Dec 2026), lecture tracker. Checked in the preview: a Mix In result moved the skill's next date
// (due count 1 -> 0), and a second check on the same lecture the same day was refused (stage stayed 2).
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('a Mix In or quiz result sets the skill\'s next date (it stayed due every day until an Iroha block graded it)', () => {
  assert.match(html, /const RC = window\.KgReviewCore, when = x => \{ if \(src === 'iroha' \|\| !RC\) return \{\};/);
  assert.match(html, /\.\.\.SP\(\)\.recordAttempt\(x, result, d\), \.\.\.when\(x\), why: meta\.why \|\| x\.why \|\| '', att: \{/);
  assert.match(html, /before = \{ lastTested: s\.lastTested, last: s\.last, strength: s\.strength, okStreak: s\.okStreak, next: s\.next, ivl: s\.ivl, pct: s\.pct, why: s\.why \}/, 'Undo restores the date too');
});

test('one check per lecture per day, a missing stage counts as 0, and a block\'s finish never charges twice', () => {
  assert.match(html, /if \(e\.lastGraded === today\(\)\) \{ if \(!opt\.quiet\)/);
  assert.match(html, /e\.stage = \(Number\.isFinite\(\+e\.stage\) \? \+e\.stage : 0\) \+ 1;/);
  assert.match(html, /if \(!opt\.noCharge\) M\.chargeReview\?\.\('lecture', id\);/);
  assert.match(html, /M\.lecApi\.grade\(e\.id, out === 'pass', \{ noCharge: true, quiet: true, v: /);
});

test('a break moves skill review dates as well as lectures, cards and misses', () => {
  assert.match(html, /for \(const sk of L\.skills \|\| \[\]\) if \(sk\.next\) sk\.next = add\(sk\.next, n\);/);
});

test('round 2: skill Undo restores the review date, Apply rolls back by snapshot id, buttons are not typed turns, finish is whole', () => {
  assert.match(html, /\['lastTested','last','strength','okStreak','next','ivl','pct','why'\]/);
  assert.match(html, /sid = snapshot\(p\.who, p\.text\); const msg = OPS\[k\]\(p\.o\);/);
  assert.match(html, /if \(sid && top && top\.id === sid\) \{ const s = u\.pop\(\);/);
  assert.match(html, /const typed = !preset \|\| !!image \|\|/);
  assert.match(html, /if \(typed\) window\.__kgTypedAt = Date\.now\(\);/);
  assert.match(html, /L\(\)\.wsHist = hist0; L\(\)\.ws = wsBefore; throw x; \}/);
});

test('planner: an edited study block never runs past 10 PM, a meal or commitment never shrinks, Gentle picks end by 10 PM', () => {
  assert.match(html, /\(study\.includes\(x\)&&ed\.e>STUDY_END\)\|\|\(x\.kind==='life'&&len<x\.e-x\.s\)\|\|/);
  assert.match(html, /if\(at==null&&STUDY_END-t>=len\)at=t;\r?\n\s*if\(at==null\|\|at\+len>STUDY_END\)continue;/);
});

test('a failed lecture check steps the ladder back, so one repaired pass cannot skip the last long check', () => {
  assert.ok(html.includes("else { e.stage = Math.max(0, (Number.isFinite(+e.stage) ? +e.stage : 0) - 1); e.due = RC ? add(today(), RC.nextIvl(prev, v, today())) : add(today(), 2); }"));
});

test('one rule (12 Dec 2026): lecture checks, missed questions and cards take Iroha\'s bands; four passes still finish a lecture', () => {
  const src = [...html.matchAll(/<script id="kg-review-core"[^>]*>([\s\S]*?)<\/script>/g)][0][1], win = {};
  vm.runInNewContext(src, { window: win, Math, String, Object, Array, Number, Date, JSON, RegExp, Set, Map, console });
  const C = win.KgReviewCore, x = {};
  assert.strictEqual(C.again(x, 'wrong', '2026-12-01'), 1); assert.strictEqual(x.seen, '2026-12-01'); assert.strictEqual(x.seenOk, false);
  assert.strictEqual(C.again(x, 'hesitant', '2026-12-05'), 6, 'recalled it yourself after 4 days: 3 to 7');
  assert.strictEqual(C.again(x, 'confident', '2026-12-15', true), 25, 'peek: sure and checked after 10 days, last time ok: 14 to 60');
  assert.strictEqual(x.seen, '2026-12-05', 'peek changes nothing');
  assert.strictEqual(C.again({}, 'hinted', '2026-12-05'), 1);
  for (const w of ["const RC = window.KgReviewCore, v = opt.v || (ok ? 'hesitant' : 'hinted')", "e.due = e.stage >= GAPS.length ? '' : add(today(), RC ? RC.nextIvl(prev, v, today()) : GAPS[e.stage] - GAPS[e.stage - 1]); }",
    "window.KgReviewCore.again(c, ok ? 'hesitant' : g === 'shaky' ? 'hinted' : 'wrong', d)", "window.KgReviewCore.again(x, ok ? 'hesitant' : 'wrong', d)", "window.KgReviewCore.again(x, 'confident', d)", "window.KgReviewCore.again(x, 'confident', today(), true)"])
    assert.ok(html.includes(w), w);
});
