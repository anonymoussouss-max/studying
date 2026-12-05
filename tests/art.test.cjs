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
