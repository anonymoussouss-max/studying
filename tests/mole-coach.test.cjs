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
  tap('lesson', 0);
  answer('0'); tap('help'); tap('next'); tap('pause');
  const copy = setup(JSON.parse(JSON.stringify(L)));
  assert.match(copy.html(), /STEP 2 OF 2/);
  copy.solve([3]);
  assert.equal(copy.L.subjFocus.streak, 3);
  assert.equal(copy.L.attempts.length, 0);
});
test('fresh learners start with units and can work through the first lecture before molar mass', () => {
  const { html, tap, solve, L } = setup();
  assert.match(html(), /What are we measuring/);
  assert.doesNotMatch(html(), /data-f="mcanswer"/);
  tap('choice', 0);
  assert.match(html(), /Look at the unit/);
  for (const v of [1, 2, 0]) { tap('choice', v); tap('next'); }
  assert.ok(L.moleCoach.completed[5]);
  assert.match(html(), /Next · A dozen, then a mole/);
  tap('lesson', 6); solve([24, 2, 2]);
  tap('lesson', 7); solve([1, 4, 2]);
  tap('lesson', 8); solve([10, 42, 7]);
});
test('first worked examples use consistent quantities across the lecture sequence', () => {
  const { tap, solve, html } = setup();
  const key = {
    9: [2,2,2], 10: [2,18,11.11], 11: ['1/2',3], 12: [1,10.8],
    13: [80,1080,10.8], 14: [1,0.5,0], 15: [300,24.6,24.6,1], 16: [296,29.6],
    17: [6,2,3,0], 18: [2,1,1,2], 19: [50,40], 20: [2,3,1,2],
    21: [44,4.8,80], 22: [6,2], 23: [2,4,2,2],
    24: [393000,1,4.37], 25: [2,1.25], 26: [0.2,4,12],
    27: [12,4], 28: [760,0.82,'1/30'], 29: [0.05,44]
  };
  for (const [i, values] of Object.entries(key)) { tap('lesson', i); solve(values); }
  tap('lesson', 3); assert.match(html(), /Lecture 6 · Board at 44:43/);
  tap('lesson', 4); assert.match(html(), /Lecture 6 · Board at 52:42/);
});
test('all guided variations have complete worked solutions and repeat without a score gate', () => {
  const { tap, html } = setup();
  const lessonIds = Array.from(html().matchAll(/data-a="mclesson" data-v="(\d+)"/g), m => Number(m[1]));
  assert.equal(new Set(lessonIds).size, 30);
  for (const i of lessonIds) {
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
