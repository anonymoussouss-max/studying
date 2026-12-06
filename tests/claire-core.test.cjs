const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const Cat = require('../claire/gu-catalogue.js'), C = require('../claire/core.js');
const claire = fs.readFileSync(path.join(root, 'claire.html'), 'utf8');

test('the catalogue has 100 different Gu, 20 to a rank, with stable ids and art names', () => {
  assert.strictEqual(Cat.GU.length, 100);
  assert.strictEqual(new Set(Cat.GU.map(g => g.name)).size, 100);
  Cat.GU.forEach((g, i) => {
    assert.strictEqual(g.n, i + 1); assert.strictEqual(g.id, 'c' + String(i + 1).padStart(3, '0'));
    assert.strictEqual(g.rank, Math.floor(i / 20) + 1);
    assert.match(g.slug, /^\d{3}-[a-z0-9-]+$/); assert.ok(g.task && g.look && g.power && g.kinds.length, g.name);
  });
  assert.strictEqual(Cat.byId('c001').slug, '001-first-wick');
  assert.strictEqual(Cat.byId('c100').name, 'Twin Horizon Gu');
});

test('cultivation counts active weeks (2+ days by default), never streaks, and never takes a rank away', () => {
  const s = d => ({ d, min: 20 });
  // week of 2 Nov: 2 days (active); week of 9 Nov: 1 day (quiet); week of 16 Nov: 3 days (active)
  const sessions = [s('2026-11-02'), s('2026-11-04'), s('2026-11-04'), s('2026-11-10'), s('2026-11-16'), s('2026-11-17'), s('2026-11-18')];
  let c = C.cultivation(sessions);
  assert.strictEqual(c.active, 2); assert.strictEqual(c.rank, 1); assert.strictEqual(c.toNext, 1);
  assert.strictEqual(C.cultivation(sessions, 1).active, 3, 'her own target counts');
  assert.strictEqual(C.cultivation(sessions, 3).active, 1);
  // ranks at 3, 8, 16 and 28 active weeks
  const many = n => Array.from({ length: n }, (_, i) => [s(C.addDays('2025-01-06', i * 14)), s(C.addDays('2025-01-07', i * 14))]).flat();
  assert.deepStrictEqual([2, 3, 8, 16, 28, 40].map(n => C.cultivation(many(n)).rank), [1, 2, 3, 4, 5, 5]);
  assert.strictEqual(C.cultivation(many(40)).next, null);
});

test('a task lays a Gu egg in catalogue order: same tasks, same Gu, no duplicates; First Wick only from a ten-minute start', () => {
  const S = { gu: {}, todos: [] };
  const a = C.pickGu(S, 'read', 1); assert.strictEqual(a, 'c002', 'Bookmark Gu for a small reading task');
  S.todos.push({ id: 't1', egg: a, kind: 'read', size: 1 });
  const b = C.pickGu(S, 'read', 1); assert.notStrictEqual(b, a, 'a waiting egg is not laid twice'); assert.strictEqual(b, 'c009');
  assert.strictEqual(C.pickGu({ gu: {}, todos: [] }, 'read', 1), 'c002', 'deterministic');
  assert.strictEqual(C.pickGu({ gu: {}, todos: [] }, 'start', 1), 'c008', 'First Wick is never laid by a task');
  assert.strictEqual(Cat.byId(C.pickGu({ gu: {}, todos: [] }, 'exam', 4)).rank, 4);
  // everything taken: nothing left to lay
  const all = { gu: Object.fromEntries(Cat.GU.map(g => [g.id, { stage: 1, feed: 0 }])), todos: [] };
  assert.strictEqual(C.pickGu(all, 'read', 1), null);
});

test('finishing a task awakens its egg; matching tasks then refine (3) and ascend (8) a Gu; un-ticking puts back only an untouched Gu', () => {
  const S = { gu: {}, todos: [] };
  const t = { id: 't', egg: 'c002', kind: 'read', size: 1 };
  assert.strictEqual(C.finishTask(S, t, '2026-12-01').awoke, 'c002');
  assert.deepStrictEqual(S.gu.c002, { got: '2026-12-01', feed: 0, stage: 1, task: 't', size: 1, cond: 'task' }, 'a discovery record: which task, what size, how it was found');
  C.unfinishTask(S, t); assert.ok(!S.gu.c002, 'un-ticking straight away undoes it');
  C.finishTask(S, t);
  const r = [];
  for (let i = 0; i < 8; i++) r.push(C.finishTask(S, { kind: 'read' }).rose);
  assert.strictEqual(r[2], 'refined'); assert.strictEqual(r[7], 'ascended'); assert.strictEqual(S.gu.c002.stage, 3);
  assert.strictEqual(C.finishTask(S, { kind: 'read' }).fed, null, 'an ascended Gu needs no more');
  assert.strictEqual(C.finishTask({ gu: {} }, { kind: 'start', egg: 'c001' }).awoke, 'c001');
});

test('shelf (game loadout) compartments open at 1, 5, 15 and 30 Gu', () => {
  assert.deepStrictEqual([0, 1, 4, 5, 14, 15, 29, 30, 100].map(C.slots), [0, 1, 1, 2, 2, 3, 3, 4, 4]);
});

test('the day planner: due first, in her mode\'s blocks, after now, never past the window\'s end', () => {
  const S = { routine: { start: 600, end: 720, mode: 'pomodoro' }, todos: [
    { id: 'a', t: 'Essay', size: 2, due: '2026-12-20' }, { id: 'b', t: 'Practical', size: 1, due: '2026-12-08' }, { id: 'c', t: 'Done', size: 1, done: true }] };
  const p = C.planDay(S, 603, { today: '2026-12-07' });
  const work = p.blocks.filter(b => !b.rest);
  assert.strictEqual(work[0].id, 'b', 'earliest due first');
  assert.strictEqual(work[0].from, 605, 'starts from now, on a 5-minute mark');
  assert.ok(work.every(b => b.to - b.from <= 25), '25-minute blocks');
  assert.ok(p.blocks.every(b => b.to <= 720), 'nothing after the window');
  assert.ok(!p.blocks.some(b => b.id === 'c'));
  const late = C.planDay(S, 700, { today: '2026-12-07' });
  assert.ok(late.later.length >= 1, 'what doesn\'t fit goes to tomorrow');
  // the history keeps every earlier plan, and revert steps back
  const H = {}; C.keep(H, { blocks: [1] }, 'one'); C.keep(H, { blocks: [2] }, 'two');
  assert.deepStrictEqual(H.today.blocks, [2]); assert.ok(C.revert(H)); assert.deepStrictEqual(H.today.blocks, [1]); assert.ok(!C.revert(H));
});

test('Claire\'s desk loads the catalogue and rules, begins with ten minutes, and keeps the shelf inside the cabinet', () => {
  assert.ok(claire.indexOf('src="claire/gu-catalogue.js"') < claire.indexOf('src="claire/core.js"'));
  assert.ok(claire.indexOf('src="claire/core.js"') < claire.indexOf('id="cd-script"'));
  assert.match(claire, /Begin with ten minutes/);
  // one egg and one creature picture per Gu, cut from the sheets; the later stages are drawn over the creature
  assert.match(claire, /art\/claire\/gu\/\$\{stage \? 'creature' : 'egg'\}\/\$\{g\.slug\}\.webp/);
  assert.match(claire, /\.cd-gu\.st3::after/);
  const shelf = JSON.parse(claire.match(/const SHELF = (\[[\s\S]*?\]\]);/)[1]);
  assert.strictEqual(shelf.length, 4);
  for (const [x, y, w, h] of shelf) assert.ok(x >= 50 && y >= 190 && x + w <= 385 && y + h <= 680, 'inside the display cabinet');
  assert.ok(!/streak/i.test(fs.readFileSync(path.join(root, 'claire', 'core.js'), 'utf8').replace(/No streaks/g, '')));
});
