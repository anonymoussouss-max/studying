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
    '<section class="kg-tq" aria-label="Change today">${pl}<details', '</form></div></details></section>`;']) assert.ok(html.includes(w), w);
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

// ---- Phase 2: one due list ----
function load2(L, cult, all, keptOf) {
  const store = { 'kg-cult-v1': JSON.stringify(cult) };
  const M = { L, PANELS: { revision: () => '', srs: () => '<section>due list</section>', cultivation: () => '' }, ACTIONS: {}, FORMS: {}, esc: s => String(s), save() {}, render() {}, K() {},
    today: () => '2026-12-12', chName: id => ({ 'm-basic-mathematics': 'Basic Mathematics', 'c-mole': 'Mole Concept' })[id] || '', onBreak: () => false };
  const win = { MoonLab: M, addEventListener() {}, __kgDueAll: () => all, __kgSrDue: () => 1, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } },
    KgCult: { readStore: ls => Object.assign({ ev: [], log: [], skills: {} }, JSON.parse(ls.getItem('kg-cult-v1') || '{}')), guForChapter: ch => ({ 'm-basic-mathematics': 'Basic Mathematics' })[ch] || '' },
    KgReviewCore: { V: {} }, KgQuarters: { selected: () => '' }, KgProof: { keptOf } };
  const ctx = { setInterval() {}, setTimeout() {}, confirm: () => true, window: win, document: { addEventListener() {}, createElement: () => ({}), head: { appendChild() {} }, getElementById: () => null, activeElement: null }, JSON, Math, String, Object, Array, Set, Map, Date, Number, RegExp, console };
  vm.runInNewContext(src, ctx); return { M, win };
}
const due0 = () => ({ d: '2026-12-12', lectures: [{ id: 'l1', ch: 'c-mole', subj: 'Chemistry', topic: 'Mole 3', due: '2026-12-10', lastRev: '2026-12-07' }],
  skills: [{ id: 's1', ch: 'm-basic-mathematics', subj: 'Maths', name: 'BMS 17', next: '2026-12-10', ivl: 3, lectures: ['l9'] }], misses: [], cards: [] });

test('one order for everything due: overdue for its interval x subject weight; wrong last time and a near exam rise', () => {
  const L = { syl: syl1, skills: [] }, all = due0(), { win } = load2(L, cult1(), all, () => ({}));
  assert.strictEqual(win.KgDue.items().map(x => x.type + ':' + x.priority).join(), 'skill:9,lecture:5', 'Maths 9 before Chemistry 5 at the same lateness');
  all.lectures[0].lastGraded = 'miss'; assert.strictEqual(win.KgDue.items()[0].type, 'skill', 'x1.5 is not enough yet');
  L.sched = { exams: [{ name: 'Chemistry unit test', from: '2026-12-20', end: '2026-12-20' }] }; assert.strictEqual(win.KgDue.items()[0].type, 'lecture', 'an exam in 8 days lifts it');
  L.sched.exams[0].from = '2027-01-20'; assert.strictEqual(win.KgDue.items()[0].type, 'skill', 'a far exam does not');
});

test('a Gu skill whose next date has come joins the list, revised through a linked lecture skill; the header count includes it', () => {
  const cult = cult1(); cult.ev = [{ id: 'rv:q1:log', gu: GU, skill: 'log', how: 'independent', fresh: true, d: '2026-12-01' }];
  const L = { syl: syl1, skills: [{ id: 's1', name: 'BMS 17', ch: 'm-basic-mathematics', ess: ['log'], lectures: ['l17'], lastTested: '2026-12-01' }] };
  const all = { d: '2026-12-12', lectures: [], skills: [], misses: [], cards: [] };
  const { win } = load2(L, cult, all, (evs, d) => ({ next: '2026-12-08', last: '2026-12-01', overdue: 4, chain: null, days: evs.length }));
  const g = win.KgDue.items()[0];
  assert.strictEqual([g.type, g.id, g.title, g.lec, g.overdueDays, g.minutes].join('|'), 'gu|' + GU + '|log|Gu check · Logarithm inequalities with a variable base|l17|4|8');
  assert.strictEqual(win.__kgSrDue(), 2, 'the old count plus one Gu check');
  const { win: w2 } = load2(L, cult, all, () => ({ next: '2026-12-20', last: '2026-12-01' })); assert.strictEqual(w2.KgDue.items().length, 0, 'not before its date');
});

test('the Due page puts lectures first, groups linked skills by Gu, marking what fits in today\'s review time, and lists re-solves and homework apart', () => {
  const L = { syl: Object.assign({}, syl1, { revs: [{ title: 'r', done: false }], hw: [{ status: 'open' }, { status: 'done' }] }), skills: [], deskSettings: { reviewMinutes: 10 }, log: [{ d: '2026-12-12', budgetMinutes: 5 }] };
  const { M, win } = load2(L, cult1(), due0(), () => ({})), page = M.PANELS.srs();
  for (const w of ["TODAY'S ORDER · 2 DUE", '<b>Basic Mathematics Gu</b>', '<b>Lecture checks</b>', '1. Mole 3','2. BMS 17 · 2 days overdue · ~5 min', 'data-a="kglecrev" data-v="l9"', '(5 of 10 min left) covers the first 0', 'opacity:.6', '1 re-solve set and 1 homework', '<section>due list</section>'])
    assert.ok(page.includes(w), w);
  assert.ok(page.indexOf("TODAY'S ORDER") < page.indexOf('due list'));
  assert.match(win.KgDue.pinLine(), /2 reviews due · first: Mole 3 .*<button type="button" class="kl-ghost" data-srs="1">Open/);
});

test('review time can be 30, 45 or 60 minutes; the Spaced reviews button opens the list when only Gu checks are due', () => {
  for (const w of ['[10, 15, 20, 30, 45, 60].includes(Number(s.reviewMinutes))', '<select name="reviewMinutes">${[10,15,20,30,45,60].map(n =>', "} else if (window.KgDue && window.KgDue.count()) { window.MoonLab.go('study', 'srs'); render(); }", "${window.KgDue ? window.KgDue.pinLine() : ''}${warmup()}"])
    assert.ok(html.includes(w), w);
});
