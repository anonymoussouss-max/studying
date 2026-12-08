const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const C = require('../claire/core.js');

// Doubt review (9 Dec 2026), Claire's desk: each finding was checked against the code before it was fixed.
const html = fs.readFileSync(path.join(__dirname, '..', 'claire.html'), 'utf8');
const sess = days => days.map(d => ({ d, min: 30 }));

test('an earned rank is kept when the active-week target goes up later', () => {
  const s = sess(['2026-11-02', '2026-11-03', '2026-11-09', '2026-11-10', '2026-11-16', '2026-11-17']);
  assert.strictEqual(C.cultivation(s, 2).rank, 2);
  assert.strictEqual(C.cultivation(s, 7).rank, 1, 'without the kept rank it would fall');
  const kept = C.cultivation(s, 7, 2);
  assert.strictEqual(kept.rank, 2); assert.strictEqual(kept.name, 'Second Rank'); assert.strictEqual(kept.next, 8);
  assert.match(html, /C\.cultivation\(S\.sessions, S\.routine\.target, S\.rankBest\)/);
});

test('"Step back" never brings back yesterday\'s plan', () => {
  const st = { today: { d: '2026-12-09', blocks: [] }, planHist: [{ d: '2026-12-08', blocks: [] }] };
  assert.strictEqual(C.revert(st), false); assert.strictEqual(st.today.d, '2026-12-09'); assert.strictEqual(st.planHist.length, 1);
  st.planHist.push({ d: '2026-12-09', blocks: [], why: 'earlier' });
  assert.strictEqual(C.revert(st), true); assert.strictEqual(st.today.why, 'earlier');
});

test('broken saved data or a broken backup loads with those parts reset', () => {
  const a = html.indexOf('  const ROUTINE = '), b = html.indexOf('  let S = load();');
  const src = html.slice(a, b).replace(/COURSES/g, '[]').replace(/COLORS/g, "['#000']");
  const { fill } = new Function('localStorage', 'KEY', src + '; return { fill };')({ getItem: () => null }, 'k');
  const s = fill({ v: 1, plan: null, todos: [null, { id: 't', t: 'x', done: true }], today: { d: '2026-12-09' }, planHist: [null, { d: 'x' }] });
  assert.deepStrictEqual([s.plan, s.todos.length, s.today, s.planHist.length, s.todos[0].claimed], [{}, 1, null, 0, true]);
});

test('sharing and hiding changes survive a reload until the room has them; a slipped block keeps who made the plan', () => {
  assert.match(html, /pendPerm = S\.pendPerm && Date\.now\(\) - \(\+S\.pendPermAt \|\| 0\) < PEND_MS \? S\.pendPerm : null/);
  assert.match(html, /S\.pendHide = S\.routine\.hidePresence; S\.pendHideAt = Date\.now\(\); save\(\); desk\(\{ op: 'hide'/);
  // a pending change older than 10 minutes is dropped, so an offline device can't bring back an old choice over a newer one
  assert.match(html, /const PEND_MS = 10 \* 60000;/);
  assert.match(html, /if \(!change\) freshPend\(\);/);
  assert.match(html, /\/\^Ayan\/\.test\(tp\.why \|\| ''\) \? tp\.why : 'moved what slipped to later', !!tp\.auto\);/);
  assert.match(html, /addEventListener\('storage', e => \{ if \(e\.key !== KEY/);
  assert.match(html, /cleardone: \(\) => \{ S\.todos = S\.todos\.filter\(t => !t\.done\); save\(\); render\(\); sharePlan\(\); \}/);
});
