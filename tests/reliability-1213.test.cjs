'use strict';
// 13 Dec 2026 reliability pass: fixes found by tools/review-new.cjs on a realistic synthetic desk. Synthetic data only.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');

test('a new study day with the page open redraws the page, so the due counts and pinboard are not yesterday\'s', () => {
  const i = html.indexOf('  function tick() {\n    histCache = null;'), body = html.slice(i, i + 900);
  assert.ok(i > 0); assert.match(body, /if \(tickDay && tickDay !== d\) \{ tickDay = d; if \(window\.KgDesk\) window\.KgDesk\.now\('day'\); else if \(!document\.hidden\) softRender\(\); \} tickDay = d;/);
  assert.ok(body.indexOf('softRender(); } tickDay = d;') < body.indexOf("if (document.hidden || muted() || window.__kgOnBreak) return;"), 'before the early returns (no block at 4 AM)');
});

test('the check after a save sits in push(), right after a successful save (not in pull)', () => {
  const a = html.indexOf('  async function push(force) {'), b = html.indexOf('  async function pull() {'), x = html.indexOf('setTimeout(checkRemote, 5000);');
  assert.ok(a > 0 && a < x && x < b, 'push < check < pull'); assert.ok(html.indexOf("syncMsg = 'Synced at '") < x);
});

test('the pinboard redraws when Today is shown and its lines have changed since it was drawn', () => {
  for (const w of ["if (ctl) window.__kgTableCtl = (...a) => { const pb = M.onBreak?.() ? '' : pinboard(); drawnPin = pb; return pb + (ctl(...a) || ''); };",
    "const pb = M.onBreak?.() ? '' : pinboard(); if (pb === drawnPin) return false; redraw(); return true;",
    "if (sec === 'today') setTimeout(pinFresh, 60);", "body:has(#kg-news) .kg-nudge,body:has(#kg-one) .kg-nudge{bottom:auto;top:16px}"]) assert.ok(html.includes(w), w);
});

test('cloud save comes a minute after the desk goes quiet, or after 3 minutes of steady changes, whoever saves', () => {
  const src = html.match(/  let seenFp = '', changedAt = 0, dirtySince = 0;\n  function soonTick\(now = Date\.now\(\)\) \{[\s\S]*?return 'wait'; \}/)[0];
  let fp = 'a', pushes = 0; const st = { code: 'c', auto: true, fp: 'a' };
  const soonTick = new Function('sync', 'fingerprint', 'push', 'busy', src + '\nreturn soonTick;')(() => st, () => fp, () => { pushes++; st.fp = fp; }, false);
  assert.strictEqual(soonTick(0), '', 'nothing changed');
  fp = 'b'; assert.strictEqual(soonTick(1000), 'wait'); assert.strictEqual(soonTick(40000), 'wait'); assert.strictEqual(soonTick(61000), 'push', 'quiet for a minute'); assert.strictEqual(pushes, 1);
  // a change every 20 s never goes quiet: it still saves within 3 minutes
  let t = 100000; for (let i = 0; i < 11; i++) { fp = 'c' + i; t += 20000; soonTick(t); } assert.strictEqual(pushes, 2, 'saved after 3 minutes of steady changes');
  st.auto = false; fp = 'z'; assert.strictEqual(soonTick(t + 9e5), '', 'automatic saving off: never');
});

test('mood check-in waits: not after 10 PM and not over another dialog', () => {
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', process.env.KG_INDEX || 'index.html'), 'utf8');
  const late = src.match(/const moodLate = (\(m = nowMin\(\)\) => [^;]+);/);
  assert.ok(late, 'moodLate defined');
  const f = new Function('nowMin', 'return ' + late[1])(() => 0);
  assert.equal(f(21 * 60 + 55), false); assert.equal(f(22 * 60 + 5), true); assert.equal(f(5), true); assert.equal(f(300), false); assert.equal(f(9 * 60 + 30), false);
  assert.match(src, /const moodBusy = \(\) => !!document\.querySelector\('#kg-news,#kg-one,#fy-pop,/);
  assert.match(src, /setTimeout\(\(\) => moodTry\(0\), 4000\);/);
  assert.doesNotMatch(src, /!isNight\(\) && !window\.__kgOnBreak && !window\.StudyPlan\?\.gentleOf\?\.\(L\.sched, today\(\)\)\) openMood\(\); \}, 4000\)/);
});

test('auto-save fingerprint ignores the running session heartbeat', () => {
  const m = html.match(/const fpText = (st => JSON\.stringify\(st\)\.replace\([^\n]+\));\n/);
  assert.ok(m, 'fpText defined');
  const fpText = eval(m[1]);
  const a = { 'ame-habit-v1': JSON.stringify({ active: { id: 's1', lastSeen: 1000, running: true }, sessions: [] }) };
  const b = { 'ame-habit-v1': JSON.stringify({ active: { id: 's1', lastSeen: 31000, running: true }, sessions: [] }) };
  const c = { 'ame-habit-v1': JSON.stringify({ active: { id: 's1', lastSeen: 31000, running: false }, sessions: [] }) };
  assert.equal(fpText(a), fpText(b), 'heartbeat alone is not a change');
  assert.notEqual(fpText(b), fpText(c), 'a real change still is');
  assert.match(html, /const fingerprint = \(\) => \{ const s = fpText\(snapshot\(\)\);/);
});

test('room intro labels each person\'s role as "Your part", not "You first"', () => {
  const u = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8');
  assert.ok(u.includes('<p class="first">👉 <b>Your part:</b> ${esc(mine)}</p>'));
  assert.ok(!u.includes('<b>You first:</b>'));
});

test('review block report: three lines, stronger / still shaky / next dates, from graded questions only (#38)', () => {
  const m = html.match(/  const threeOf = (ws => \{[\s\S]*?\}; \};)\n/); assert.ok(m, 'threeOf defined');
  const skills = [{ id: 'a', name: 'Range of a projectile', next: '2026-12-20' }, { id: 'b', name: 'Relative velocity', next: '2026-12-15' }, { id: 'c', name: 'Unit vectors', next: '' }];
  const C = { V: { confident: { r: 'ok' }, hesitant: { r: 'ok' }, hinted: { r: 'hint' }, guess: { r: 'hint' }, wrong: { r: 'miss' } } };
  const threeOf = new Function('sk', 'C', 'window', 'return ' + m[1])(id => skills.find(s => s.id === id), C, {});
  const r = threeOf({ qs: [{ sk: 'a', v: 'confident' }, { sk: 'b', v: 'hesitant' }, { sk: 'b', v: 'hinted' }, { sk: 'c', v: 'wrong' }, { sk: 'a', v: '' }, { sk: 'c', v: 'confident', skipped: true }] });
  assert.deepStrictEqual(r.stronger, ['Range of a projectile']);
  assert.deepStrictEqual(r.shaky, ['Relative velocity', 'Unit vectors'], 'any hinted or wrong answer this block keeps it shaky');
  assert.deepStrictEqual(r.next, [{ n: 'Relative velocity', d: '2026-12-15' }, { n: 'Range of a projectile', d: '2026-12-20' }]);
  assert.ok(html.includes('    try { rep.three = threeOf(ws); } catch (x) {}'));
  assert.ok(html.includes('<li><b>Still shaky:</b>'));
});
