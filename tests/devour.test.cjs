// Mistake devouring: re-solve a past mistake without the reference answer; only a pass feeds it to an obtained Gu, as evidence only.
// Synthetic records only; no model calls. Run: node --test tests/devour.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const csrc = html.match(/<script id="kg-courses-script">([\s\S]*?)<\/script>/)[1];
const C = (() => { const ctx = { window: {}, localStorage: { getItem: () => null, setItem() {} } }; ctx.globalThis = ctx; vm.runInNewContext(csrc, ctx); return ctx.window.KgCourses; })();
const gsrc = /<script id="kg-cult-script">([\s\S]*?)<\/script>/.exec(html)[1];
const mem = {}, ls = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
const win = { MoonLab: { L: { medals: {}, syl: { courses: {
  m11: { subj: 'maths', cls: 11, chapters: [['Quadratic Equations', 2], ['Sets', 2]], done: [2, 1] },
  p11: { subj: 'physics', cls: 11, chapters: [['Vectors', 1], ['Motion in a Straight Line', 1]], done: [1, 1] } } } } } };
vm.runInNewContext(gsrc, { window: win, localStorage: ls, Object, Math, String, JSON, Set, Array, Number, Date });
const G = win.KgCult;
const verified = n => ({ status: 'verified', items: Array.from({ length: n }, (_, i) => ({ id: 'i' + i, kind: 'dpp', label: 'Q' + i, status: 'confirmed', attempt: { how: 'independent', note: 'solved it' } })) });
mem['kg-cult-v1'] = JSON.stringify({ v: 1, inv: { 'm11:Quadratic Equations': verified(1), 'p11:Vectors': verified(1), 'p11:Motion in a Straight Line': verified(1) }, skills: {}, legacy: {}, catalog: {}, ev: [], log: [] });

test('a mistake id is its assessment key plus the attempt time', () => {
  assert.strictEqual(C.mistakeId({ key: 'stars#2:Orbits', at: 123 }), 'stars#2:Orbits@123');
});

test('choices: only obtained Gu, matching subject first, suggested by chapter name', () => {
  const v = win.KgGuFeed.view();
  const ph = C.devourChoices(v, 'physics', 'Orbits · resolve the vectors into components');
  assert.deepStrictEqual([...ph.map(g => g.key)], ['p11:Vectors', 'p11:Motion in a Straight Line'], 'name match first; maths and unobtained Gu left out');
  assert.ok(ph[0].fit > 0 && ph[1].fit === 0);
  assert.deepStrictEqual([...C.devourChoices(v, "maths", "anything").map(g => g.key)], ['m11:Quadratic Equations'], 'Sets is not obtained (lectures left)');
  assert.strictEqual(C.devourChoices(v, 'other', 'x').length, 3, 'a course without a JEE subject may feed any obtained Gu');
  assert.strictEqual(C.devourChoices(null, "maths", "x").length, 0);
});

test('only a pass devours; a fail, an unreadable grade or no Gu changes nothing', () => {
  const x = { q: 'Why do comets have tails?', where: 'Astronomy · Comets' };
  assert.strictEqual(C.devourRecord({ v: 'fail', info: {} }, 'p11:Vectors', 1, x), null);
  assert.strictEqual(C.devourRecord(null, 'p11:Vectors', 1, x), null);
  assert.strictEqual(C.devourRecord({ v: 'pass', info: {} }, '', 1, x), null);
  const r = C.devourRecord({ v: 'pass', info: { by: 'model-x', score: [7, 8] } }, 'p11:Vectors', 5, x);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(r)), { gu: 'p11:Vectors', at: 5, by: 'model-x', score: [7, 8], q: x.q, where: x.where });
});

test('the cultivation hook adds a devoured record once, only for an obtained Gu, and never changes level or share', () => {
  const before = JSON.stringify(G.cultivation(win.MoonLab.L, null, G.readStore(ls)).subjects);
  assert.strictEqual(win.KgGuFeed.devour('a@1', { gu: 'm11:Sets', at: 1 }), false, 'Sets is not obtained');
  assert.strictEqual(win.KgGuFeed.devour('a@1', { gu: 'p11:Vectors', at: 1, q: 'q1' }), true);
  assert.strictEqual(win.KgGuFeed.devour('a@1', { gu: 'p11:Motion in a Straight Line', at: 2 }), false, 'a mistake is devoured once');
  assert.strictEqual(win.KgGuFeed.devour('b@2', { gu: 'p11:Vectors', at: 3, q: 'q2' }), true);
  const st = G.readStore(ls);
  assert.deepStrictEqual([...G.devouredOf(st, "p11:Vectors").map(d => d.id)], ['b@2', 'a@1'], 'newest first');
  assert.strictEqual(G.devouredOf(st, 'm11:Quadratic Equations').length, 0);
  assert.strictEqual(JSON.stringify(G.cultivation(win.MoonLab.L, null, st).subjects), before, 'evidence only');
});

test('the re-solve hides the reference answer and is labelled provisional', () => {
  assert.ok(csrc.includes('the reference answer stays hidden'));
  assert.ok(csrc.includes('Provisional AI assessment (Iroha), with the same marking scheme and quote check as module assessments'));
  assert.ok(csrc.includes('Show\' : \'Show') || csrc.includes("'Hide' : 'Show'} devoured"));
});
