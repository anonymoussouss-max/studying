// Killer moves: unlock when every ingredient Gu is at the minimum level; clearing needs 2 of 3. Run: node --test tests/moves.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = /<script id="kg-cult-script">([\s\S]*?)<\/script>/.exec(html)[1];
const win = {}; vm.runInNewContext(src, { window: win, Object, Math, String, JSON, Set, Array, Number, Date });
const K = win.KgCult;
const gu = (name, acq, level) => ({ key: 'x:' + name, name, acq, level });
const V = list => ({ subjects: { physics: { gu: list } } });

test('about 12 proposed moves, 2-3 known ingredients each, unique ids', () => {
  assert.ok(K.MOVES.length >= 12);
  assert.strictEqual(new Set(K.MOVES.map(m => m.id)).size, K.MOVES.length);
  for (const m of K.MOVES) { assert.ok(m.ing.length >= 2 && m.ing.length <= 3, m.id); for (const i of m.ing) assert.ok(i in K.RANK, m.id + ': ' + i); }
  assert.strictEqual(K.MOVES_APPROVED.size, K.MOVES.length, 'all 12 approved as is, 29 Nov 2026');
});

test('unlock: every ingredient obtained and at Learning or higher; cleared is kept', () => {
  const m = K.MOVES.find(x => x.id === 'banked-curve');
  assert.strictEqual(K.moveState(V([gu('Circular Motion', 'obtained', 'learning'), gu('Laws of Motion', 'obtained', 'obtained')]), m).state, 'locked', 'Laws of Motion only obtained');
  assert.strictEqual(K.moveState(V([gu('Circular Motion', 'obtained', 'proof'), gu('Laws of Motion', 'obtained', 'learning')]), m).state, 'unlocked');
  assert.strictEqual(K.moveState(V([gu('Circular Motion', 'scope-unverified', 'none')]), m).need[1].level, 'not catalogued');
  assert.strictEqual(K.moveState(V([]), m, { 'banked-curve': { at: 1 } }).state, 'cleared', 'a cleared move never relocks');
});

test('clearing needs 2 of 3 right', () => {
  assert.strictEqual(K.movePassed(['right', 'wrong', 'right']), true);
  assert.strictEqual(K.movePassed(['right', 'wrong', 'wrong']), false);
  assert.strictEqual(K.movePassed([]), false);
  assert.ok(src.includes('a failed challenge is never counted as a miss'));
});
