'use strict';
// (13 Dec 2026) the desk bus: one change redraws every other registered view once; hidden or busy views wait and are redrawn later; no loops.
const test = require('node:test'), assert = require('node:assert'), vm = require('vm'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(process.env.KG_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8');
const m = /<script id="kg-deskbus-script">([\s\S]*?)<\/script>/.exec(html);
function load() {
  const L = {}, timers = [];
  const doc = { hidden: false, addEventListener: (k, f) => (L[k] = L[k] || []).push(f) };
  const ctx = { window: {}, document: doc, setTimeout: (f) => { timers.push(f); return timers.length; }, clearTimeout: () => {}, dispatchEvent: () => {}, CustomEvent: function () {} };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(m[1], ctx);
  const tick = () => { while (timers.length) timers.shift()(); };
  return { B: ctx.KgDesk, doc, L, tick };
}
const el = on => () => ({ isConnected: true, getClientRects: () => (on() ? [1] : []) });
test('bus script exists', () => assert.ok(m));
test('a change redraws the other views, not the source, once per burst', () => {
  const { B, tick } = load(); const n = { lab: 0, habit: 0, sun: 0 };
  for (const k of Object.keys(n)) B.view(k, () => { n[k]++; return true; }, el(() => true));
  B.changed('lab'); B.changed('lab'); tick();
  assert.deepStrictEqual(n, { lab: 0, habit: 1, sun: 1 });
  B.now('day'); assert.deepStrictEqual(n, { lab: 1, habit: 2, sun: 2 });
});
test('a view that is typing or hidden is stale, then redrawn on focusout', () => {
  const { B, L, tick } = load(); let typing = true, shown = false, a = 0, b = 0;
  B.view('lab', () => { if (typing) return false; a++; return true; }, el(() => true));
  B.view('habit', () => { b++; return true; }, el(() => shown));
  B.now('day'); assert.strictEqual(JSON.stringify(B.stale().sort()), '["habit","lab"]'); assert.strictEqual(a + b, 0);
  typing = false; shown = true; L.focusout[0](); tick();
  assert.strictEqual(a, 1); assert.strictEqual(b, 1); assert.strictEqual(B.stale().length, 0);
});
test('a redraw that changes the desk again does not start another round', () => {
  const { B, tick } = load(); let n = 0;
  B.view('lab', () => { n++; B.changed('lab'); B.now('lab'); return true; }, el(() => true));
  B.view('habit', () => { B.changed('habit'); return true; }, el(() => true));
  B.now('day'); tick(); assert.strictEqual(n, 1);
});
test('navigation without a click (hashchange, popstate, programmatic MoonLab.show) redraws stale views', () => {
  const L = {}, timers = [], W = {};
  const doc = { hidden: false, addEventListener: (k, f) => (L[k] = L[k] || []).push(f) };
  let showCalls = 0;
  const ctx = { window: {}, document: doc, setTimeout: (f) => { timers.push(f); return timers.length; }, clearTimeout: () => {}, dispatchEvent: () => {}, CustomEvent: function () {} };
  ctx.window = ctx; ctx.MoonLab = { show: () => { showCalls++; } }; ctx.addEventListener = (k, f) => (W[k] = W[k] || []).push(f);
  vm.createContext(ctx); vm.runInContext(m[1], ctx);
  const tick = () => { while (timers.length) timers.shift()(); };
  let a = 0, shown = false, typing = false;
  ctx.KgDesk.view('lab', () => { if (typing) return false; a++; return true; }, () => ({ isConnected: true, getClientRects: () => (shown ? [1] : []) }));
  const stale = () => JSON.stringify(ctx.KgDesk.stale());
  ctx.KgDesk.now('day'); assert.strictEqual(stale(), '["lab"]');
  shown = true;
  ctx.MoonLab.show('study', 'practice'); tick();
  assert.strictEqual(showCalls, 1); assert.strictEqual(a, 1); assert.strictEqual(stale(), '[]');
  typing = true; ctx.KgDesk.now('day'); assert.strictEqual(stale(), '["lab"]');
  typing = false; W.hashchange[0](); tick(); assert.strictEqual(a, 2); assert.strictEqual(stale(), '[]');
  typing = true; ctx.KgDesk.now('day'); typing = false; W.popstate[0](); tick(); assert.strictEqual(a, 3); assert.strictEqual(stale(), '[]');
});
test('the 4 AM tick and the Moon Lab save go through the bus', () => {
  assert.match(html, /if \(tickDay && tickDay !== d\) \{ tickDay = d; if \(window\.KgDesk\) window\.KgDesk\.now\('day'\)/);
  assert.match(html, /localStorage\.setItem\(LK, JSON\.stringify\(L\)\); window\.KgDesk\?\.changed\('lab'\)/);
});
