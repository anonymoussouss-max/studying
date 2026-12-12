'use strict';
// 13 Dec 2026 reliability pass: fixes found by tools/review-new.cjs on a realistic synthetic desk. Synthetic data only.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');

test('a new study day with the page open redraws the page, so the due counts and pinboard are not yesterday\'s', () => {
  const i = html.indexOf('  function tick() {\n    histCache = null;'), body = html.slice(i, i + 900);
  assert.ok(i > 0); assert.match(body, /if \(tickDay && tickDay !== d && !document\.hidden\) \{ tickDay = d; softRender\(\); \} tickDay = d;/);
  assert.ok(body.indexOf('softRender(); } tickDay = d;') < body.indexOf("if (document.hidden || muted() || window.__kgOnBreak) return;"), 'before the early returns (no block at 4 AM)');
});

test('the check after a save sits in push(), right after a successful save (not in pull)', () => {
  const a = html.indexOf('  async function push(force) {'), b = html.indexOf('  async function pull() {'), x = html.indexOf('setTimeout(checkRemote, 5000);');
  assert.ok(a > 0 && a < x && x < b, 'push < check < pull'); assert.ok(html.indexOf("syncMsg = 'Synced at '") < x);
});
