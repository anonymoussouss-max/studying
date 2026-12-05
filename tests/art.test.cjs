const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const PLACES = ['settings', 'company', 'progress', 'practice', 'plan', 'library', 'cabinet', 'table'];
test('every place has its painting for day and night, desktop and phone', () => {
  for (const p of PLACES) for (const l of ['day', 'night']) for (const s of ['desktop', 'phone']) {
    const f = `art/${p}-${l}-${s}.webp`;
    assert.ok(fs.existsSync(path.join(root, f)), f + ' is in the repo');
    assert.ok(html.includes(`url(${f})`), f + ' is used by the page');
  }
});
test('the paintings sit behind the live panels and never catch clicks', () => {
  assert.match(html, /html:has\(>body\.kt-on:not\(\.kt-p-home\)\)::before\{content:"";position:fixed;inset:0;z-index:-1;[^}]*pointer-events:none\}/);
});
test('Study Quarters is the environment: the painting fills the screen at its own proportions, phones get the whole portrait painting', () => {
  assert.match(html, /#kg-scene\.quarters\.kqp-on\{position:fixed!important;inset:0!important/);
  assert.match(html, /--aw:max\(100vw,calc\(100dvh \* 1672 \/ 941\)\);--ah:max\(100dvh,calc\(100vw \* 941 \/ 1672\)\)/);
  assert.match(html, /p: \{ w: 941, h: 1672, vb: '0 0 941 1672'/);
});
