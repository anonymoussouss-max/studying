'use strict';
// Breakthrough cinematics (8 Dec 2026): purely visual. A breakthrough plays once, only after a real stage is recorded; the gallery
// and replays never record or grant anything. Synthetic fixtures only. Run: node --test tests/breakthrough-cinematic.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = html.match(/<script id="kg-breakthrough-script">([\s\S]*?)<\/script>/)[1];

function load() {
  const store = {}, opened = [];
  const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
  const el = () => ({ setAttribute() {}, append() {}, remove() {}, focus() {}, addEventListener() {}, querySelector: () => el(), querySelectorAll: () => [], getContext: () => null, style: {}, dataset: {}, hidden: false });
  const ctx = { localStorage: ls, console, Math, JSON, Number, String, Array, Object, Map, Set, setTimeout,
    document: { createElement: () => { opened.push(1); return el(); }, body: { append() {} }, querySelector: () => null, addEventListener() {}, removeEventListener() {}, activeElement: null, hidden: false },
    addEventListener() {}, removeEventListener() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, innerWidth: 1280, innerHeight: 800, location: { hash: '' }, matchMedia: () => ({ matches: false }) };
  ctx.window = ctx; vm.runInNewContext(src, ctx); return { KB: ctx.KgBreak, store, opened };
}

test('every stage of Ranks 1–5 maps to one breakthrough: 15 minor, 4 major; Rank 1 · Initial and Rank 6+ have none', () => {
  const { KB } = load(), ids = [];
  for (let r = 1; r <= 5; r++) for (const s of ['initial', 'middle', 'upper', 'peak']) ids.push(`r${r}-${s}`);
  const plans = ids.map(KB.plan).filter(Boolean);
  assert.strictEqual(plans.length, 19);
  assert.strictEqual(plans.filter(p => p.major).length, 4);
  assert.deepStrictEqual(plans.filter(p => p.major).map(p => p.to), [4, 8, 12, 16]);
  assert.strictEqual(KB.plan('r1-initial'), null);
  assert.strictEqual(KB.plan('r6-initial'), null);
  assert.strictEqual(KB.label(16), 'Rank 5 · Initial');
});

test('a breakthrough plays once, ever: a second earn of the same stage, a reload or a double click does nothing', () => {
  const { KB, store, opened } = load();
  assert.strictEqual(KB.onEarn('r1-peak'), true, 'first time plays');
  const n = opened.length;
  assert.ok(n > 0);
  const again = load(); Object.assign(again.store, store); // a reload with the same storage
  assert.strictEqual(again.KB.onEarn('r1-peak'), false);
  assert.strictEqual(again.opened.length, 0, 'nothing opened');
  assert.deepStrictEqual(JSON.parse(store['kg-break-seen-v1']), { seen: ['2>3'], last: '2>3' });
});

test('the module only ever writes its own seen key; the gallery and replay never touch progress', () => {
  const writes = [...src.matchAll(/localStorage\.setItem\(([^,]+),/g)].map(m => m[1].trim());
  assert.deepStrictEqual(writes, ['SEEN']);
  const gal = src.slice(src.indexOf('function gallery()'), src.indexOf('window.KgBreak ='));
  assert.ok(!/setItem|claim\(|earn|K\.STORE|MoonLab\.save|\.L\b/.test(gal), 'the gallery has no path to progress');
  const { KB, store } = load();
  KB.preview(15); KB.gallery();
  assert.deepStrictEqual(Object.keys(store), [], 'a preview records nothing');
});

test('the earn action saves the stage first, then asks for the cinematic', () => {
  const line = html.split('\n').findIndex(l => l.includes('M.ACTIONS.rearn = b =>'));
  const body = html.split('\n').slice(line, line + 3).join('\n');
  const save = body.indexOf('localStorage.setItem(K.STORE'), play = body.indexOf('KgBreak.onEarn(g.id)');
  assert.ok(save > 0 && play > save, 'saved before the cinematic');
});

test('sound follows the desk: silent unless its sound is on, never under shh, and at its volume', () => {
  assert.match(src, /if \(!st \|\| !st\.sound\) return 0;/);
  assert.match(src, /'ame-mute-v1'\) === '1'\) return 0/);
  assert.match(src, /L\.cset\.vol/);
  assert.match(src, /prefers-reduced-motion: reduce/);
});
