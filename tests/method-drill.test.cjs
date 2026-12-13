'use strict';
// Idea #22 (13 Dec 2026): Method drill. Iroha writes the problems (prompt OK'd by ayan); you pick the first method in 20 s without solving.
const test = require('node:test'), assert = require('node:assert'), vm = require('vm'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(process.env.KG_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8');
const a = html.indexOf("/* ---------- (13 Dec 2026) Method drill (idea #22"), b = html.indexOf('/* ---------- (13 Dec 2026) Exam-eve card:');
const src = html.slice(a, b);
function load(reply, hour = 10) {
  const L = { cards: [] }, saved = []; let renders = 0;
  const M = { L, esc: s => String(s), today: () => '2026-12-15', add: (d, n) => 'D+' + n, uid: () => 'u' + (L.cards.length + 1), chName: c => 'Ch ' + c, chap: () => ({ subj: 'Physics' }),
    chapterOptions: () => '<option>x</option>', render: () => renders++, save: () => saved.push(1), I: () => {}, PANELS: { practice: () => '[old]' } };
  const ctx = { window: {}, document: { querySelector: () => null }, setInterval: () => 0, Date, Math, JSON, Number, String, Array, Set, Object, Promise };
  ctx.window = ctx; ctx.window.MoonLab = M; ctx.Date = class extends Date { getHours() { return hour; } };
  ctx.__kgAsk = async () => (typeof reply === 'function' ? reply() : reply);
  vm.createContext(ctx); vm.runInContext(src, ctx);
  return { K: ctx.KgMethod, M, L, saved, renders: () => renders };
}
const good = JSON.stringify({ q: [1, 2, 3, 4, 5, 6].map(i => ({ t: 'Problem ' + i, opts: ['work-energy', 'momentum', 'kinematics', 'torque'], a: 1, why: 'collision' })) });
test('module present, own panel in Practice, labelled provisional, no attempt log, no Gu', () => {
  assert.ok(a > 0 && b > a);
  assert.ok(src.includes('Provisional AI assessment (Iroha)'));
  assert.ok(!/attempt\(|attemptLog|kg-cult|ev\.push/.test(src));
});
test('parse keeps only well-formed problems with 4 distinct methods and a 0-3 key', () => {
  const { K } = load(good);
  assert.strictEqual(K.parse('no json'), null);
  const qs = K.parse('here: ' + JSON.stringify({ q: [{ t: 'ok', opts: ['a', 'b', 'c', 'd'], a: 2 }, { t: 'dup', opts: ['a', 'a', 'c', 'd'], a: 0 }, { t: 'three', opts: ['a', 'b', 'c'], a: 0 }, { t: 'key', opts: ['a', 'b', 'c', 'd'], a: 4 }] }));
  assert.strictEqual(qs.length, 1); assert.strictEqual(qs[0].t, 'ok');
});
test('mix moves the right method with its letter', () => {
  const { K } = load(good); const r = [0.1, 0.9, 0.5]; let i = 0;
  const q = K.mix({ t: 'x', opts: ['A0', 'A1', 'A2', 'A3'], a: 2 }, () => r[i++ % 3]);
  assert.strictEqual(q.opts[q.a], 'A2'); assert.strictEqual(new Set(q.opts).size, 4);
});
test('a drill: 5 problems, timed picks, too slow counts as missed, result saved, a miss becomes a card once', async () => {
  const { K, L } = load({ reply: good }); await K.start('p1');
  assert.strictEqual(K.run.state, 'open'); assert.strictEqual(K.run.qs.length, 5);
  const t = Date.now(); K.run.t0 = t;
  K.answer(K.run.qs[0].a, t + 4000);                // right in 4 s
  K.answer((K.run.qs[1].a + 1) % 4, t + 10000);      // wrong
  K.answer(K.run.qs[2].a, t + 10000 + 25000);       // right method but too slow
  K.answer(-1, t + 60000);                          // the clock ran out
  K.answer(K.run.qs[4].a, t + 62000);
  assert.strictEqual(K.run.state, 'done');
  const sc = K.score(K.run.qs); assert.strictEqual(sc.ok, 2); assert.strictEqual(sc.late, 2);
  assert.strictEqual(L.mdrill.length, 1); assert.strictEqual(L.mdrill[0].ok, 2);
  assert.strictEqual(K.card(0), null, 'a right one makes no card');
  const c = K.card(1); assert.ok(c && c.q.startsWith('Which method first? ') && c.due === 'D+1' && c.st === 0);
  assert.strictEqual(K.card(1), null, 'once'); assert.strictEqual(L.cards.length, 1);
  assert.match(K.panel(), /2\/5 methods spotted/);
});
test('a bad reply shows an error, not a drill; nothing starts after 10 PM', async () => {
  let r = load({ reply: 'sorry' }); await r.K.start('p1'); assert.strictEqual(r.K.run.state, 'error'); assert.strictEqual(r.K.run.err, 'json');
  r = load({ error: 'network' }); await r.K.start('p1'); assert.strictEqual(r.K.run.err, 'network');
  r = load({ reply: good }, 22); await r.K.start('p1'); assert.strictEqual(r.K.run, null);
});
