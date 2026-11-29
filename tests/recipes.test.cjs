// Gu recipes: proposed prerequisite chapters; a weak ingredient is a suggestion, never a block. Run: node --test tests/recipes.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = /<script id="kg-cult-script">([\s\S]*?)<\/script>/.exec(html)[1];
const win = {}; vm.runInNewContext(src, { window: win, Object, Math, String, JSON, Set, Array, Number, Date });
const K = win.KgCult;
const gu = (name, acq, level, done = 1) => ({ key: 'x:' + name, name, acq, level, done });
const V = list => ({ subjects: { physics: { gu: list } } });

test('every recipe names known Class 11 chapters, never itself, and is approved', () => {
  for (const [ch, ing] of Object.entries(K.RECIPES)) {
    assert.ok(ch in K.RANK, 'chapter ' + ch);
    for (const i of ing) { assert.ok(i in K.RANK, ch + ' <- ' + i); assert.notStrictEqual(i, ch); }
  }
  assert.deepStrictEqual([...K.RECIPES['Motion in a Plane']], ['Vectors', 'Motion in a Straight Line']);
  assert.deepStrictEqual([...K.RECIPES['Rotational Motion']], ['Laws of Motion', 'Centre of Mass', 'Vectors']);
  assert.deepStrictEqual([...K.RECIPES['Ionic Equilibrium']], ['Chemical Equilibrium']);
  assert.strictEqual(K.RECIPES_APPROVED.size, Object.keys(K.RECIPES).length, 'all approved as is, 29 Nov 2026');
});

test('weak = not obtained, or below Learning when the chapter is Rank 3+; uncatalogued is never weak', () => {
  const plane = gu('Motion in a Plane', 'not-obtained', 'none'); // Rank 3
  let v = V([plane, gu('Vectors', 'obtained', 'obtained'), gu('Motion in a Straight Line', 'obtained', 'learning')]);
  let ing = K.ingredientsOf(v, plane);
  assert.deepStrictEqual([...ing.map(i => i.weak)], [true, false], 'Vectors obtained but not Learning under a Rank 3 chapter');
  v = V([gu('Motion in a Plane', 'obtained', 'obtained'), gu('Vectors', 'scope-unverified', 'none')]);
  ing = K.ingredientsOf(v, v.subjects.physics.gu[0]);
  assert.strictEqual(ing[0].why, 'not obtained yet'); assert.strictEqual(ing[1].state, 'not catalogued'); assert.strictEqual(ing[1].weak, false);
  const errors = gu('Errors', 'obtained', 'obtained'); // Rank 1: obtained is enough
  assert.strictEqual(K.ingredientsOf(V([errors, gu('Units and Dimensions', 'obtained', 'obtained')]), errors)[0].weak, false);
});

test('weak links list only chapters you have started', () => {
  const v = V([gu('Motion in a Plane', 'not-obtained', 'none', 3), gu('Laws of Motion', 'not-obtained', 'none', 0), gu('Vectors', 'not-obtained', 'none', 0), gu('Motion in a Straight Line', 'obtained', 'learning')]);
  const w = K.weakLinks(v);
  assert.deepStrictEqual([...w.map(r => r.g.name)], ['Motion in a Plane']);
  assert.deepStrictEqual([...w[0].weak.map(i => i.name)], ['Vectors']);
});
