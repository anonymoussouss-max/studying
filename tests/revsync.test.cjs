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

// ---- Phase 1: Iroha-checked review answers reach the Gu ----
const GU = 'm11:Basic Mathematics';
const LIST = [{ id: 'log', name: 'Logarithm inequalities with a variable base', depth: 'developed' }, { id: 'exp', name: 'Exponential functions and graphs', depth: 'introduced' },
  { id: 'mod', name: 'Modulus equations', depth: 'introduced' }, { id: 'int', name: 'Intervals and wavy curve', depth: 'developed' }];
function load1(L, cult, o = {}) {
  const store = { 'kg-cult-v1': JSON.stringify(cult) }, sel = { k: o.sel || '' };
  const M = { L, PANELS: { revision: () => '', srs: () => '<section>due list</section>', cultivation: () => '<section>cabinet</section>' }, ACTIONS: {}, FORMS: {}, esc: s => String(s), save() {}, render() {}, K() {},
    today: () => '2026-12-12', chName: id => ({ 'm-basic-mathematics': 'Basic Mathematics', 'p-motion': 'Motion in a Straight Line' })[id] || '', onBreak: () => false };
  const win = { MoonLab: M, addEventListener() {}, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } },
    KgCult: { readStore: ls => Object.assign({ ev: [], log: [], skills: {} }, JSON.parse(ls.getItem('kg-cult-v1') || '{}')), guForChapter: ch => ({ 'm-basic-mathematics': 'Basic Mathematics', 'p-motion': 'Motion in a Straight Line' })[ch] || '' },
    KgReviewCore: { V: { confident: { r: 'ok' }, hesitant: { r: 'ok' }, hinted: { r: 'hint' }, guess: { r: 'hint' }, wrong: { r: 'miss' } } }, KgQuarters: { selected: () => sel.k } };
  const ctx = { setInterval() {}, setTimeout() {}, confirm: () => true, window: win, document: { addEventListener() {}, createElement: () => ({}), head: { appendChild() {} }, getElementById: () => null, activeElement: null }, JSON, Math, String, Object, Array, Set, Map, Date, console };
  vm.runInNewContext(src, ctx); return { M, api: win.KgRevSync, st: () => JSON.parse(store['kg-cult-v1']), sel };
}
const syl1 = { courses: { m11: { cls: 11, subj: 'maths', chapters: [['Basic Mathematics', 23]] }, p11: { cls: 11, subj: 'physics', chapters: [['Motion in a Straight Line', 15]] } } };
const cult1 = () => ({ skills: { [GU]: { status: 'approved', list: LIST }, 'p11:Motion in a Straight Line': { status: 'draft', list: [] } }, ev: [], log: [] });

test('a confident or hesitant grade on a linked skill writes one Gu record; hinted, guess, wrong and after-help write none; Undo removes it', () => {
  const L = { syl: syl1, skills: [{ id: 's1', name: 'BMS 17', ch: 'm-basic-mathematics', ess: ['log'] }] }, { api, st } = load1(L, cult1());
  assert.strictEqual(api.guKeyOf('m-basic-mathematics'), GU); assert.strictEqual(api.guKeyOf('c-unknown'), '');
  assert.strictEqual(JSON.stringify(api.fromGrade({ sk: 's1', qid: 'q1', v: 'confident', att: 'a1', d: '2026-12-12', at: 1 })), '["rv:q1:log"]');
  const e = st().ev[0];
  assert.strictEqual([e.gu, e.skill, e.depth, e.how, e.fresh, e.kind, e.v, e.ai, e.src.sk, e.src.att].join('|'), GU + '|log|developed|independent|true|review|confident|Provisional AI assessment (Iroha)|s1|a1');
  assert.strictEqual(api.fromGrade({ sk: 's1', qid: 'q1', v: 'confident' }).length, 0, 'the same answer counts once');
  for (const v of ['hinted', 'guess', 'wrong']) assert.strictEqual(api.fromGrade({ sk: 's1', qid: 'q-' + v, v }).length, 0, v);
  assert.strictEqual(api.fromGrade({ sk: 's1', qid: 'q2', v: 'hesitant', afterHelp: true }).length, 0, 'right after help on the same skill');
  assert.strictEqual(api.fromGrade({ sk: 's1', qid: 'q3', v: 'hesitant' }).length, 1);
  assert.strictEqual(api.undo(['rv:q1:log']), 1); assert.strictEqual(st().ev.map(x => x.id).join(), 'rv:q3:log');
  assert.strictEqual(st().log.slice(-1)[0].op, 'evidence-removed');
});

test('with several links Iroha must name the Gu skill it tested; an unknown name or none writes nothing', () => {
  const L = { syl: syl1, skills: [{ id: 's2', name: 'BMS 18', ch: 'm-basic-mathematics', ess: ['log', 'exp'] }, { id: 's0', name: 'unlinked', ch: 'm-basic-mathematics' }] }, { api } = load1(L, cult1());
  assert.strictEqual(api.fromGrade({ sk: 's2', qid: 'q1', v: 'confident' }).length, 0);
  assert.strictEqual(api.fromGrade({ sk: 's2', qid: 'q1', v: 'confident', ess: 'mod' }).length, 0, 'not one of its links');
  assert.strictEqual(JSON.stringify(api.fromGrade({ sk: 's2', qid: 'q1', v: 'confident', ess: 'exp' })), '["rv:q1:exp"]');
  assert.strictEqual(api.fromGrade({ sk: 's0', qid: 'q9', v: 'confident' }).length, 0, 'an unlinked skill feeds no Gu');
});

test('a guided session counts only when graded Independent, and its two-minute undo takes the evidence back', () => {
  const L = { syl: syl1, skills: [{ id: 's1', name: 'BMS 17', ch: 'm-basic-mathematics', ess: ['log'] }] }, { api, st } = load1(L, cult1());
  assert.strictEqual(api.fromFlow({ sk: 's1', qid: 'f1', ev: 'help', att: 'a8' }).length, 0);
  assert.strictEqual(JSON.stringify(api.fromFlow({ sk: 's1', qid: 'f2', ev: 'indep', att: 'a9' })), '["fl:f2:log"]');
  assert.strictEqual(st().ev[0].kind + '|' + st().ev[0].v, 'guided|independent');
  assert.strictEqual(api.undoAtt('a9'), 1); assert.strictEqual(st().ev.length, 0);
});

test('unlinked skills are offered for linking with word-match suggestions; nothing links until you submit; at most three', () => {
  const L = { syl: syl1, lectures: [{ id: 'l17', topic: 'BMS Lecture 17 - Logarithm inequalities', details: 'Variable base, intro to exponentials' }],
    skills: [{ id: 's3', name: 'BMS 17', ch: 'm-basic-mathematics', lectures: ['l17'] }, { id: 's4', name: 'MISL 8', ch: 'p-motion' }] };
  const { M } = load1(L, cult1()), page = M.PANELS.srs();
  for (const w of ['LINK REVIEWS TO YOUR GU · 1 to link', 'name="e_log" value="1" checked', 'name="e_exp" value="1" checked', 'name="e_mod" value="1">', 'Motion in a Straight Line · 1 skill waiting', 'data-qsel="p11:Motion in a Straight Line"', '<section>due list</section>'])
    assert.ok(page.includes(w), w);
  assert.strictEqual(L.skills[0].ess, undefined, 'nothing links before you submit');
  M.FORMS.kglink({ id: 's3', e_log: '1', e_exp: '1', e_mod: '1', e_int: '1' }); assert.strictEqual(L.skills[0].ess, undefined, 'four is too many');
  M.FORMS.kglink({ id: 's3', e_log: '1' }); assert.strictEqual(JSON.stringify(L.skills[0].ess), '["log"]'); assert.strictEqual(L.skills[0].essBy, 'you');
  assert.ok(M.PANELS.srs().includes('Linked · 1'));
  M.ACTIONS.kglinkedit({ dataset: { v: 's3' } }); assert.ok(M.PANELS.srs().includes('name="e_log" value="1" checked'), 'Change reopens it with your old ticks');
  M.ACTIONS.kglinklater({ dataset: { v: 's3' } }); assert.ok(!M.PANELS.srs().includes('to link'), 'Later hides it for today');
});

test('a Gu lists its review evidence with Remove; removing is logged', () => {
  const L = { syl: syl1, skills: [{ id: 's1', name: 'BMS 17', ch: 'm-basic-mathematics', ess: ['log'] }] }, { M, api, st, sel } = load1(L, cult1());
  api.fromGrade({ sk: 's1', qid: 'q1', v: 'hesitant', d: '2026-12-12' });
  assert.ok(!M.PANELS.cultivation().includes('REVIEW EVIDENCE'), 'only for the Gu you are inspecting');
  sel.k = GU; const h = M.PANELS.cultivation();
  for (const w of ['REVIEW EVIDENCE · 1', 'Provisional AI assessment (Iroha)', '2026-12-12 · <b>Logarithm inequalities with a variable base</b> · hesitant · from BMS 17', 'data-a="kgevdel" data-v="rv:q1:log"']) assert.ok(h.includes(w), w);
  M.ACTIONS.kgevdel({ dataset: { v: 'rv:q1:log' } }); assert.strictEqual(st().ev.length, 0); assert.strictEqual(st().log.slice(-1)[0].why, 'removed by you');
});

test('the review block, guided sessions and the skill undo are wired to the Gu evidence', () => {
  for (const w of ['window.KgRevSync?.fromGrade?.({ sk: s.id, qid: q.id, v, ess: String(o.ess || \'\')', '{ att, gu, q: { kind: \'grade\'', 'window.KgRevSync?.undo?.(e.gu)',
    "window.KgRevSync?.fromFlow?.({ sk: skillId, qid: f.id, ev, att: result.att", 'window.KgRevSync?.undoAtt?.(att)', 'selected: () => sel', 'gu: guLinks(s) }))']) assert.ok(html.includes(w), w);
});
