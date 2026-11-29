// Teaching the Gu's chapter: a skill counts as covered only with an exact quote from your writing. Run: node --test tests/teach.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = /<script id="kg-cult-script">([\s\S]*?)<\/script>/.exec(html)[1];
const win = {}; vm.runInNewContext(src, { window: win, Object, Math, String, JSON, Set, Array, Number, Date });
const K = win.KgCult;
const SK = [{ id: 's1', name: 'Resolving into components' }, { id: 's2', name: 'Dot product' }, { id: 's3', name: 'Cross product' }, { id: 's4', name: 'Unit vectors' }];
const TEXT = 'A vector can be split into components along x and y using cos and sin.\nThe dot product   gives |a||b| cos theta.';

test('verdicts need an exact quote from the writing; unbacked claims count as missing', () => {
  const r = JSON.parse(JSON.stringify(K.teachResult(SK, [
    { id: 's1', verdict: 'covered', quote: 'split into components along x and y' },
    { id: 's2', verdict: 'partly', quote: 'The dot product gives |a||b| cos theta' }, // whitespace differs: still backed
    { id: 's3', verdict: 'covered', quote: 'the cross product is perpendicular' },  // not in the text
    { id: 's4', verdict: 'covered', quote: 'cos' }], TEXT)));                        // too short to show anything
  assert.deepStrictEqual(r.covered, ['s1']); assert.deepStrictEqual(r.partly, ['s2']);
  assert.deepStrictEqual(r.missing, ['s3', 's4']); assert.deepStrictEqual(r.unbacked, ['s3', 's4']);
  assert.strictEqual(K.teachResult(SK, [], TEXT).missing.length, 4, 'no verdict = missing');
});

test('teaching opens only for a refined Gu with an approved skill list', () => {
  const ok = { acq: 'obtained', level: 'learning' }, sk = { status: 'approved', list: SK };
  assert.strictEqual(K.canTeach(ok, sk), true);
  assert.strictEqual(K.canTeach({ acq: 'obtained', level: 'obtained' }, sk), false);
  assert.strictEqual(K.canTeach(ok, { status: 'draft', list: SK }), false);
  assert.strictEqual(K.canTeach(ok, { status: 'approved', list: [] }), false);
  assert.ok(src.includes('never counts as independent proof'));
});
