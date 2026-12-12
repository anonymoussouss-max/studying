'use strict';
// Revision and cultivation, together (12 Dec 2026). Phase 0: the writing table's hidden cards, Change today folded, the chapter check. Synthetic data only.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = html.match(/<script id="kg-revsync-script">([\s\S]*?)<\/script>/)[1];
const CH = { 'm-basic-mathematics': 'Basic Mathematics', 'm-sets': 'Sets' };
function load(L, o = {}) {
  const calls = [];
  const M = { L, PANELS: { revision: () => '<section>revision</section>' }, ACTIONS: {}, FORMS: { skedit: v => calls.push(v) }, esc: s => String(s), save() {}, render() {}, K() {},
    chName: id => CH[id] || '', onBreak: () => !!o.onBreak, tomorrowCard: () => '<form data-f="tomorrow" class="kl-card kg-tomorrow"><button type="button" data-a="tomedit">Edit</button></form>',
    excuseCard: () => '<section class="kl-card kl-excuse"><button class="kl-ghost" data-a="excuseopen">Give Iroha a reason</button></section>' };
  const win = { MoonLab: M, __kgTableCtl: () => '<section class="kg-tq">change today</section>', addEventListener() {} };
  const ctx = { setInterval() {}, setTimeout() {}, window: win, document: { addEventListener() {}, createElement: () => ({}), head: { appendChild() {} }, getElementById: () => null, activeElement: null }, JSON, Math, String, Object, Array, Set, Map, console };
  vm.runInNewContext(src, ctx); return { M, api: win.KgRevSync, table: win.__kgTableCtl, calls };
}
const lectures = [{ id: 'l17', ch: 'm-basic-mathematics' }, { id: 'l5', ch: 'm-sets' }, { id: 'l6', ch: 'm-basic-mathematics' }];

test('a skill filed under another chapter than its lecture is listed, moves only on a tap, and Keep stops asking', () => {
  const L = { lectures, skills: [{ id: 'a', name: 'BMS 17', ch: 'm-sets', lectures: ['l17'] }, { id: 'b', name: 'Lec 19', ch: '', lectures: ['l6'] },
    { id: 'c', name: 'Sets 5', ch: 'm-sets', lectures: ['l5'] }, { id: 'd', name: 'Mixed', ch: 'm-sets', lectures: ['l17', 'l5'] }] };
  const { M, api } = load(L);
  assert.deepStrictEqual(api.misTagged().map(x => [x.s.id, x.to]).join(';'), 'a,m-basic-mathematics;b,m-basic-mathematics', 'never a guess when lectures span two chapters');
  const page = M.PANELS.revision();
  for (const w of ['CHAPTER CHECK · 2', 'filed under Sets; its lecture is in Basic Mathematics', 'filed under no chapter', 'data-a="kgskch" data-v="a"', '<section>revision</section>']) assert.ok(page.includes(w), w);
  assert.strictEqual(L.skills[0].ch, 'm-sets', 'nothing moves before a tap');
  M.ACTIONS.kgskch({ dataset: { v: 'a' } }); assert.strictEqual(L.skills[0].ch, 'm-basic-mathematics');
  M.ACTIONS.kgskchok({ dataset: { v: 'b' } }); assert.strictEqual(L.skills[1].chOk, true); assert.strictEqual(L.skills[1].ch, '');
  assert.strictEqual(api.misTagged().length, 0); assert.ok(!M.PANELS.revision().includes('CHAPTER CHECK'));
});

test('the same skill twice on the same lecture is offered as one merge, through the existing merge that asks first', () => {
  const L = { lectures, skills: [{ id: 'e', name: 'BMS Lec 18', ch: 'm-basic-mathematics', lectures: ['l6'] }, { id: 'f', name: 'bms lec 18', ch: 'm-basic-mathematics', lectures: ['l6'] },
    { id: 'g', name: 'BMS Lec 18', ch: 'm-basic-mathematics', lectures: ['l17'] }] };
  const { M, api, calls } = load(L);
  assert.strictEqual(api.dupes().map(x => x.s.id + '>' + x.into.id).join(','), 'f>e', 'a different lecture is a different skill');
  assert.match(M.PANELS.revision(), /data-a="kgskdup" data-v="f\|e">Merge the two/);
  M.ACTIONS.kgskdup({ dataset: { v: 'f|e' } });
  assert.strictEqual(JSON.stringify(calls), JSON.stringify([{ id: 'f', into: 'e' }]));
});

test('the writing table shows "Prepare tomorrow" and "Can\'t study today?" with table actions, after Change today; none on a break', () => {
  const t = load({ lectures: [], skills: [] }).table();
  assert.ok(t.indexOf('change today') < t.indexOf('kg-drawer'));
  for (const w of ['data-tqf="tomorrow"', 'data-tq="tomedit"', 'data-tq="excuseopen"']) assert.ok(t.includes(w), w);
  assert.ok(!/ data-a="| data-f="/.test(t), 'lab-only attributes are converted');
  assert.ok(!load({}, { onBreak: true }).table().includes('kg-drawer'));
});

test('Change today is folded by default, remembers how you left it, and the Planner\'s notes stay visible', () => {
  for (const w of ['<details class="kg-tq-fold"${tqOpen() ? \' open\' : \'\'}>', "localStorage.getItem('kg-tq-open') === '1'", "localStorage.setItem('kg-tq-open', e.target.open ? '1' : '0')",
    '<section class="kg-tq" aria-label="Change today">${pl}<details', '</div></div></details></section>`;']) assert.ok(html.includes(w), w);
  assert.ok(html.includes('M.excuseCard = () => excuseCard();') && html.includes('M.tomorrowCard = () => tomorrowCard();'));
});
