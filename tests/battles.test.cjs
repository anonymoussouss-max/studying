// Mock battle reports: proposed Gu from the question's chapter; "held" at 70%. Run: node --test tests/battles.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = /<script id="kg-cult-script">([\s\S]*?)<\/script>/.exec(html)[1];
const win = {}; vm.runInNewContext(src, { window: win, Object, Math, String, JSON, Set, Array, Number, Date });
const K = win.KgCult;

test('a question is proposed to the Gu whose chapter links include its syllabus chapter', () => {
  assert.strictEqual(K.guForChapter('p-vectors'), 'Vectors');
  assert.strictEqual(K.guForChapter('p-relative-motion'), 'Motion in a Plane');
  assert.strictEqual(K.guForChapter('no-such-chapter'), '');
});

test('battle summary: right/wrong/blank per Gu; held at 70% right; untagged rows ignored', () => {
  const rows = [{ gu: 'a', v: 'right' }, { gu: 'a', v: 'right' }, { gu: 'a', v: 'right' }, { gu: 'a', v: 'wrong' },
    { gu: 'b', v: 'right' }, { gu: 'b', v: 'blank' }, { gu: '', v: 'wrong' }];
  const s = JSON.parse(JSON.stringify(K.battleSummary(rows)));
  assert.deepStrictEqual(s.a, { right: 3, wrong: 1, blank: 0, n: 4, held: true }, '75%');
  assert.deepStrictEqual(s.b, { right: 1, wrong: 0, blank: 1, n: 2, held: false }, 'a skip is not a hold');
  assert.strictEqual(Object.keys(s).length, 2);
});

test('mock record adds up across battles', () => {
  const b = [{ rows: [{ gu: 'a', v: 'right' }, { gu: 'a', v: 'wrong' }] }, { rows: [{ gu: 'a', v: 'right' }, { gu: 'c', v: 'right' }] }];
  assert.deepStrictEqual([...K.mockRecord(b, 'a')], [2, 3]);
  assert.deepStrictEqual([...K.mockRecord([], 'a')], [0, 0]);
  assert.ok(src.includes('A report is evidence only'));
});
