// Ayan's desk on wide screens: the painting keeps its proportions, and the day cards sit closer to the painting's light
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const index = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('landscape: the painting box is as wide as it is tall times 1672/941 (never stretched to the screen width)', () => {
  assert.match(index, /--aw:var\(--fw\);--ah:calc\(var\(--fw\) \* 941 \/ 1672\)/);
  assert.match(index, /--kd-aw:var\(--kd-fw\);/);
  assert.ok(!/--aw:100vw;--ah:calc\(var\(--fw\)/.test(index) && !/--kd-aw:100vw/.test(index), 'no full-width stretch remains');
  assert.match(index, /var\(--kd-zoom,1\)\)\);--aw/, 'fits whole by default');
});

test('day light: deeper parchment cards and a slightly lifted painting; night is untouched', () => {
  const s = index.match(/<style id="kd-calm-style">([\s\S]*?)<\/style>/)[1];
  assert.match(s, /html:not\(\[data-kd-time="night"\]\)\{--g-paper:#ece0d3/);
  assert.match(s, /brightness\(1\.07\)/);
});
