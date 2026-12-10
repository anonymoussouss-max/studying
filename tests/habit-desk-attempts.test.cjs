'use strict';
// Habit-desk closeout logs individual finished questions into MoonLab's spaced repetition
// (user report, 10 Dec 2026): previously only aggregate attempts/correct counts were saved,
// so questions finished in an own session never returned on the spaced schedule.
// Run: node --test tests/habit-desk-attempts.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');

test('MoonLab exports attempt from the study script that defines it', () => {
  // the MoonLab API literal is built in an earlier script block than attempt(), so the
  // export must happen beside the function, not inside the literal
  assert.match(html, /save\(\); return x;\n  \}\n  \/\/ the habit desk records finished closeout questions through this same log\n  M\.attempt = attempt;/);
  assert.ok(!/setSubj\(s\) \{ if \(CH\[s\]\) subj = s; \},\n    attempt/.test(html), 'attempt must not be referenced in the earlier literal');
});

test('the closeout form offers optional per-question rows with add and remove', () => {
  assert.match(html, /<details class="hb-card"><summary>Log individual questions for spaced repetition \(optional\)<\/summary>/);
  assert.match(html, /<div id="hb-questions"><\/div>/);
  assert.match(html, /<button type="button" class="hb-ghost" id="hb-add-q">\+ Add question<\/button>/);
  assert.match(html, /<template id="hb-q-template">\s*<div data-q-row class="hb-card">/);
  assert.match(html, /data-action="remove-q">Remove<\/button>/);
});

test('saving a closeout pushes each question to the spaced repetition log with a chapter match', () => {
  assert.match(html, /const qContainer = f\.querySelector\('#hb-questions'\);/);
  assert.match(html, /window\.MoonLab\.CHAPS\.find\(c => c\.subj === a\.subject && t && \(c\.name\.toLowerCase\(\)\.includes\(t\) \|\| t\.includes\(c\.name\.toLowerCase\(\)\)\)\)/);
  assert.match(html, /window\.MoonLab\.attempt\(\{\n\s+ok: q\.result === 'correct',/);
  assert.match(html, /src: 'habit-desk',/);
});

test('adding and removing question rows is wired on the desk, before the generic action lookup', () => {
  assert.match(html, /if\(e\.target\.id==='hb-add-q'\)\{\n\s+const container=\$\('hb-questions'\), template=\$\('hb-q-template'\);/);
  assert.match(html, /if\(e\.target\.closest\('\[data-action="remove-q"\]'\)\)\{e\.target\.closest\('\[data-q-row\]'\)\?\.remove\(\);return;\}/);
});
