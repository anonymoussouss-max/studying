const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// 8 Dec 2026: three Lec 19 slides stacked in one screenshot were shrunk whole to 1400 px, and Iroha could read only the title.
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = html.match(/const stripsFor = \(w, h\) => [^;]+;/)[0];
const stripsFor = eval(src.replace('const stripsFor = ', ''));

test('a tall picture goes as up to three readable strips; an ordinary one stays whole', () => {
  assert.strictEqual(stripsFor(1600, 900), 1, 'a landscape slide');
  assert.strictEqual(stripsFor(1080, 1440), 1, 'a phone photo of a page');
  assert.strictEqual(stripsFor(1000, 3000), 3, 'three slides stacked');
  assert.strictEqual(stripsFor(1000, 2000), 2);
  assert.strictEqual(stripsFor(800, 9000), 3, 'never more than the backend takes');
  assert.match(html, /return n === 1 \? out\[0\] : out;/);
  assert.match(html, /it comes as \$\{image\.length\} strips, top to bottom/);
});
