'use strict';
// Phase 3 (12 Dec 2026): revision blocks name their items from the one due list, and starting one opens Iroha with exactly them. Synthetic data only.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const spSrc = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const rsSrc = html.match(/<script id="kg-revsync-script">([\s\S]*?)<\/script>/)[1];
function loadSP() {
  const NOW = new Date('2026-11-23T12:00:00').getTime();
  class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
  const store = {}, ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } } };
  ctx.globalThis = ctx; ctx.__noCExam = true; vm.runInNewContext(spSrc, ctx); return ctx.StudyPlan;
}
const SP = loadSP(), MON = '2026-11-23', C0 = { actual14: {}, loggedAny: false, diplomaToday: 0 };
const lec = { type: 'lecture', id: 'l8', subj: 'physics', short: 'MISL 8', minutes: 10, lec: 'l8' }, gu = { type: 'gu', id: 'p11:Vectors|v1', subj: 'physics', short: 'Vectors', sk: 's9', minutes: 8 },
  guNoLink = { type: 'gu', id: 'p11:Vectors|v2', subj: 'physics', short: 'Vectors', sk: '', minutes: 8 }, sk = { type: 'skill', id: 's1', subj: 'physics', short: 'Reading v-t graphs', sk: 's1', minutes: 5 },
  miss = { type: 'miss', id: 'a1', subj: 'physics', minutes: 5 }, maths = { type: 'skill', id: 's2', subj: 'maths', short: 'Log rules', sk: 's2', minutes: 5 };

test('a revision block takes its subject\'s most urgent lecture checks, skills and linked Gu checks that fit, each only once', () => {
  const o = { due: [miss, lec, guNoLink, maths, gu, sk] };
  const a = SP.reviewFill(o, 'physics', 25);
  assert.strictEqual(a.title, 'Revision · lecture check: MISL 8 · skill: Reading v-t graphs · Gu check: Vectors');
  assert.strictEqual(a.items.map(x => [x.type, x.id, x.sk, x.minutes].join('|')).join(), ['lecture|l8||10', 'gu|p11:Vectors|v1|s9|8', 'skill|s1|s1|5'].join());
  assert.strictEqual(SP.reviewFill(o, 'physics', 25), null, 'used once per day: the next block gets independent problems');
  assert.strictEqual(SP.reviewFill({ due: [lec] }, 'physics', 60).title, 'Revision · lecture check: MISL 8 · then independent problems');
  assert.strictEqual(SP.reviewFill({ due: [lec, gu] }, 'physics', 12).items.length, 1, 'the next one must fit');
  assert.strictEqual(SP.reviewFill({ due: [] }, 'physics', 60), null);
});

test('on a planned day the filler becomes a named revision block for that subject; independent problems only when nothing is due', () => {
  const lab = { syl: { courses: {}, order: {}, revs: [], hw: [] }, sched: { wake: { [MON]: 720 } } };
  const rows = SP.templateDay(lab, MON, 1, null, Object.assign({}, C0, { due: [Object.assign({}, maths), Object.assign({}, lec)] })).rows.filter(r => r.kind === 'study' && r.subj === 'maths');
  assert.strictEqual(rows[0].title, 'Revision · skill: Log rules · then independent problems');
  assert.strictEqual(rows[0].task.items.map(x => x.id).join(), 's2'); assert.strictEqual(rows[0].task.type, 'review');
  assert.match(rows[1].title, /^Maths · independent problems/);
  const none = SP.templateDay(lab, MON, 1, null, Object.assign({}, C0, { due: [] })).rows.find(r => r.kind === 'study' && r.subj === 'maths');
  assert.match(none.title, /^Maths · independent problems/);
});

function loadRS(L, blocks) {
  const M = { L, PANELS: { revision: () => '', srs: () => '', cultivation: () => '' }, ACTIONS: {}, FORMS: {}, esc: s => String(s), save() {}, render() {}, K() {}, today: () => '2026-12-12', chName: () => '', onBreak: () => false };
  let refreshed = 0;
  const win = { MoonLab: M, addEventListener() {}, __kgTableCtl: () => '<section>table</section>', __kgDueAll: () => null, __kgSrDue: () => 0, localStorage: { getItem: () => null, setItem() {} },
    KgCult: { readStore: () => ({ ev: [], log: [], skills: {} }), guForChapter: () => '' }, KgReviewCore: { V: {} }, KgQuarters: { selected: () => '' }, KgProof: {},
    StudyPlan: { reviewBlocks: () => blocks }, HabitDesk: { refresh: () => { refreshed++; } }, __kgReviewOnly: b => b.items.map(x => x.type === 'lecture' ? 'lec:' + x.id : 'sk:' + x.sk).join(',') };
  const ctx = { setInterval() {}, setTimeout() {}, confirm: () => true, window: win, document: { addEventListener() {}, createElement: () => ({}), head: { appendChild() {} }, getElementById: () => null, querySelectorAll: () => [], activeElement: null }, JSON, Math, String, Object, Array, Set, Map, Date, Number, RegExp, console };
  vm.runInNewContext(rsSrc, ctx); return { M, win, refreshed: () => refreshed };
}

test('the table lists today\'s revision blocks item by item: Swap takes one off today\'s blocks, Start with Iroha preloads exactly them', () => {
  const L = {}, b = { title: 'Revision · lecture check: MISL 8 · Gu check: Vectors', subj: 'physics', items: [{ type: 'lecture', id: 'l8', name: 'MISL 8', minutes: 10 }, { type: 'gu', id: 'p11:Vectors|v1', sk: 's9', name: 'Vectors', minutes: 8 }] };
  const { M, win, refreshed } = loadRS(L, [b]), t = win.__kgTableCtl();
  for (const w of ['REVISION BLOCKS TODAY · 1', '<b>Revision · lecture check: MISL 8 · Gu check: Vectors</b>', 'MISL 8 · lecture check · ~10 min', 'Vectors · Gu check · ~8 min', 'data-tq="kgswap" data-v="gu:p11:Vectors|v1"', 'data-ws="start" data-v="physics" data-only="lec:l8,sk:s9"'])
    assert.ok(t.includes(w), w);
  M.ACTIONS.kgswap({ dataset: { v: 'lecture:l8' } }); M.ACTIONS.kgswap({ dataset: { v: 'lecture:l8' } });
  assert.deepStrictEqual(JSON.parse(JSON.stringify(L.dueSkip)), { d: '2026-12-12', keys: ['lecture:l8'] }); assert.strictEqual(refreshed(), 2);
  assert.strictEqual(loadRS({}, []).win.__kgTableCtl(), '<section>table</section>', 'nothing extra without revision blocks');
});

test('wiring: the planner reads the due list without swapped items, starting a planned block opens Iroha with its items', () => {
  for (const w of ['germanUnit:+S.germanUnit||0,due:dueFor(L,dayIso,ctx)});', "const sk=L&&L.dueSkip&&L.dueSkip.d===day?L.dueSkip.keys||[]:[];try{return window.KgDue.items().filter(x=>!sk.includes(x.type+':'+x.id));}",
    'async function start(subj, only, extras = false) {', 'if (only && !only.lecs.includes(e.id)) continue;', '(only ? only.sks.includes(s.id) : s.next && s.next <= d && s.lastTested !== d',
    "if (k === 'start') {", "M.srStart?.();", "else start(b.dataset.v || '', b.dataset.only ? onlyOf(b.dataset.only) : null, b.dataset.mode === 'extras');", "hard:false});try{window.__kgReviewStart&&window.__kgReviewStart(b.title);window.__kgRevStart&&window.__kgRevStart(b.title);}catch(e){}",
    "short: gu.split(':').slice(1).join(':'), sk: via ? via.id : '',", "return /^math/.test(s) ? 'maths' : /^phys/.test(s) ? 'physics' : /^chem/.test(s) ? 'chem' : /^m-/.test(c) ? 'maths'"]) assert.ok(html.includes(w), w);
});

test('a whole-lecture revision runs blank page, compare with notes, re-solve; at Done a tally turns wrong and slow examples into missed questions (never evidence)', () => {
  const L = { syl: { revs: [{ title: 'Motion in a Straight Line · lecture 8', subj: 'physics', done: false }] }, lectures: [{ id: 'l8', ch: 'p-misl', topic: 'MISL 8' }], skills: [{ id: 's8', lectures: ['l8'] }], attempts: [] };
  const { M, win } = loadRS(L, []);
  M.lecNotes = (subj, n) => subj === 'physics' && n === '8' ? { e: L.lectures[0], exact: true } : null; M.add = (d, k) => '2026-12-' + String(12 + k).padStart(2, '0'); M.uid = () => 'u';
  assert.strictEqual(win.__kgRevStart('Revise Motion in a Straight Line · lecture 8 · re-solve ALL class examples (once the lecture is finished)'), true);
  let t = win.__kgTableCtl();
  for (const w of ['REVISING · Motion in a Straight Line · lecture 8', 'Blank page first', 'data-tq="kgnotesopen" data-v="l8"', 'data-tq="kgrevstep" data-v="1">Done: blank page']) assert.ok(t.includes(w), w);
  M.ACTIONS.kgrevstep({ dataset: { v: '1' } }); assert.match(win.__kgTableCtl(), /✓ Blank page first[\s\S]*Done: compared/);
  assert.strictEqual(win.__kgRevStart('Revise Vectors · lecture 2 · re-solve'), false, 'only a revision on the plan');
  L.revTally = { title: 'Motion in a Straight Line · lecture 8', subj: 'physics', d: '2026-12-12', n: '8' };
  t = win.__kgTableCtl(); assert.ok(t.includes('RE-SOLVE TALLY · Motion in a Straight Line · lecture 8') && t.includes('data-tqf="kgtally"'));
  M.FORMS.kgtally({ wrong: '2, 5', slow: '5 7' });
  assert.strictEqual(L.attempts.map(a => [a.q, a.due, a.sk, a.lec, a.ok, a.src].join('|')).join('\n'), ['Re-solve Motion in a Straight Line · lecture 8 · class example 2|2026-12-13|s8|l8|false|resolve',
    'Re-solve Motion in a Straight Line · lecture 8 · class example 5|2026-12-13|s8|l8|false|resolve', 'Re-solve Motion in a Straight Line · lecture 8 · class example 7 (slow)|2026-12-14|s8|l8|false|resolve'].join('\n'));
  assert.ok(!('revTally' in L)); assert.ok(!win.__kgTableCtl().includes('RE-SOLVE TALLY'));
  assert.ok(html.includes("r.done = true; r.doneD = today(); L.revTally = { title: r.title, subj: r.subj, d: today(), n: (/·\\s*lecture\\s+(\\S+)/i.exec(r.title) || [])[1] || '' }; delete L.revNow;"));
});
