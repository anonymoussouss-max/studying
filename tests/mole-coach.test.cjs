const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../universe/mole-coach.js'), 'utf8');
function setup(L = {}) {
  const window = {};
  vm.runInNewContext(source, { window });
  const M = { L, ACTIONS: {}, FORMS: {}, save() {} };
  const coach = window.KgMoleCoach(M, () => {});
  const tap = (key, v) => M.ACTIONS['mc' + key]({ dataset: { v } });
  const answer = value => M.FORMS.mcanswer({ value });
  const solve = values => {
    for (const v of values) {
      answer(v);
      assert.equal(L.moleCoach.solved, true, coach.render());
      tap('next');
    }
    assert.match(coach.render(), /whole problem/);
  };
  tap('open');
  return { L, tap, answer, solve, html: coach.render };
}
test('coach accepts fractions, catches inverted gas ratios and can return to the same problem from solo mode', () => {
  const { tap, answer, solve, html, L } = setup();
  tap('lesson', 3);
  answer(327);
  assert.match(html(), /still Celsius/);
  answer(600); tap('next'); answer(4); tap('next');
  answer(6);
  assert.match(html(), /flipped/);
  solve(['8/3', 326.67]);
  tap('solo');
  const variant = L.moleCoach.variant;
  answer('1/0');
  assert.match(html(), /fraction/);
  tap('guide');
  assert.equal(L.moleCoach.variant, variant);
  assert.match(html(), /STEP 1 OF 4/);
});
test('neutralisation keeps units and rounds up only at the last step', () => {
  const { tap, solve, answer, L } = setup();
  tap('lesson', 4);
  solve([9.125, 0.25, 0.125, 0.87, 0.015, 9]);
  tap('solo');
  answer(15);
  assert.equal(L.moleCoach.worked.length, 6);
});
test('worked steps survive a pause without changing a hard session or adding misses', () => {
  const { tap, answer, L } = setup({ subjFocus: { streak: 3 }, attempts: [] });
  answer('0'); tap('help'); tap('next'); tap('pause');
  const copy = setup(JSON.parse(JSON.stringify(L)));
  assert.match(copy.html(), /STEP 2 OF 2/);
  copy.solve([3]);
  assert.equal(copy.L.subjFocus.streak, 3);
  assert.equal(copy.L.attempts.length, 0);
});
test('all guided variations have complete worked solutions and repeat without a score gate', () => {
  const { tap, html } = setup();
  for (let i = 0; i < 5; i++) {
    tap('lesson', i);
    for (let j = 0; j < 140; j++) {
      for (let n = 0; n < 6 && html().includes('STEP '); n++) {
        tap('help'); tap('help'); tap('next');
      }
      assert.match(html(), /whole problem/);
      assert.doesNotMatch(html(), /NaN|undefined|Infinity/);
      tap('again');
    }
  }
});
