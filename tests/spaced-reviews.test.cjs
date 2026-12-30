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

test('a range of lectures can be taken off the spaced schedule without deleting the notes', () => {
  assert.match(html, /data-f="kglecbatch"/);
  assert.match(html, /M\.FORMS\.kglecbatch = v => \{/);
  assert.match(html, /for \(const e of hit\) \{ e\.due = ''; e\.stage = GAPS\.length; \}/);
  assert.match(html, /L\.skills = \(L\.skills \|\| \[\]\)\.filter\(s => !\(s\.lectures \|\| \[\]\)\.some\(id => ids\.has\(id\)\)\);/);
  assert.match(html, /kglecoff: b => \{/);
  // (16 Dec 2026) match the chapter name as well as the id, and "Lec 18" as well as "Lecture 18"
  assert.match(html, /String\(chName\(e\.ch\) \|\| ''\)\.toLowerCase\(\)\.includes\(ch\)/);
  assert.match(html, /const m = \/lec\(\?:ture\)\?\\s\+\(\\d\+\)\/i\.exec\(String\(e\.topic \|\| ''\)\)/);
});

test('a review session keeps serving due questions and ends when none are left', () => {
  assert.match(html, /const srStart = \(\) => \{/);
  assert.match(html, /const d = today\(\), n = srDueN\(\);/);
  assert.match(html, /\(L\.lectures \|\| \[\]\)\.filter\(e => !e\.astro && e\.due && e\.due <= d\);/);
  assert.match(html, /Lecture checks are due below\. Use Revise with Iroha/);
  assert.match(html, /Skills are due below\. Press Recalled it or Needed help\./);
  assert.match(html, /Nothing is due right now\./);
  assert.match(html, /if \(ss && ss\.d === d\) \{ ss\.n = \(ss\.n \|\| 0\) \+ 1; if \(srDueN\(\)\) L\.ask = \{ q: nextQuestion\(\)/);
  assert.match(html, /else \{ delete L\.srSession; I\(`Review session done/);
  assert.match(html, /if \(a === 'srend'\) \{ delete L\.srSession;/);
  assert.match(html, /HOOKS: \{\}, srDueN, srStart,/);
});

test('the quarters show a Spaced reviews button with the number due', () => {
  assert.match(html, /\$\{u\.b\}\$\{srBtn\(\)\}<button class="kqp-ghost kqp-places"/);
  assert.match(html, /data-srs="1">🔁 Spaced reviews/);
  assert.match(html, /if \(b\.dataset\.srs !== '1'\) return;/);
  assert.match(html, /window\.MoonLab\?\.go\) window\.MoonLab\.go\(\'study\', \'srs\'\);/);
});

test('during a session: the focus view steps aside on every page except the session itself, and the session card links out', () => {
  assert.match(html, /const atSession = B\.classList\.contains\('kg-sec-today'\) && location\.hash\.slice\(1\) === 'session';\n    if \(atSession !== lastAt\) \{ lastAt = atSession; window\.HabitDesk\?\.away\?\.\(!atSession\); \}/);
  assert.ok(!/window\.HabitDesk\?\.away\?\.\(p !== 'practice'\)/.test(html), 'the old place-only rule is gone');
  assert.match(html, /data-kg="sessnav">/);
  assert.match(html, /class="hb-ghost" data-srs="1">🔁 Spaced reviews/);
  assert.match(html, /<button type="button" class="hb-ghost" data-kt="doorway">Places<\/button>/);
});

test('a finished lecture check has a button to log it: after the Iroha quiz and on the Spaced reviews tab', () => {
  assert.match(html, /logCard\(e\);\r?\n\s*e\.lastRev = today\(\);/, 'the quiz opens the log card');
  assert.match(html, /function logCard\(e\)/);
  assert.match(html, /data-loglec="1">Recalled independently</);
  assert.match(html, /data-loglec="0">Needs another review</);
  assert.match(html, /if \(v !== 'x'\) grade\(e\.id, v === '1'\);/);
  assert.match(html, /<button data-a="kglecok" data-v="\$\{esc\(e\.id\)\}" title="Record this check as passed">Recalled it<\/button>/);
  assert.match(html, /<button data-a="kglecshaky" data-v="\$\{esc\(e\.id\)\}" title="Record this check as needing another review">Needed help<\/button>/);
  assert.match(html, /kglecok: b => grade\(b\.dataset\.v, true\)/);
  assert.match(html, /kglecshaky: b => grade\(b\.dataset\.v, false\)/);
});

test('the Spaced reviews count includes skills with their own next date, like the quarters button does', () => {
  assert.match(html, /const all = due \? due\.total : n \+ lec\.length \+ skDue\.length;/);
  assert.match(html, /window\.__kgDueAll = dueAll;/);
  assert.match(html, /window\.__kgSrDue = \(\) => dueAll\(\)\.total;/);
});

test('a skill with a result today is not due again today', () => {
  assert.match(html, /s\.next && s\.next <= d && s\.lastTested !== d && !\(s\.snooze && s\.snooze > d\)/);
});

test('a due skill has a one-press result, so it can leave the list', () => {
  assert.match(html, /<button data-a="skrec" data-k="ok" data-v="\$\{esc\(s\.id\)\}" title="Record this skill as recalled without help">Recalled it<\/button>/);
  assert.match(html, /<button data-a="skrec" data-k="hint" data-v="\$\{esc\(s\.id\)\}" title="Record this skill as needing another review">Needed help<\/button>/);
  assert.match(html, /skrec: b => recordSkill\(b\.dataset\.v, b\.dataset\.k\)/);
});

test('a lecture check moves its own overdue skills to the new check date', () => {
  assert.match(html, /const d0 = today\(\);\r?\n\s*for \(const s of \(L\.skills \|\| \[\]\)\) \{/);
  assert.match(html, /if \(!\(s\.lectures \|\| \[\]\)\.includes\(id\) \|\| s\.lastTested === d0 \|\| !\(s\.next && s\.next <= d0\)\) continue;/);
  assert.match(html, /s\.next = e\.due \|\| add\(d0, GAPS\[GAPS\.length - 1\]\);/);
});

test('an active review session renders inline at the top of Questions and cards on Spaced reviews', () => {
  assert.match(html, /const ss = L\.srSession && L\.srSession\.d === d \? L\.srSession : null, aq = L\.ask && L\.ask\.q;/);
  assert.match(html, /data-kg="srsession">🔁 Review session · \$\{ss\.n \|\| 0\} answered · \$\{M\.srDueN \? M\.srDueN\(\) : n\} still due <button class="kl-ghost" data-a="srend">End session<\/button>/);
  assert.match(html, /<article class="kl-card kl-q" data-kg="srsession-q">[\s\S]*?<textarea id="kl-ans"/);
  assert.match(html, /<button data-a="reveal">Reveal the saved answer<\/button>/);
  assert.match(html, /<button class="kl-primary" data-a="grade" data-g="got">✔ Got it<\/button><button data-a="grade" data-g="shaky">〜 Shaky<\/button><button data-a="grade" data-g="miss">✘ Missed<\/button><button class="kl-ghost" data-a="askai">Check with Dr Iroha<\/button>/);
  assert.match(html, /<section class="kl-card" data-kg="srs-questions"><h3>Questions and cards <small>[\s\S]*?<\/small><\/h3>\$\{srLive\}/);
  assert.match(html, /const el = document\.querySelector\('\[data-kg="srsession-q"\]'\);\s*if \(el && el\.scrollIntoView\) el\.scrollIntoView\(\{ behavior: 'smooth', block: 'start' \}\);/);
});

test('due Gu checks stay available for separate classroom practice', () => {
  assert.match(html, /window\.KgDue\?\.guItems\?\.\(today\(\)\)\.length/);
  assert.match(html, /const guN = \(\(\) => \{ try \{ return \(window\.KgDue\?\.guItems\?\.\(today\(\)\) \|\| \[\]\)\.length; \} catch \(x\) \{ return 0; \} \}\)\(\);/);
  assert.match(html, /if \(due && !due\.lectures\.length && !due\.skills\.length && !guN && \(due\.misses\.length \|\| due\.cards\.length\)\) M\.srStart\?\.\(\);/);
  const fn = /async function start\(subj, only, extras = false\) \{([\s\S]*?)\n  \}\n  \/\/ Revise any lectures from one subject/.exec(html);
  assert.ok(fn, 'start is on the page');
  assert.match(fn[1], /const guDue = \(\(\) => \{ try \{ return window\.KgDue\?\.guItems\?\.\(d\) \|\| \[\]; \} catch \(x\) \{ return \[\]; \} \}\)\(\);/);
  assert.match(fn[1], /let s = g\.sk \? sk\(g\.sk\) : null;/);
  assert.match(fn[1], /s = \(L\(\)\.skills \|\| \[\]\)\.find\(x => \(x\.ess \|\| \[\]\)\.includes\(essId\)\);/);
  assert.match(fn[1], /s = sk\(sid\);\s*\n\s*if \(!s\) \{ s = \{ id: sid, name: String\(g\.short \|\| g\.title \|\| 'Gu check'\)/);
  assert.match(fn[1], /else items\.push\(\{ lec: linkedLec, title: g\.title \|\| 'Gu check', subj: g\.subj \|\| '', skills: \[s\.id\] \}\);/);
});

test('Spaced reviews renders an active srSession without a bare srDueN ReferenceError', () => {
  const a = html.indexOf('const srLive = ss && aq ?');
  const b = html.indexOf('    return `<section class="kl-card" data-kg="srs">', a);
  assert.ok(a > -1 && b > a, 'the srLive block is on the page');
  const renderLive = new Function('ss', 'aq', 'M', 'L', 'n', 'esc', 'chName', html.slice(a, b) + '\nreturn srLive;');
  const ss = { d: '2026-12-13', n: 2 }, aq = { kind: 'miss', text: 'Integrate x', back: 'x^2/2', ch: '' }, L = { ask: { rev: false } };
  const withDue = renderLive(ss, aq, { srDueN: () => 4 }, L, 3, s => String(s), id => id);
  assert.match(withDue, /2 answered · 4 still due/);
  const fallback = renderLive(ss, aq, {}, L, 3, s => String(s), id => id);
  assert.match(fallback, /2 answered · 3 still due/);
  assert.match(fallback, /<textarea id="kl-ans"/);
  assert.match(html, /else if \(PANELS\[tab\]\) \{\n      try \{ body = PANELS\[tab\]\(\); \}\n      catch \(err\) \{ console\.error\('\[panel:' \+ tab \+ '\]', err\); body = `<section class="kl-card kl-error">/);
});
