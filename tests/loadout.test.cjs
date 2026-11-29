// Gu loadout: carried Gu, ticked uses, and "carried but rarely used". Evidence only. Run: node --test tests/loadout.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = /<script id="kg-cult-script">([\s\S]*?)<\/script>/.exec(html)[1];
const win = {}; vm.runInNewContext(src, { window: win, Object, Math, String, JSON, Set, Array, Number, Date });
const K = win.KgCult;

test('carry stats: sessions carried, questions answered while carried, ticked uses; skips never count', () => {
  const L = [
    { at: 1, gu: ['a', 'b'], q: [{ gu: 'a', used: ['a', 'b'], v: 'right' }, { gu: 'b', used: ['a'], v: 'wrong' }, { gu: 'a', used: [], v: 'skipped' }] },
    { at: 2, gu: ['a', 'b'], q: [{ gu: 'a', used: ['a'], v: 'right' }, { gu: 's', used: ['s'], v: 'right' }] }];
  const s = JSON.parse(JSON.stringify(K.carryStats(L)));
  assert.deepStrictEqual(s.a, { carried: 2, answered: 4, used: 3, rarely: false });
  assert.deepStrictEqual(s.b, { carried: 2, answered: 4, used: 1, rarely: true }, 'used in a quarter of the questions');
  assert.deepStrictEqual(s.s, { carried: 0, answered: 0, used: 1, rarely: false }, 'a surprise Gu is credited for use, not carrying');
  assert.strictEqual(Object.keys(K.carryStats([])).length, 0);
  assert.strictEqual(K.carryStats([{ at: 1, gu: ['x'], q: [{ gu: 'x', used: [], v: 'wrong' }] }]).x.rarely, false, 'one session is never "rarely"');
});

test('the question writer takes approved skills as focus, and the card is labelled', () => {
  const all = html;
  assert.ok(all.includes('Build the problems on these approved skills'));
  assert.ok(all.includes("M.bankPick && !o.focus"));
  assert.ok(src.includes('otherwise from the chapter name'));
  assert.ok(src.includes('Loadouts are evidence only'));
});
