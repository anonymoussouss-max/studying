// Both desks: the painting covers the screen in its true proportions (cropped, never stretched, no blurred wings),
// the live objects use the same frame, and the day cards are quiet parchment with dark ink
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), claire = fs.readFileSync(path.join(root, 'claire.html'), 'utf8');

test('Kaguya Desk: one aspect-correct plane covers the screen, and the Gu/objects layer shares it', () => {
  assert.match(index, /--kd-aw:max\(100vw,calc\(100dvh \* 1672 \/ 941\)\);\s*--kd-ah:calc\(var\(--kd-aw\) \* 941 \/ 1672\);/);
  assert.match(index, /\.kq-stage\.kqp-painted\.kqp-painted\{\s*--aw:var\(--kd-aw\);--ah:var\(--kd-ah\);/);
  assert.match(index, /#kd-spots:is\(\.kd-dt,\.kd-ph\)\{\s*width:var\(--kd-aw\);height:var\(--kd-ah\);/);
  assert.ok(!/--kd-aw:100vw|--aw:100vw;--ah:calc\(var\(--fw\)/.test(index), 'never stretched to the screen width');
});

test('Claire\'s Desk: the same, and no blurred copy behind it', () => {
  assert.match(claire, /#cd-stage\{[^}]*--w:max\(100vw,calc\(100dvh \* 1920 \/ 1080\)\);--h:calc\(var\(--w\) \* 1080 \/ 1920\)/);
  assert.ok(!/blur\(22px\)/.test(claire), 'no blurred wings');
});

test('day cards: quiet parchment with dark ink (above 6:1); night keeps its dark theme', () => {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  const L = h => { const [r, g, b] = hex(h); return .2126 * r + .7152 * g + .0722 * b; }, ratio = (a, b) => (Math.max(L(a), L(b)) + .05) / (Math.min(L(a), L(b)) + .05);
  const day = (index.match(/<style id="kd-calm-style">[\s\S]*?html:not\(\[data-kd-time="night"\]\):has\(>body\.kt-on\)\{([^}]*)\}/) || [])[1] || '';
  const k = day.match(/--g-paper:(#[0-9a-f]{6})/i), ki = day.match(/--g-ink:(#[0-9a-f]{6})/i), km = day.match(/--g-muted:(#[0-9a-f]{6})/i);
  assert.ok(k && ki && km); assert.ok(ratio(k[1], ki[1]) > 6 && ratio(k[1], km[1]) > 4.5, 'Kaguya Desk day ink and muted text on paper');
  const c = claire.match(/html\[data-time=day\]\{--ink:(#[0-9a-f]{6});--ink2:#[0-9a-f]{6};--panel:(#[0-9a-f]{6})/i);
  assert.ok(c); assert.ok(ratio(c[1], c[2]) > 6, 'Claire\'s Desk day ink on panel');
  assert.match(index, /html\[data-kd-time="night"\]\{--g-scheme:dark;/);
});
