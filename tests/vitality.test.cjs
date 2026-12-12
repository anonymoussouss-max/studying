'use strict';
// Phase 4 (12 Dec 2026): Gu that fade and revive. Synthetic data only; no real model.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = html.match(/<script id="kg-revsync-script">([\s\S]*?)<\/script>/)[1];
const GU = 'm11:Basic Mathematics', syl = { courses: { m11: { cls: 11, subj: 'maths', chapters: [['Basic Mathematics', 23]] } } };
function load(all, o = {}) {
  const store = Object.assign({ 'kg-cult-v1': JSON.stringify(o.cult || { skills: {}, ev: [], log: [] }) }, o.store || {}), shown = [];
  const M = { L: Object.assign({ syl, skills: [] }, o.L || {}), PANELS: { revision: () => '', srs: () => '', cultivation: () => '<gu page>' }, ACTIONS: {}, FORMS: {}, esc: s => String(s), save() {}, render() {}, K() {},
    today: () => '2026-12-12', chName: id => ({ 'm-basic-mathematics': 'Basic Mathematics' })[id] || '', onBreak: () => false };
  const el = () => ({ setAttribute() {}, remove() {}, className: '', innerHTML: '', textContent: '' });
  const win = { MoonLab: M, addEventListener() {}, __kgDueAll: () => all, __kgSrDue: () => 0, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } },
    KgCult: { readStore: ls => Object.assign({ ev: [], log: [], skills: {} }, JSON.parse(ls.getItem('kg-cult-v1') || '{}')), guForChapter: ch => ({ 'm-basic-mathematics': 'Basic Mathematics' })[ch] || '' }, KgReviewCore: { V: {} },
    KgQuarters: Object.assign({ selected: () => o.sel || '' }, o.Q || {}), KgProof: { keptOf: o.keptOf || (() => ({})) }, StudyPlan: o.SP, __fyQuotes: [['02', 'Fang Yuan', [[0, 1, 'As long as I want to go, there will be a road for me to step on.'], [1, 2, 'and then']]], ['11', 'Reverend Insanity', [[0, 1, 'Not a Fang Yuan line.']]]] };
  const ctx = { setInterval() {}, setTimeout() {}, confirm: () => true, window: win, localStorage: win.localStorage, document: { addEventListener() {}, createElement: el, head: { appendChild() {} }, body: { appendChild: x => shown.push(x) }, getElementById: () => null, querySelectorAll: () => [], activeElement: null }, JSON, Math, String, Object, Array, Set, Map, Date, Number, RegExp, console };
  Object.assign(M, o.M || {}); vm.runInNewContext(src, ctx); return { M, win, shown, store };
}
const lec = due => ({ d: '2026-12-12', lectures: [{ id: 'l1', ch: 'm-basic-mathematics', subj: 'Maths', topic: 'BMS 17', due, lastRev: '2026-11-20' }], skills: [], misses: [], cards: [] });

test('vitality: 1 day overdue fades, 7 withers, 21 is the brink; due today is healthy; rest days do not count', () => {
  const lvl = due => { const v = load(lec(due)).win.KgVital.of(GU); return v ? [v.level, v.label, v.days].join('|') : 'healthy'; };
  assert.strictEqual(lvl('2026-12-12'), 'healthy'); assert.strictEqual(lvl('2026-12-11'), '1|Fading|1'); assert.strictEqual(lvl('2026-12-06'), '1|Fading|6');
  assert.strictEqual(lvl('2026-12-05'), '2|Withering|7'); assert.strictEqual(lvl('2026-11-21'), '3|Brink of death|21');
  const SP = { dayKind: d => ({ t: d === '2026-12-07' || d === '2026-12-08' ? 'rest' : 'normal' }) };
  const v = load(lec('2026-12-05'), { SP }).win.KgVital.of(GU);
  assert.strictEqual([v.level, v.days].join(), '1,5', 'two rest days do not age it');
  assert.strictEqual(load(lec('2026-12-03')).win.KgVital.line(load(lec('2026-12-03')).win.KgVital.of(GU)), 'Withering · 9 days overdue · 1 check to revive');
});

test('the Gu page lists what revives it; the pinboard says which Gu need feeding', () => {
  const { M, win } = load(lec('2026-12-03'), { sel: GU }), page = M.PANELS.cultivation();
  for (const w of ['<gu page>', '🥀 WITHERING · 9 DAYS OVERDUE · 1 CHECK TO REVIVE', 'It never dies and its level never drops', 'BMS 17 · lecture check · 9 days overdue', 'data-a="kglecrev" data-v="l1"']) assert.ok(page.includes(w), w);
  assert.match(win.KgDue.pinLine(), /🥀 1 Gu needs feeding: Basic Mathematics Gu \(withering, 9 days\)/);
});

test('revival: a Gu that was fading is healthy again after a pass today, with one real Fang Yuan line; no pass today, no moment', () => {
  const prev = { 'kg-vit-v1': JSON.stringify({ d: '2026-12-11', lv: { [GU]: 2 } }) };
  const ev = [{ id: 'rv:q1:log', gu: GU, skill: 'log', d: '2026-12-12', how: 'independent', fresh: true }];
  let r = load(lec('2026-12-14'), { store: prev, cult: { skills: {}, ev, log: [] } });
  assert.strictEqual(r.win.KgVital.of(GU), null);
  assert.strictEqual(r.shown.length, 1); assert.match(r.shown[0].innerHTML, /🌱 Basic Mathematics Gu revived\.<\/b> <i>"As long as I want to go, there will be a road for me to step on\."<\/i> <span class="kl-small">· Fang Yuan/);
  assert.deepStrictEqual(JSON.parse(r.store['kg-vit-v1']).lv, {});
  r = load(lec('2026-12-14'), { store: prev, cult: { skills: {}, ev: [], log: [] } }); r.win.KgVital.of(GU);
  assert.strictEqual(r.shown.length, 0, 'moved without a pass: healthy, but no revival moment');
});

test('wiring: the art fades and cracks at the brink, spines fade, quotes are the real list', () => {
  for (const w of ['function guSVG(g, id) { const s = guSVG0(g, id), v = window.KgVital ? window.KgVital.of(g.key) : null;', '${v.level === 3 ? CRACK : \'\'}</g>` : s; }',
    'title="${esc(x.name)} · ${x.watched}/${x.count}${vt(x)}"', 'style="${vf(x)}width:30px;height:120px;', 'window.__fyQuotes = Q;', '@media (prefers-reduced-motion:reduce){.kq-vit-3{animation:none}}'])
    assert.ok(html.includes(w), w);
});

test('the Gu page is the chapter home: watched (not mastery), kept skills, vitality, due, next dates, needs-work signals and everything written on it', () => {
  const cult = { skills: { [GU]: { status: 'approved', list: [{ id: 'log', name: 'Logarithms' }, { id: 'exp', name: 'Exponentials' }] } }, ev: [{ id: 'e1', gu: GU, skill: 'log', d: '2026-12-01' }], log: [] };
  const page = '<section class="kl-card kl-stack"><button type="button" class="kl-ghost" data-a="kgbook" data-v="">← Back to the shelf</button><p class="kl-eyebrow">MATHS</p><h2>Basic Mathematics</h2><p>Watched 20 of 23</p><h3>Doubts · 1</h3></section>';
  const { win } = load(lec('2026-12-03'), { sel: GU, cult, keptOf: () => ({ kept: true, next: '2026-12-20' }), L: { skills: [{ id: 's1', name: 'BMS 17', ess: ['log'] }] },
    M: { books: () => [{ key: 'm11', name: 'Basic Mathematics', watched: 20, count: 23 }], bookPage: () => page, failingOther: () => [{ k: 'skill', id: 's1', t: 'BMS 17', n: 5 }], failingCards: () => [] } });
  const h = win.KgGuHome.home(GU);
  for (const w of ['📖 CHAPTER HOME · Basic Mathematics', 'Watched <b>20 of 23</b> lectures <span class="kl-small">(watching is not mastery)</span>', 'Kept skills <b>1 of 2</b>', 'Withering · 9 days overdue · 1 check to revive',
    '<b>Due now:</b> BMS 17 · lecture check', '<b>Gu skills:</b> Logarithms · next 2026-12-20 · kept', '<b>Needs work</b> (a signal only, never a grade): Logarithms (BMS 17 · missed 5×)', '<h3>Doubts · 1</h3>'])
    assert.ok(h.includes(w), w);
  assert.ok(!h.includes('Back to the shelf') && !h.includes('<h2>'), 'the shelf page is merged in, not repeated');
  assert.strictEqual(win.KgGuHome.match('basic'), 'Basic Mathematics'); assert.strictEqual(win.KgGuHome.match('optics'), '');
  for (const w of ["prompt('Which chapter is this doubt about? Leave empty to skip.\\nNow studying: ' + chs.join(' · '), '')", 'd.chName === b.name', '${+x.cls === 11 ? `data-qsel="${esc(x.key + \':\' + x.name)}"` : `data-a="kgbook"'])
    assert.ok(html.includes(w), w);
});

test('Today: the pinboard shows the Gu that need feeding with their art, and the next rank gate from the agreed gates; the weekly rank shows spaced successes, unscored', () => {
  const Q = { rankNow: () => ({ rank: { t: 'Placed below Rank 1 Initial', next: 'next gate: Rank 1 Initial, 2 chapters proven' } }), guOf: k => ({ key: k }), guSVG: () => '<g id="art"/>' };
  const p = load(lec('2026-12-03'), { Q }).win.KgDue.pinLine();
  assert.match(p, /🥀 1 Gu needs feeding: <svg viewBox="-80 -62 160 100" width="30" height="20" aria-hidden="true" style="vertical-align:middle"><g id="art"\/><\/svg>Basic Mathematics Gu \(withering, 9 days\)/);
  assert.match(p, /🏔 Placed below Rank 1 Initial · next gate: Rank 1 Initial, 2 chapters proven/);
  for (const w of ["(e.kind === 'review' || e.kind === 'guided')).length; } catch (e) {}", 'return { min, cnt, pyq, rec, boss, sp, score: Math.round(min / 6 + cnt * 40 + pyq * 3 + rec * 4 + boss * 50) };',
    "${line('Spaced successes, Iroha-checked (shown, not scored)', r.cur.sp || 0, r.last.sp || 0)}", 'rankNow: () => identity(read()), guOf: k => allGu(read().v).find(x => x.key === k) || null,']) assert.ok(html.includes(w), w);
});
