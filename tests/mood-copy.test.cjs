'use strict';
// B24 (13 Dec 2026): the mood check-in never promises an "8-hour plan" (a short day does not shrink the plan), and Heavy shows the real 80% number.
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(process.env.KG_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8');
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
