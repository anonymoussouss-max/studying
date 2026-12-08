'use strict';
// Spaced reviews in one place (8 Dec 2026): a tab after Recall listing missed questions, deck cards and lecture checks due today,
// a review session that serves one due question after another until none are left, and a button for it on the quarters.
// Run: node --test tests/spaced-reviews.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');

test('the Spaced reviews tab sits after Recall and lists all three kinds of review', () => {
  assert.match(html, /M\.SECTIONS\.study\.splice\(i < 0 \? M\.SECTIONS\.study\.length : i \+ 1, 0, \['srs', '🔁 Spaced reviews'\]\)/);
  assert.match(html, /M\.PANELS\.srs = \(\) => \{/);
  assert.match(html, /data-a="kgsrgo">Start a review session/);
  assert.match(html, /data-a="kglecrev" data-v="\$\{esc\(e\.id\)\}">Revise with Iroha/);
  assert.match(html, /Paused for your break/);
});

test('a review session keeps serving due questions and ends when none are left', () => {
  assert.match(html, /const srStart = \(\) => \{ if \(window\.__kgOnBreak \|\| !srDueN\(\)\) return; L\.srSession = \{ d: today\(\), n: 0 \};/);
  assert.match(html, /if \(ss && ss\.d === d\) \{ ss\.n = \(ss\.n \|\| 0\) \+ 1; if \(srDueN\(\)\) L\.ask = \{ q: nextQuestion\(\)/);
  assert.match(html, /else \{ delete L\.srSession; I\(`Review session done/);
  assert.match(html, /if \(a === 'srend'\) \{ delete L\.srSession;/);
  assert.match(html, /HOOKS: \{\}, srDueN, srStart,/);
});

test('the quarters show a Spaced reviews button with the number due', () => {
  assert.match(html, /\$\{u\.b\}\$\{srBtn\(\)\}<button class="kqp-ghost kqp-places"/);
  assert.match(html, /data-srs="1">🔁 Spaced reviews/);
  assert.match(html, /window\.MoonLab\?\.go\?\.\('study', 'srs'\)/);
});

test('during a session: the focus view steps aside on every page except the session itself, and the session card links out', () => {
  assert.match(html, /const atSession = B\.classList\.contains\('kg-sec-today'\) && location\.hash\.slice\(1\) === 'session';\n    if \(atSession !== lastAt\) \{ lastAt = atSession; window\.HabitDesk\?\.away\?\.\(!atSession\); \}/);
  assert.ok(!/window\.HabitDesk\?\.away\?\.\(p !== 'practice'\)/.test(html), 'the old place-only rule is gone');
  assert.match(html, /data-kg="sessnav">/);
  assert.match(html, /class="hb-ghost" data-srs="1">🔁 Spaced reviews/);
  assert.match(html, /<button type="button" class="hb-ghost" data-kt="doorway">Places<\/button>/);
});
