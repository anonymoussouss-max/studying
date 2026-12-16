'use strict';
// B24 (13 Dec 2026): the mood check-in never promises an "8-hour plan" (a short day does not shrink the plan), and Heavy shows the real 80% number.
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(process.env.KG_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const start = html.indexOf('function setMood('), end = html.indexOf('function openMood(');
const src = html.slice(start, end);
test('mood check-in copy promises no 8-hour plan', () => {
  assert.ok(start > 0 && end > start);
  assert.ok(!/8-hour plan/.test(src));
  assert.ok(!/6\.4 hours/.test(src));
});
test('Heavy reads the real need in hours', () => {
  assert.match(src, /StudyPlan\.need\(true, d\)/);
  const n = 384; assert.strictEqual(String(Math.round(n / 6) / 10), '6.4');
  assert.strictEqual(String(Math.round(480 / 6) / 10), '8');
});
test('B24 follow-up: Heavy points to the smaller day, Really hard opens the 6-hour preview (not the old switch)', () => {
  assert.match(src, /window\.KgMinDay && window\.KgMinDay\.point\(\)/);
  assert.match(src, /window\.KgMinDay \? window\.KgMinDay\.preview\('hard'\) : toFallback\(\)/);
  assert.ok(!/^\s*toFallback\(\); render\(\);/m.test(src));
  assert.match(html, /window\.KgMinDay = \{ rows, plan, html, H, preview, point \}/);
});
test('B17: What\'s new shows the newest 3 lines and folds the rest under "N more"', () => {
  const m = /const TOP = 3;\n  const html = (n => \{[\s\S]*?<\/div>`; \});/.exec(html); assert.ok(m);
  const M = { esc: s => String(s) }, TOP = 3; const f = eval('(' + m[1] + ')');
  const out = f({ t: 'x', items: ['a', 'b', 'c', 'd', 'e'] });
  assert.match(out, /<ul><li>e<\/li><li>d<\/li><li>c<\/li><\/ul><details class="kg-news-more"><summary style="cursor:pointer;margin:.2em 0 .6em">▸ 2 more<\/summary><ul><li>b<\/li><li>a<\/li><\/ul><\/details>/);
  assert.ok(!/details/.test(f({ t: 'x', items: ['a', 'b'] })));
});
