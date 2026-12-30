'use strict';
// Phase 4 (12 Dec 2026): Gu that fade and revive. Synthetic data only; no real model.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const src = html.match(/<script id="kg-local-day">([\s\S]*?)<\/script>/)[1] + '\n' + html.match(/<script id="kg-revsync-script">([\s\S]*?)<\/script>/)[1];
const GU = 'm11:Basic Mathematics', syl = { courses: { m11: { cls: 11, subj: 'maths', chapters: [['Basic Mathematics', 23]] } } };
function load(all, o = {}) {
  const store = Object.assign({ 'kg-cult-v1': JSON.stringify(o.cult || { skills: {}, ev: [], log: [] }) }, o.store || {}), shown = [];
  const M = { L: Object.assign({ syl, skills: [] }, o.L || {}), PANELS: { revision: () => '', srs: () => '', records: () => '', cultivation: () => '<gu page>' }, ACTIONS: {}, FORMS: {}, esc: s => String(s), save() {}, render() {}, K() {},
    today: () => '2026-12-12', chName: id => ({ 'm-basic-mathematics': 'Basic Mathematics' })[id] || '', onBreak: () => false };
  const el = () => ({ setAttribute() {}, remove() {}, className: '', innerHTML: '', textContent: '' });
  const win = { MoonLab: M, addEventListener() {}, __kgDueAll: () => all, __kgSrDue: () => 0, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } },
    KgCult: { readStore: ls => Object.assign({ ev: [], log: [], skills: {} }, JSON.parse(ls.getItem('kg-cult-v1') || '{}')), guForChapter: ch => ({ 'm-basic-mathematics': 'Basic Mathematics' })[ch] || '' }, KgReviewCore: { V: {} },
    KgQuarters: Object.assign({ selected: () => o.sel || '' }, o.Q || {}), KgProof: Object.assign({ keptOf: o.keptOf || (() => ({})) }, o.KP || {}), StudyPlan: o.SP, __fyQuotes: [['02', 'Fang Yuan', [[0, 1, 'As long as I want to go, there will be a road for me to step on.'], [1, 2, 'and then']]], ['11', 'Reverend Insanity', [[0, 1, 'Not a Fang Yuan line.']]]] };
  const ctx = { setInterval: o.setInterval || (() => {}), setTimeout() {}, confirm: o.confirm || (() => true), window: win, localStorage: win.localStorage, document: { addEventListener() {}, createElement: el, head: { appendChild() {} }, body: { appendChild: x => shown.push(x) }, getElementById: () => null, querySelectorAll: () => [], activeElement: null }, JSON, Math, String, Object, Array, Set, Map, Date, Number, RegExp, console };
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

test('records: an applied subject factor changes only the "recalled it" gaps of that subject; wrong and hinted stay short; reset restores', () => {
  const core = [...html.matchAll(/<script id="kg-review-core"[^>]*>([\s\S]*?)<\/script>/g)][0][1], w = {};
  vm.runInNewContext(core, { window: w, Math, String, Object, Array, Number, Date, JSON, RegExp, Set, Map, console });
  const C = w.KgReviewCore, s = subj => ({ lastTested: '2026-12-02', last: 'ok', subj }), at = (subj, v) => C.nextIvl(s(subj), v, '2026-12-12');
  assert.strictEqual([at('Maths', 'confident'), at('Maths', 'hesitant'), at('Physics', 'confident')].join(), '25,7,25');
  C.setFactors({ maths: 1.2, physics: 9 });
  assert.strictEqual([at('Maths', 'confident'), at('Maths', 'hesitant'), at('Maths', 'wrong'), at('Maths', 'hinted'), at('Physics', 'confident'), at('', 'confident')].join(), '30,8,1,3,25,25', 'physics ×9 is out of range and ignored');
  assert.strictEqual(C.again({ seen: '2026-12-02', seenOk: true, subj: 'Maths' }, 'confident', '2026-12-12', true), 30);
  C.setFactors({}); assert.strictEqual(at('Maths', 'confident'), 25);
});

test('records: forgetting speed needs 8 reviews after a gap; method yield; best slot never after 10 PM; the Sunday report reads real records only', () => {
  const log = [];
  for (let i = 0; i < 10; i++) log.push({ d: '2026-12-1' + (i % 9), sk: 's1', result: i < 9 ? 'ok' : 'miss', previousDate: '2026-12-01', ch: 'm-basic-mathematics' });
  for (let i = 0; i < 3; i++) log.push({ d: '2026-12-05', sk: 'p1', result: 'ok', previousDate: '2026-12-01', ch: 'p-motion-in-a-straight-line' });
  const at = (day, h) => new Date(2026, 11, day, h, 0).getTime(), ev = [9, 9, 10, 10, 11].map((d, i) => ({ id: 'e' + i, gu: GU, skill: i < 3 ? 'log' : 'exp', d: '2026-12-' + String(d).padStart(2, '0'), at: at(d, 10), how: 'independent' }));
  ev.push({ id: 'e9', gu: GU, skill: 'log', d: '2026-12-11', at: at(11, 23), how: 'independent' });
  const cult = { skills: { [GU]: { status: 'approved', list: [{ id: 'log', name: 'Logarithms' }, { id: 'exp', name: 'Exponentials' }] } }, ev, log: [] };
  const store = { 'kg-vit-v1': JSON.stringify({ d: '2026-12-12', lv: {}, log: [{ d: '2026-12-10', gu: GU, k: 'revived' }, { d: '2026-11-30', gu: 'p11:Units', k: 'revived' }] }) };
  const L = { log, skills: [{ id: 's1', subj: 'Maths', next: '2026-12-16' }, { id: 's2', next: '2026-12-30' }], lectures: [{ due: '2026-12-14' }], attempts: [{ ok: false, due: '2026-12-14' }, { ok: true, due: '2026-12-14' }], cards: [],
    flowLog: [{ act: 'worked', mins: 30, ev: 'indep', by: 'anthropic' }, { act: 'worked', mins: 30, ev: 'hint' }, { act: 'recall', mins: 10 }] };
  const { M, win } = load(lec('2026-12-13'), { L, cult, store, keptOf: () => ({ kept: true, next: '2026-12-15' }), M: { SECTIONS: { study: [] }, today: () => '2026-12-13' } });
  assert.strictEqual(win.KgRecords.forget(M.L).map(o => [o.s, o.n, o.f, o.enough].join(':')).join('|'), 'maths:10:1.2:true|physics:3:1:false|chem:0:1:false');
  assert.ok(M.SECTIONS.study.some(t => t[0] === 'records'));
  let p = M.PANELS.records();
  for (const w of ['📜 WHAT YOUR RECORDS SAY', '<b>Maths</b> · 10 reviews after a gap · 90% recalled · usual gap 13 days → you can wait longer (×1.2) <button type="button" class="kl-ghost" data-a="kgivlf" data-v="maths:1.2">Apply ×1.2</button>',
    '<b>Physics</b> · not enough reviews after a gap yet (3 of 8)', '<b>Worked example</b> · 60 min per success <span class="kl-small">(1 of 2 sessions, 60 min)</span>', '<b>Recall</b> · no checked success yet',
    'Morning (9 to 12) · 5', 'Your best slot for hard revision so far: <b>Morning (9 to 12)</b>. 1 came after 10 PM; that time is never suggested.',
    '🌙 Sunday cultivation report · 2026-12-07 to 2026-12-13', '<b>Grew:</b> Basic Mathematics Gu (6 checked successes)', '<b>Fading now:</b> none', '<b>Revived:</b> Basic Mathematics Gu</li>',
    '<b>Kept skills:</b> Basic Mathematics Gu 2 of 2', '<b>Due in the next 7 days:</b> 1 lecture check, 1 skill, 1 missed question, 2 Gu checks']) assert.ok(p.includes(w), w);
  M.ACTIONS.kgivlf({ dataset: { v: 'maths:1.2' } }); assert.strictEqual(JSON.stringify(M.L.ivlF), '{"maths":1.2}');
  assert.ok(load(lec('2026-12-13'), { cult: { skills: {}, ev: [ev[5]], log: [] }, M: { SECTIONS: { study: [] } } }).M.PANELS.records().includes('Needs 5 checked successes before 10 PM to suggest a slot (0 so far). 1 came after 10 PM; that time is never suggested.'), 'a late-only record is not reported as none');
  p = M.PANELS.records(); assert.ok(p.includes('applied ×1.2</span> <button type="button" class="kl-ghost" data-a="kgivlf" data-v="maths:1">Reset to ×1</button>') && !p.includes('Apply ×1.2'));
  M.ACTIONS.kgivlf({ dataset: { v: 'maths:1' } }); assert.strictEqual(JSON.stringify(M.L.ivlF), '{}');
  assert.match(win.KgDue.pinLine(), /📜 Your Sunday cultivation report is ready: Study › Records\./);
});

test('approvals inbox: lists what waits for your tap, points to where you decide, and approves nothing', () => {
  const L = { syl: Object.assign({}, syl, { pos: { m11: { chapter: 'Basic Mathematics' } } }), lectures: [{ id: 'l1', ch: 'm-basic-mathematics' }],
    skills: [{ id: 's1', name: 'Logs', ch: 'm-sets', lectures: ['l1'] }, { id: 's2', name: 'Log rules', ch: 'm-basic-mathematics', lectures: ['l1'] }] };
  const KP = { keptApproved: st => !!(st.approvals && st.approvals.ok), KEPT_RULES: [['Kept', '3 successes on 3 different days'], ['Proven', 'proof passed']] };
  const Q = { rankNow: () => ({ rank: { t: 'Rank 1 · initial · ready to accept' } }) };
  let r = load(lec('2026-12-12'), { L, KP, Q, cult: { skills: { [GU]: { status: 'draft', list: [] } }, ev: [], log: [] } });
  const before = r.store['kg-cult-v1'];
  assert.strictEqual(r.win.KgApprovals.list().map(x => x.k).join(), 'kept,list,chapters,rank');
  const c = r.M.PANELS.cultivation();
  for (const w of ['✋ WAITING FOR YOUR TAP · 4', '<b>Kept:</b> 3 successes on 3 different days', 'data-a="retapprove">Approve these four rules', 'data-qsel="m11:Basic Mathematics">Open its Gu',
    '1 skill filed under the wrong chapter or duplicated', 'data-v="revision">Open the chapter check', 'Rank 1 · initial: ready to accept', '<gu page>']) assert.ok(c.includes(w), w);
  assert.match(r.win.KgDue.pinLine(), /✋ 4 waiting for your tap: The kept-skill rule · Basic Mathematics Gu: its essential-skill list · … <button type="button" class="kl-ghost" data-tq="kgappr">Open<\/button>/);
  assert.strictEqual(r.store['kg-cult-v1'], before, 'showing the inbox changes nothing');
  r = load(lec('2026-12-12'), { L, KP, cult: { approvals: { ok: 1 }, skills: { [GU]: { status: 'approved', list: [{ id: 'log', name: 'Logarithms' }] } }, ev: [], log: [] } });
  assert.strictEqual(r.win.KgApprovals.list().map(x => x.k + (x.k === 'links' ? ':' + x.t : '')).join(), 'links:1 lecture skill to link to Gu skills,chapters');
});

test('cloud chip: says when the desk was last saved, warns after a day or when the other device is newer, silent without sync', () => {
  const at = Date.now(), chip = info => load(lec('2026-12-12'), { M: { syncInfo: () => info } }).win.KgSyncChip.chip(at);
  assert.strictEqual(chip({ on: false }), '');
  assert.match(chip({ on: true, auto: true, ts: at - 12 * 60000 }), /☁ Saved to the cloud 12 min ago\.<\/p>/);
  assert.match(chip({ on: true, auto: true, ts: at - 3 * 864e5 }), /kg-sync-warn">☁ Saved to the cloud 3 days ago\. <button type="button" class="kl-ghost" data-tq="syncpush">Save now<\/button>/);
  assert.match(chip({ on: true, auto: false, ts: at - 3600e3 }), /1 h ago · automatic saving is off\. <button/);
  assert.match(chip({ on: true, auto: true, ts: at, newer: true }), /Your other device saved newer data\. <button type="button" class="kl-ghost" data-tq="syncpull">Load it here/);
  assert.match(chip({ on: true, auto: true, ts: 0 }), /Not saved to the cloud yet/);
  for (const w of ["setInterval(() => soonTick(), 20000);",
    "document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') autoPush(); });", "if (s.code && s.auto !== false && !busy && fingerprint() !== s.fp) push(false);"]) assert.ok(html.includes(w), w);
});

test('10 PM shutdown: after 10 PM starting study asks once a night and is noted; before 10 nothing asks; the bedtime card comes once', () => {
  let asked = 0, say = false; const at = (d, h, m = 0) => new Date(2026, 11, d, h, m);
  const r = load(lec('2026-12-12'), { confirm: () => { asked++; return say; } }), E = r.win.KgEvening, L = r.M.L;
  assert.strictEqual(E.gate('x', at(12, 21, 59)), true); assert.strictEqual(asked, 0);
  assert.strictEqual(E.gate('a study session', at(12, 22, 30)), false); assert.strictEqual(asked, 1); assert.strictEqual(L.lateOk, undefined);
  say = true; assert.strictEqual(E.gate('a study session', at(12, 22, 31)), true); assert.strictEqual(L.lateOk, '2026-12-12'); assert.strictEqual(L.lateLog.length, 1);
  assert.strictEqual(E.gate('an Iroha review block', at(13, 1, 0)), true); assert.strictEqual(asked, 2, 'after midnight is still the same night');
  assert.strictEqual(E.gate('x', at(13, 22, 5)), true); assert.strictEqual(asked, 3, 'the next night asks again');
  r.store['kg-late-gate'] = '0'; assert.strictEqual(E.gate('x', at(14, 23, 0)), true); assert.strictEqual(asked, 3);
  assert.strictEqual(E.tick(at(13, 1, 5)), 'bed'); assert.strictEqual(E.tick(at(13, 1, 20)), '', 'once a night'); assert.strictEqual(E.tick(at(13, 15, 0)), '');
  assert.match(E.eveLine(at(12, 23, 0)), /🌙 Study is done for today\. The evening is yours: <a class="kl-ghost kg-visit" href="universe\.html\?arrive=1"/); assert.strictEqual(E.eveLine(at(12, 20, 0)), '');
  for (const w of ["if(!comeback&&kind==='study'&&window.__kgLateGate&&!window.__kgLateGate('a study session'))throw new Error('Study is closed after 10 PM. The evening is yours.');",
    "if (window.__kgLateGate && !window.__kgLateGate('an Iroha review block')) return say('Study is closed after 10 PM. The evening is yours.');"]) assert.ok(html.includes(w), w);
});

test('study tab groups: Learn, Practice, Review, Grow; each group goes to its remembered tab; unknown tabs join Learn', () => {
  const T = load(lec('2026-12-12')).win.KgTabGroups;
  const ids = ['session', 'practice', 'exams', 'paper', 'recall', 'srs', 'reviewroom', 'rocket', 'project', 'revision', 'cultivation', 'records', 'astro', 'newthing'];
  assert.strictEqual(ids.map(T.groupOf).join(), 'learn,practice,practice,practice,review,review,review,learn,learn,review,grow,grow,learn,learn');
  const row = T.groupRow(ids, 'srs', { practice: 'paper', grow: 'gone' });
  assert.match(row, /data-v="session" data-kg-group="learn">📖 Learn<small> · 5<\/small>/);
  assert.match(row, /data-v="paper" data-kg-group="practice">🎯 Practice<small> · 3/, 'remembered tab');
  assert.match(row, /data-v="srs" data-kg-group="review" aria-current="true">🔁 Review<small> · 4/);
  assert.match(row, /data-v="cultivation" data-kg-group="grow">⛰ Grow<small> · 2/, 'a remembered tab that is gone falls back to the first');
  assert.strictEqual(T.groupRow(['session', 'cultivation'], 'session', {}).includes('Practice'), false, 'empty groups are left out');
});

test('weekly drill: the most common miss cause of the last 4 weeks becomes one 20-minute drill; done hides it for the week', () => {
  const at = (d, cause, ok = false, ch) => ({ d, ok, cause, ch });
  const L = { attempts: [at('2026-12-10', 'knowledge gap', false, 'm-basic-mathematics'), at('2026-12-09', 'knowledge gap', false, 'm-basic-mathematics'),
    at('2026-12-01', 'careless slip'), at('2026-11-10', 'careless slip'), at('2026-11-12', 'careless slip'), at('2026-12-11', 'misread', true)] };
  const r = load(lec('2026-12-12'), { L }), D = r.win.KgDrill;
  r.store['ame-habit-v1'] = JSON.stringify({ mistakes: [{ cause: 'careless slip', created: '2026-12-05' }] });
  const p = D.pick('2026-12-12');
  assert.deepStrictEqual([p.cause, p.n, p.tot, p.wk, p.done], ['knowledge gap', 2, 4, '2026-12-07', false], 'older than 4 weeks and right answers are left out; a tie goes to the knowledge gap');
  assert.match(D.card('2026-12-12'), /Re-learn, then 5 basics<\/b> · your most common miss lately is <b>knowledge gap<\/b> \(2 of 4 in 4 weeks\)[\s\S]*Re-read the key idea of Basic Mathematics[\s\S]*data-a="kgdrilldone"[\s\S]*never counts toward a Gu/);
  assert.match(r.win.KgDue.pinLine(), /🎯 This week's drill: knowledge gap · 20 min <button type="button" class="kl-ghost" data-tq="kgdrillgo">Open/);
  r.M.ACTIONS.kgdrilldone();
  assert.strictEqual(r.M.L.drills['2026-12-07'].cause, 'knowledge gap');
  assert.match(D.card('2026-12-12'), /✓ Done for this week: Re-learn, then 5 basics/); assert.ok(!r.win.KgDue.pinLine().includes('drill'));
  assert.strictEqual(D.pick('2026-12-14').done, false, 'a new week brings it back');
  r.store['ame-habit-v1'] = '{}'; r.M.L.attempts = r.M.L.attempts.slice(0, 2); assert.strictEqual(D.pick('2026-12-12'), null, 'fewer than 3 misses: no drill');
});

test('one at a time: lecture checks then skills, one per screen; the buttons call the list\'s own actions; skip records nothing', () => {
  const all = { d: '2026-12-12', lectures: [{ id: 'e2', subj: 'Maths', topic: 'B', due: '2026-12-11' }, { id: 'e1', subj: 'Physics', topic: 'A', due: '2026-12-09' }],
    skills: [{ id: 's1', subj: 'Maths', name: 'Logs', next: '2026-12-10' }], misses: [{}], cards: [{}, {}] };
  const r = load(all), O = r.win.KgOne, calls = [];
  for (const k of ['kglecok', 'kglecshaky', 'kglecrev', 'skrec', 'skskip', 'kgsrgo']) r.M.ACTIONS[k] = b => calls.push(k + ':' + (b && b.dataset ? b.dataset.v + '/' + (b.dataset.k || '') : ''));
  const qu = O.queue();
  assert.strictEqual(qu.items.map(x => x.k + ':' + x.id).join(), 'lec:e1,lec:e2,skill:s1'); assert.strictEqual(qu.extra, 3);
  assert.match(O.screen(qu.items[0], 0, 3, 3), /1 OF 3 · LECTURE CHECK<\/p><h2>Physics · A<\/h2>[\s\S]*data-kgone="ok">Recalled it[\s\S]*data-kgone="help">Needed help[\s\S]*data-kgone="iroha">Revise with Iroha[\s\S]*data-kgone="skip">Skip for now[\s\S]*never count toward a Gu/);
  assert.match(O.screen(qu.items[2], 2, 3, 3), /3 OF 3 · SKILL<\/p><h2>Maths · Logs<\/h2>[\s\S]*data-kgone="later">Not today/);
  assert.match(O.screen(null, 3, 3, 3), /3 questions or cards are due too[\s\S]*data-kgone="srgo">Start the question session \(3\)/);
  O.open(); O.act('ok'); O.act('skip'); O.act('help');
  assert.strictEqual(calls.join(), 'kglecok:e1/,skrec:s1/hint', 'skip records nothing');
  O.act('srgo'); assert.strictEqual(calls.slice(-1)[0], 'kgsrgo:', 'the end hands over to the question session');
  O.open(); O.act('iroha'); assert.strictEqual(calls.slice(-1)[0], 'kglecrev:e1/');
});

test("what's new: shown once after an update, never on a fresh profile or during study, and Got it keeps it away", () => {
  let r = load(lec('2026-12-12')), N = r.win.KgNews;
  assert.strictEqual(N.show(), false, 'no desk data yet'); assert.strictEqual(r.store['kg-news-seen'], N.NEWS[0].v, 'a fresh profile skips this card');
  r = load(lec('2026-12-12'), { store: { 'kg-lab-v1': '{}' } }); N = r.win.KgNews;
  r.M.inStudy = () => true; assert.strictEqual(N.show(), false, 'not during a study block'); r.M.inStudy = () => false;
  assert.strictEqual(N.show(), true); const h = r.shown.slice(-1)[0].innerHTML; assert.ok(h.includes("✨ WHAT'S NEW · " + N.NEWS[0].t), h.slice(0, 120)); assert.match(h, /data-kgnews="ok">Got it/);
  assert.ok(h.includes(N.NEWS[0].items[0].slice(0, 30).replace(/&/g, '&amp;')), 'the newest notes');
  N.ok(); assert.strictEqual(r.store['kg-news-seen'], N.NEWS[0].v); assert.strictEqual(N.show(), false, 'once');
  assert.ok(N.NEWS.some(n => n.v === '2026-12-13' && n.items.some(x => /Waiting for your tap/.test(x))), 'the 13 Dec notes are kept');
  assert.ok(N.NEWS.every((n, i) => !i || n.v < N.NEWS[i - 1].v), 'newest first');
});

test('review load strip: 14 days of due reviews, overdue on today, exams marked, a spike called out', () => {
  const L = { lectures: [{ due: '2026-12-01' }, { due: '2026-12-13' }, { due: '2026-12-13', astro: true }, { due: '2027-01-30' }],
    skills: [{ next: '2026-12-12' }, { next: '2026-12-13', snooze: '2026-12-15' }], attempts: [{ ok: false, due: '2026-12-20' }, { ok: true, due: '2026-12-20' }],
    cards: Array.from({ length: 9 }, () => ({ due: '2026-12-18' })), sched: { exams: [{ from: '2026-12-21', name: 'Unit test 3' }, { from: '2027-02-01', name: 'Later' }] } };
  const K = load(lec('2026-12-12'), { L }).win.KgLoad, xs = K.load('2026-12-12');
  assert.strictEqual(xs.length, 14); assert.strictEqual(xs.map(x => x.n).join(), '2,1,0,1,0,0,9,0,1,0,0,0,0,0');
  assert.strictEqual(xs[9].exam.join(), 'Unit test 3');
  const h = K.strip('2026-12-12');
  assert.match(h, /📈 REVIEWS DUE · NEXT 14 DAYS · 14/); assert.match(h, /9 reviews land on Friday 18 Dec/); assert.match(h, /🎓 Unit test 3 on Mon 21 Dec/);
  assert.match(h, /aria-label="Reviews due per day for 14 days: 2, 1, 0, 1, 0, 0, 9, 0, 1, 0, 0, 0, 0, 0"/);
  assert.strictEqual(load(lec('2026-12-12')).win.KgLoad.strip('2026-12-12'), '', 'nothing due and no exam: no strip');
});

test('(13 Dec 2026) the load strip counts like the Due list: a skill is not counted on a day its own lecture check is due', () => {
  const L = { lectures: [{ id: 'l1', due: '2026-12-10' }, { id: 'l2', due: '2026-12-15' }], skills: [{ id: 's1', next: '2026-12-09', lectures: ['l1'] }, { id: 's2', next: '2026-12-15', lectures: ['l2'] }, { id: 's3', next: '2026-12-14', lectures: ['l2'] }, { id: 's4', next: '2026-12-12', lectures: [] }] };
  const xs = load(lec('2026-12-12'), { L }).win.KgLoad.load('2026-12-12');
  assert.strictEqual(xs.slice(0, 4).map(x => x.n).join(), '2,0,1,1', 'today: l1 + s4 (s1 hidden by l1); 14th: s3; 15th: l2 (s2 hidden)');
});

test('(13 Dec 2026) the load strip marks each reserved exam day, also inside an exam period that began earlier', () => {
  const L = { lectures: [{ due: '2026-12-12' }], sched: { exams: [{ from: '2026-12-08', end: '2026-12-20', name: 'Diploma exams', days: [{ d: '2026-12-13', at: 600 }, { d: '2026-12-16', at: 600 }] }, { from: '2026-12-22', name: 'Unit test' }] } };
  const xs = load(lec('2026-12-12'), { L }).win.KgLoad.load('2026-12-12');
  assert.deepStrictEqual(xs.map(x => x.exam.join()).map((e, i) => e ? i + ':' + e : '').filter(Boolean), ['1:Diploma exams', '4:Diploma exams', '10:Unit test']);
});

test('text size: small, normal or large, saved on this device and applied to the whole page', () => {
  const r = load(lec('2026-12-12')), T = r.win.KgText;
  assert.strictEqual(T.cur(), 'm'); assert.match(T.card(), /data-v="m" aria-pressed="true"/);
  r.M.ACTIONS.kgtext({ dataset: { v: 'l' } }); assert.strictEqual(r.store['kg-text'], 'l'); assert.strictEqual(T.cur(), 'l');
  r.M.ACTIONS.kgtext({ dataset: { v: 'huge' } }); assert.strictEqual(r.store['kg-text'], 'l', 'unknown sizes are ignored');
  assert.ok(html.includes("<script id=\"kg-text-size\">"), 'applied before anything draws');
  assert.ok(html.indexOf('<script id="kg-text-size">') < html.indexOf('<script id="kg-local-day">'));
});

test('pinboard limit: at most 5 desk lines in their order, the rest folded under "N more"', () => {
  const r = load(lec('2026-12-12')), P = r.win.KgPinLimit, b = n => Array.from({ length: n }, (_, i) => `<p class="kl-small">line ${i + 1}</p>`);
  assert.strictEqual(P.limit(b(5)), b(5).join(''), 'five or fewer stay as they are');
  const h = P.limit(b(7));
  assert.ok(h.startsWith(b(5).join('') + '<details class="kg-pin-more"><summary class="kl-small">2 more</summary><p class="kl-small">line 6</p><p class="kl-small">line 7</p></details>'));
  assert.strictEqual(typeof r.win.KgDue.pinLine(), 'string', 'without a real DOM the lines pass through');
});

test('revive this Gu: the most faded Gu with overdue lecture checks gets one pinboard line that preloads exactly those items', () => {
  const r = load(lec('2026-11-20')), b = r.win.KgRevive.pick();
  assert.ok(b, 'an overdue lecture check makes its Gu fade');
  assert.strictEqual(b.gu, GU); assert.strictEqual(b.only, 'lec:l1'); assert.ok(b.days >= 1);
  assert.match(r.win.KgDue.pinLine(), /🌱 Revive Basic Mathematics Gu[^:]*: 1 overdue <button type="button" class="kl-ghost" data-ws="start" data-v="" data-only="lec:l1">Revive this Gu<\/button>/);
  assert.strictEqual(load(lec('2026-12-30')).win.KgRevive.pick(), null, 'nothing overdue: no line');
});

test('simple mode: a switch in Appearance hides Records, ranks and the Rocket tabs; off by default; nothing is deleted', () => {
  const r = load(lec('2026-12-12')), S = r.win.KgSimple;
  assert.strictEqual(S.on(), false); assert.strictEqual(S.HIDE.join(), 'rocket,project,records');
  r.M.ACTIONS.kgsimple(); assert.strictEqual(r.store['kg-simple'], '1'); assert.strictEqual(S.on(), true); assert.match(S.card(), /data-a="kgsimple" checked/);
  r.M.ACTIONS.kgsimple(); assert.strictEqual(S.on(), false);
  for (const w of ["const simple = window.KgSimple && window.KgSimple.on() ? window.KgSimple.HIDE.filter(id => id !== tab) : [];", "const k2 = kids.filter(x => !/^\\s*🏔/.test(x.textContent || ''));"]) assert.ok(html.includes(w), w);
});

test('planned vs done: this week so far and the 3 before, never today; subject balance over 28 days', () => {
  const L = { planLog: { '2026-12-07': 8, '2026-12-08': 8, '2026-12-12': 8, '2026-11-16': 6 } };
  const r = load(lec('2026-12-12'), { L }), P = r.win.KgPvd; assert.ok(P, 'Records exists in the loader');
  r.win.HabitDesk = { minutes: d => ({ '2026-12-07': 300, '2026-12-08': 420, '2026-12-12': 999, '2026-11-17': 60 })[d] || 0 };
  r.store['ame-habit-v1'] = JSON.stringify({ sessions: [{ date: '2026-12-01', subject: 'Maths', minutes: 90 }, { date: '2026-12-02', subject: 'Physics', minutes: 60 }, { date: '2026-12-12', subject: 'Chemistry', minutes: 500 }, { date: '2026-11-01', subject: 'Chemistry', minutes: 50 }] });
  assert.strictEqual(P.weeks('2026-12-12').map(x => x.start + ':' + x.P + '/' + x.A).join(), '2026-11-16:360/60,2026-11-23:0/0,2026-11-30:0/0,2026-12-07:960/720');
  const b = P.balance('2026-12-12'); assert.strictEqual(b.tot, 150); assert.strictEqual(b.pct('Maths'), 60);
  const h = P.card('2026-12-12');
  assert.match(h, /This week so far<\/span> <b>12 h<\/b> of 16 h planned \(75%\)/); assert.match(h, /Maths 60% · Physics 40% · Chemistry 0%/); assert.ok(!h.includes('999') && !h.includes('16.6 h'), 'today is never counted');
});

test('next-gate checklist: each missing criterion of the current stage links to where you can work on it', () => {
  const r = load(lec('2026-12-30')), G = r.win.KgGate, went = [];
  assert.strictEqual(JSON.stringify(G.where('Maths: 12.5% of 30%')), JSON.stringify({ s: 'study', v: 'cultivation', l: 'See each Gu\u2019s next step' }));
  assert.strictEqual(G.where('Physics Class 11: 3 chapters below learning').v, 'cultivation');
  assert.strictEqual(G.where('Chemistry Class 12 progress: 0% of 20%').v, 'session');
  for (const t of ['maths bank: 20% of 50%', 'external B2 certificate not recorded', 'definition: Rank 3 criteria']) assert.strictEqual(G.where(t), null, t);
  const h = G.list(['Maths: 12% of 30%', 'external B2 certificate not recorded']);
  assert.strictEqual((h.match(/<li>☐ /g) || []).length, 2); assert.strictEqual((h.match(/data-a="kggate"/g) || []).length, 1);
  assert.strictEqual((G.list(['Maths: 1% of 5%', 'Physics: 1% of 5%', 'Chemistry: 1% of 5%']).match(/data-a="kggate"/g) || []).length, 1, 'one button per destination');
  r.M.go = (s, v) => went.push(s + ':' + v); r.M.ACTIONS.kggate({ dataset: { s: 'study', v: 'cultivation' } }); r.M.ACTIONS.kggate({ dataset: {} });
  assert.deepStrictEqual(went, ['study:cultivation']);
  assert.ok(html.includes("(g.kind === 'current' && window.KgGate ? window.KgGate.list(g.left) : `<p class=\"kl-small\">Remaining: "), 'only the current stage becomes a checklist');
});

test('easy first day back: after 2+ missed days, today keeps the 5 most urgent reviews, the rest spread once, with Undo', () => {
  const lectures = Array.from({ length: 25 }, (_, i) => ({ id: 'e' + i, due: '2026-12-01', ch: 'm-basic-mathematics' }));
  const r = load(lec('2026-12-30'), { L: { lectures } }), B = r.win.KgBack, L = r.M.L;
  r.M.spreadAll = d => lectures.slice(20).map((x, i) => [{ type: 'lecture', id: x.id }, '2026-12-1' + (3 + Math.floor(i / 20))]);
  r.win.KgDue.items = () => lectures.map(x => ({ type: 'lecture', id: x.id }));
  r.win.HabitDesk = { history: () => ({ statuses: { '2026-12-09': 'study', '2026-12-10': 'miss', '2026-12-11': 'grace' } }) };
  assert.strictEqual(B.missedBefore('2026-12-12'), 2);
  const b = B.check('2026-12-12'); assert.ok(b); assert.strictEqual(b.n, 5); assert.strictEqual(lectures[24].due, '2026-12-13'); assert.strictEqual(lectures[0].due, '2026-12-01');
  assert.strictEqual(B.check('2026-12-12'), null, 'once a day');
  assert.match(r.win.KgDue.pinLine(), /👋 Welcome back\. After 2 missed days, today keeps the 5 most urgent reviews; the other 5 moved/);
  lectures[23].due = '2026-12-20'; // reviewed or moved since: Undo leaves it alone
  assert.strictEqual(B.undo(), 4); assert.strictEqual(lectures[24].due, '2026-12-01'); assert.strictEqual(lectures[23].due, '2026-12-20');
  assert.ok(!r.win.KgDue.pinLine().includes('Welcome back'));
  L.backSpread = null; r.win.HabitDesk = { history: () => ({ statuses: { '2026-12-10': 'miss', '2026-12-11': 'study' } }) };
  // (16 Dec 2026) the ceiling is every day, not only the first day back: today keeps the 5 most urgent, the rest move on
  const b2 = B.check('2026-12-12'); assert.ok(b2, 'a full day still keeps the ceiling'); assert.strictEqual(b2.n, 5);
  assert.match(r.win.KgDue.pinLine(), /today keeps the 5 most urgent reviews; the other 5 moved/);
  assert.ok(!r.win.KgDue.pinLine().includes('Welcome back'), 'no welcome-back line when nothing was missed');
  const mb = st => { r.win.HabitDesk = { history: () => ({ statuses: st }) }; return B.missedBefore('2026-12-14'); };
  assert.strictEqual(mb({ '2026-12-11': 'miss', '2026-12-12': 'miss', '2026-12-13': 'rest' }), 2, 'a Sunday rest between is stepped over');
  assert.strictEqual(mb({ '2026-12-10': 'miss', '2026-12-11': 'rest', '2026-12-12': 'miss', '2026-12-13': 'rest' }), 2, 'rest days are not counted');
  assert.strictEqual(mb({ '2026-12-10': 'miss', '2026-12-11': 'rest', '2026-12-12': 'rest', '2026-12-13': 'rest' }), 0, 'more than 2 rest days in a row end the walk');
  assert.strictEqual(mb({ '2026-12-12': 'study', '2026-12-13': 'rest' }), 0, 'studied before the rest day');
  r.win.HabitDesk = { history: () => ({ statuses: { '2026-12-10': 'miss', '2026-12-11': 'miss' } }) }; r.win.KgDue.items = () => lectures.slice(0, 5).map(x => ({ type: 'lecture', id: x.id }));
  assert.strictEqual(B.check('2026-12-12'), null, '5 or fewer due: nothing moves');
});

test('a spread made earlier today with the old 20 cap re-runs when the cap is 5', () => {
  const lectures = Array.from({ length: 25 }, (_, i) => ({ id: 'e' + i, due: '2026-12-01', ch: 'm-basic-mathematics' }));
  const r = load(lec('2026-12-30'), { L: { lectures } }), B = r.win.KgBack, L = r.M.L;
  r.win.KgDue.items = () => lectures.slice(0, 20).map(x => ({ type: 'lecture', id: x.id }));
  r.M.spreadAll = d => lectures.slice(5, 20).map((x, i) => [{ type: 'lecture', id: x.id }, '2026-12-1' + (3 + Math.floor(i / 5))]);
  L.backSpread = { d: '2026-12-12', missed: 0, n: 5, undo: [], cap: 20 };
  const b = B.check('2026-12-12');
  assert.ok(b, 're-runs when the cap changed');
  assert.strictEqual(b.cap, 5);
  assert.strictEqual(b.n, 15);
  assert.strictEqual(lectures[5].due, '2026-12-13');
  assert.strictEqual(lectures[0].due, '2026-12-01');
  assert.strictEqual(B.check('2026-12-12'), null, 'then once a day at the new cap');
});

test('hint cost: the review block says a hinted answer comes back sooner but is not evidence, matching the grading', () => {
  assert.ok(html.includes("<p class=\"kws-f\">💡 Hints are fine to ask for. A hinted answer brings that question back sooner, but it doesn't count as evidence for your Gu.</p>"));
  assert.ok(html.includes("hinted: { r: 'hint', score: 45, label: 'right after real hints' }"), 'hinted answers are graded hint, never ok');
});

test('Fang Yuan line of the week: Mondays only, one real line from the popup clip list, Fang Yuan as speaker only', () => {
  const r = load(lec('2026-12-30')), F = r.win.KgFyWeek;
  r.win.__fyQuotes = [[1, 'Fang Yuan', [[0, 0, 'A real line from the clip.'], [0, 0, 'no ending punctuation'], [0, 0, 'x'.repeat(150) + '.']]], [2, 'Bai Ning Bing', [[0, 0, 'Not his line.']]]];
  assert.strictEqual(F.lines().join('|'), 'A real line from the clip.');
  assert.strictEqual(F.pick('2026-12-14'), 'A real line from the clip.', 'Monday');
  assert.strictEqual(F.pick('2026-12-15'), '', 'Tuesday: nothing');
  assert.ok(!r.win.KgDue.pinLine().includes('Fang Yuan'), 'the stub day is a Saturday');
  r.win.__fyQuotes = []; assert.strictEqual(F.pick('2026-12-14'), '', 'no clips, no line: nothing is made up');
});

test('exam-eve card: the day before a reserved exam time, with when to leave, a light review, what to pack and the usual bedtime', () => {
  const sched = { exams: [{ id: 'ex1', name: 'Diploma exams', from: '2026-12-01', end: '2026-12-20', days: [{ d: '2026-12-13', at: 540, len: 180, travel: 45 }, { d: '2026-12-18', at: 840, len: 180 }] }] };
  const r = load(lec('2026-11-20'), { L: { sched } }), E = r.win.KgExamEve;
  assert.strictEqual(JSON.stringify(E.eve('2026-12-12')), JSON.stringify({ name: 'Diploma exams', at: 540, leave: 495 }));
  const h = r.win.KgDue.pinLine();
  assert.match(h, /^<p class="kl-small">🎓 <b>Diploma exams (tomorrow|today) at 9:00 AM<\/b> · leave by 8:15 AM\. Tonight: a light review only \(BMS 17\), nothing new\./);
  assert.match(h, /Bedtime as always: 1:30 AM\./);
  assert.match(E.card('2026-12-12', new Date(2026, 11, 12, 21, 0)), /Diploma exams tomorrow at 9:00 AM/);
  assert.match(E.card('2026-12-12', new Date(2026, 11, 13, 1, 25)), /Diploma exams today at 9:00 AM/, 'after midnight the study day is still the eve, but the exam is today');
  assert.strictEqual(E.eve('2026-12-17').leave, 795, 'travel defaults to 45 minutes'); assert.strictEqual(E.card('2026-12-14'), '', 'no exam tomorrow: nothing');
});

test('park it: a one-tap button during a study block opens quick capture (the inbox), and only then', () => {
  for (const w of ["const M = window.MoonLab; if (!M || !M.capture || !M.inStudy || !document.createElement) return;", "on = !!M.inStudy() && !document.getElementById('kg-cap');", "btn.addEventListener('click', () => { M.capture('', 'note'); setTimeout(sync, 0); });"]) assert.ok(html.includes(w), w);
  assert.ok(html.indexOf('M.capture = capture') < html.indexOf("btn.id = 'kg-park'"), 'quick capture is defined before Park it loads');
  assert.doesNotThrow(() => load(lec('2026-12-30')), 'the stub desk without capture skips it quietly');
});

test('shortcut sheet: ? lists only shortcuts the desk really has', () => {
  const r = load(lec('2026-12-30')), K = r.win.KgKeys; assert.ok(K && Array.isArray(K.KEYS));
  assert.strictEqual(K.KEYS.map(k => k[0]).join(' | '), 'Ctrl+K or / | ↑ ↓ then Enter | Alt+N | Enter | Esc | ?');
  for (const w of ["if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') { open(); e.preventDefault(); return; }", "if (e.key === '/') { open(); e.preventDefault(); }",
    "if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'n') { e.preventDefault(); capture(); }", "if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey && !typing(e.target)) { e.preventDefault(); show(); }"]) assert.ok(html.includes(w), w);
});

test('pace line (#20): on Sundays only, from the forecast against the 24-month aim; quiet without confirmed counts or history', () => {
  const fc = o => ({ forecast: () => Object.assign({ complete: true, per: { maths: { rem: 100 }, physics: { rem: 60 }, chem: { rem: 40 } }, actual: { weeksLow: 60, weeksHigh: 80, weeksUsed: 4 } }, o) });
  const mk = (SP, since = '2026-11-01') => { const r = load(lec('2026-12-30'), { SP, L: { sched: { since } } }); r.M.weeksHistory = () => [600, 700]; return r; };
  let r = mk(fc()); const P = r.win.KgPace;
  assert.strictEqual(P.line('2026-12-14'), '', 'Monday: nothing');
  assert.match(P.line('2026-12-13'), /📈 On pace for the 24-month aim \(forecast 60–80 weeks at your last 4 weeks' pace, 98 left in the aim\)/);
  r = mk(fc({ actual: { weeksLow: 90, weeksHigh: 110, weeksUsed: 3 } }));
  assert.match(r.win.KgPace.line('2026-12-13'), /Close to the 24-month aim: the forecast range overlaps it/);
  r = mk(fc({ actual: { weeksLow: 108, weeksHigh: 132, weeksUsed: 4 } }));
  assert.match(r.win.KgPace.line('2026-12-13'), /About 17 lectures behind the 24-month aim .*not to add hours/, 'behind by 10 weeks at 200/120 lectures a week');
  assert.ok(r.win.KgDue.pinLine.toString().length > 0);
  r = mk(fc({ complete: false })); assert.strictEqual(r.win.KgPace.line('2026-12-13'), '', 'counts not confirmed');
  r = mk(fc({ actual: null })); assert.strictEqual(r.win.KgPace.line('2026-12-13'), '', 'under 2 weeks of history');
  r = load(lec('2026-12-30')); assert.strictEqual(r.win.KgPace.line('2026-12-13'), '', 'no planner');
});

test('feeding plan (#49): Records names the most faded Gu with overdue checks; one tap gives each a day; that day the pinboard offers Iroha', () => {
  const r = load(lec('2026-12-03')), F = r.win.KgFeed, M = r.M;
  const ps = F.picks(); assert.strictEqual(ps.length, 1); assert.strictEqual(ps[0].days, 9);
  assert.match(M.PANELS.records(), /🌱 FEEDING PLAN · THIS WEEK[\s\S]*<b>Basic Mathematics Gu<\/b> \(withering, 9 days, 1 overdue\)[\s\S]*data-a="kgfeedplan">Give each one a day: Sun/);
  const due0 = JSON.stringify(M.L.lectures);
  M.ACTIONS.kgfeedplan(); assert.strictEqual(JSON.stringify(M.L.feedPlan.days), JSON.stringify([{ d: '2026-12-13', gu: ps[0].gu }]));
  assert.strictEqual(JSON.stringify(M.L.lectures), due0, 'no review date moves');
  assert.match(M.PANELS.records(), /Sun 2026-12-13 · Basic Mathematics Gu[\s\S]*data-a="kgfeedclear"/);
  assert.strictEqual(F.line('2026-12-12'), '', 'not its day');
  assert.match(F.line('2026-12-13'), /🌱 Today's feeding: Basic Mathematics Gu, 1 overdue <button[^>]*data-ws="start" data-v="" data-only="lec:[^"]+">Feed it with Iroha<\/button>/);
  M.ACTIONS.kgfeedclear(); assert.strictEqual(M.L.feedPlan, undefined);
  assert.strictEqual(load(lec('2027-01-30')).win.KgFeed.card(), '', 'nothing faded: no card');
});

test('day close (idea #2): three taps from 9:30 PM, the third fills tomorrow, a prepared tomorrow is kept, Change asks again', () => {
  const add = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const SP = { templateDay: () => ({ rows: [{ kind: 'study', title: 'Physics · Rotation L4' }, { kind: 'meal', title: 'Lunch' }, { kind: 'study', title: 'Physics · Rotation L4' }, { kind: 'study', title: 'Courses · ML' }, { kind: 'study', title: 'Maths · BMS 18' }] }) };
  const { win, M } = load(lec('2026-12-20'), { SP, M: { add } }), C = win.KgDayClose, eve = new Date('2026-12-12T22:05:00'), noon = new Date('2026-12-12T13:00:00');
  assert.strictEqual(C.line(noon), '', 'quiet before 9:30 PM');
  assert.match(C.line(eve), /Close the day · 1 of 3\.<\/b> What went well\?.*data-s="well" data-v="block"/);
  C.answer('well', 'own', eve); assert.match(C.line(eve), /2 of 3\.<\/b> What got in the way\?/);
  C.answer('way', 'phone', eve); const s3 = C.line(eve);
  assert.match(s3, /3 of 3\.<\/b> Tomorrow's first block\?/); assert.ok(s3.includes('data-v="b0">Physics · Rotation L4') && s3.includes('data-v="b1">Maths · BMS 18') && !s3.includes('Lunch') && !s3.includes('Courses'), s3);
  C.answer('first', 'b1', eve);
  assert.strictEqual(JSON.stringify([M.L.tomorrow.for, M.L.tomorrow.items[0], M.L.tomorrow.first]), JSON.stringify(['2026-12-13', 'Maths · BMS 18', 0]));
  assert.match(C.line(eve), /Day closed: got one right on my own; in the way: phone\. Tomorrow starts with Maths · BMS 18\./);
  C.answer('redo', '', eve); assert.match(C.line(eve), /1 of 3/); assert.strictEqual(M.L.tomorrow.items[0], 'Maths · BMS 18', 'Change keeps the prepared tomorrow');
  C.answer('well', 'block', eve); C.answer('way', 'nothing', eve);
  assert.match(C.line(eve), /Tomorrow is ready: Maths · BMS 18\..*data-v="keep"/); C.answer('first', 'keep', eve);
  assert.strictEqual(M.L.dayClose['2026-12-12'].first, 'kept');
  assert.match(C.line(new Date('2026-12-13T01:00:00')), /Day closed/, 'after midnight it is still the same study day');
  assert.strictEqual(C.line(new Date('2026-12-13T02:00:00')), '', 'quiet after bedtime');
});

test('day close wiring: the quarters card shows it too and redraws after a tap', () => {
  for (const w of ['<p>${u.line}</p>${dayClose()}</div>', "window.KgQuarters.remountSun = () => { if (document.getElementById('kqp-sun')) mountSun(true); };", 'window.KgQuarters.remountSun()'])
    assert.ok(html.includes(w), w);
});

test('retirement stamp (idea #30): five right in a row stamps the day once, joins the Gu history on the chapter home, never the level', () => {
  const add = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const at = [{ id: 'a1', ok: false, q: 'log(ab) slip', ch: 'm-basic-mathematics', st: 5, due: add('2026-12-12', 3650), lastSeen: '2026-12-12' },
    { id: 'a2', ok: false, q: 'old one', ch: 'm-basic-mathematics', st: 5, due: add('2026-11-30', 3650) },
    { id: 'a3', ok: false, q: 'still learning', ch: 'm-basic-mathematics', st: 3, due: '2026-12-20' }, { id: 'a4', ok: true, q: 'right first time', st: 9 }];
  let saved = 0; const { win, M } = load(lec('2026-12-20'), { L: { attempts: at }, M: { add, save() { saved++; } } }), Rt = win.KgRetire;
  const fresh = Rt.stamp('2026-12-12');
  assert.strictEqual(JSON.stringify(fresh.map(x => x.id)), '["a1"]'); assert.strictEqual(saved, 1);
  assert.strictEqual(JSON.stringify(M.L.attempts.map(x => x.retiredOn || '')), '["2026-12-12","2026-11-30","",""]');
  assert.strictEqual(Rt.stamp('2026-12-13').length, 0, 'stamped once'); assert.strictEqual(saved, 1);
  const h = Rt.guLine(GU);
  assert.ok(h.includes('🏅 Retired from the notebook · 2') && h.includes("history only: it doesn't change the Gu's level") && h.indexOf('RETIRED 12 DEC</span> log(ab) slip') < h.indexOf('RETIRED 30 NOV</span> old one') && !h.includes('still learning'), h);
  assert.strictEqual(Rt.guLine('p11:Units'), '');
  assert.ok(html.includes("${window.KgRetire ? window.KgRetire.guLine(gu) : ''}${page}</section>"));
});

test('first-use intros (idea #90): one line, once per device, stays for the visit until Got it', () => {
  const r = load(lec('2026-12-20')), I = r.win.KgIntro;
  assert.ok(I.INTROS.every(x => x.length === 3 && x[2].length < 130 && !/\n/.test(x[2])), 'one line each');
  assert.strictEqual(I.pick({}, ['retired', 'done']), 'done', 'list order, one at a time');
  assert.strictEqual(I.pick({ done: 1 }, ['done']), '', 'seen on an earlier visit: quiet');
  assert.strictEqual(I.pick({}, []), '', 'nothing on screen');
  I.dismiss('close'); assert.strictEqual(I.pick({}, ['close']), '', 'Got it hides it');
});

test('mock post-mortem (idea #34): each wrong or skipped question gets why, minutes and marks; it joins the notebook once; marks lost add up by reason', () => {
  const add = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const made = []; const { win, M } = load(lec('2026-12-20'), { L: { attempts: [], mocks: [{ id: 'k1', d: '2026-12-10', name: 'Mock 4', p: 40, c: 50, m: 30, max: 100 }, { id: 'k2', d: '2026-12-12', name: 'Mock 5', p: 50, c: 50, m: 50, max: 100 }] },
    M: { add, PANELS: { mocks: () => '<mocks>' }, attempt: o => { const x = Object.assign({ d: '2026-12-12', ok: false, st: 0, due: '2026-12-13' }, o); M.L.attempts.push(x); made.push(x); return x; } } }), P = win.KgPostMortem;
  assert.strictEqual(P.add({ mock: 'k2', n: '7', subj: 'Physics', res: 'wrong', why: '' }), 'Pick why it went wrong.');
  assert.strictEqual(P.add({ mock: 'k2', n: '', subj: 'Physics', res: 'wrong', why: 'slip' }), 'Give the question number and subject.');
  assert.strictEqual(P.add({ mock: 'k2', n: '7', subj: 'Physics', res: 'wrong', why: 'slip', t: '4' }), '');
  assert.strictEqual(P.add({ mock: 'k2', n: '12', subj: 'Maths', res: 'skipped', why: 'time' }), '');
  assert.strictEqual(P.add({ mock: 'k2', n: '3', subj: 'Chemistry', res: 'wrong', why: 'slip', t: '2', lost: '4' }), '');
  assert.strictEqual(P.add({ mock: 'k2', n: '7', subj: 'Physics', res: 'wrong', why: 'concept', t: '6' }), '', 'same question again replaces, not duplicates');
  assert.strictEqual(made.length, 3); assert.strictEqual(made[0].q, 'Mock 5 · Physics Q7 (wrong: concept gap)'); assert.strictEqual(made[0].src, 'mock');
  const s = P.sum(M.L.mocks[1]);
  assert.strictEqual(JSON.stringify([s.total, s.by, s.slips, s.avgT, s.wrong, s.skipped]), JSON.stringify([13, [['concept', 5], ['slip', 4], ['time', 4]], 4, 4, 2, 1]));
  const h = M.PANELS.mocks();
  assert.ok(h.startsWith('<mocks><section class="kl-card kl-stack" data-kg="postmortem">') && h.includes('<b>13 marks lost</b> on 2 wrong and 1 skipped') && h.includes('Slips alone cost 4.') && h.includes('Physics Q7 · wrong · concept gap · 6 min · −5 · review 2026-12-13'), h);
  P.del('k2|Maths|12'); assert.strictEqual(M.L.mocks[1].pm.length, 2); assert.strictEqual(M.L.attempts.length, 2, 'never reviewed: removed with it');
  M.L.attempts[0].st = 1; P.del('k2|Physics|7'); assert.strictEqual(M.L.attempts.length, 2, 'already reviewed: stays in the notebook');
});

test('syllabus map (idea #58): a tile per chapter with watched, notes, kept and proven; stage colours; tiles open the chapter home', () => {
  const { win, M } = load(lec('2026-12-20'), { L: { lectures: [{ ch: 'm-basic-mathematics', topic: 'BMS 1' }, { ch: 'm-basic-mathematics', topic: 'BMS 2' }] },
    M: { PANELS: { sky: () => '<sky>' }, books: () => [{ key: 'm11', subj: 'maths', name: 'Basic Mathematics', watched: 20, count: 23 }, { key: 'p11', subj: 'physics', name: 'Units', watched: 0, count: 10 }, { key: 'p11', subj: 'physics', name: 'Vectors', watched: 4, count: 8 }] },
    Q: { guOf: k => k === 'm11:Basic Mathematics' ? { level: 'proven', done: 12 } : k === 'p11:Vectors' ? { level: 'learning', done: 6 } : null } });
  const rs = win.KgSylMap.rows();
  assert.strictEqual(JSON.stringify(rs.map(r => [r.name, r.subj, r.watched, r.notes, r.proven, r.stage])), JSON.stringify([['Basic Mathematics', 'Maths', 20, 2, true, 4], ['Units', 'Physics', 0, 0, false, 0], ['Vectors', 'Physics', 6, 0, false, 1]]));
  const h = M.PANELS.sky();
  assert.ok(h.startsWith('<section class="kl-card kl-stack" data-kg="sylmap">') && h.endsWith('<sky>'), 'map first, the sky below');
  for (const w of ['<b>Maths</b> · 1 of 1 proven · 1 started', '<b>Physics</b> · 0 of 2 proven · 1 started', 'class="kg-syl kg-syl-4" data-qsel="m11:Basic Mathematics"', '▶ 20/23', '📝 2', 'watching is not mastery']) assert.ok(h.includes(w), w);
});

test('interruption tap (idea #8): one tap logs a reason with the time; Records shows the week by reason, the busiest hour and the day close', () => {
  const add = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const { win, M } = load(lec('2026-12-20'), { M: { add, PANELS: { records: () => '<rec>' } }, L: { dayClose: { '2026-12-11': { way: 'phone' }, '2026-12-12': { way: 'nothing' }, '2026-11-01': { way: 'people' } } } }), I = win.KgInterrupt;
  const at = s => new Date(s).getTime();
  assert.strictEqual(I.log('sleepy', at('2026-12-12T15:10:00')), null, 'only the four reasons');
  I.log('phone', at('2026-12-12T15:10:00')); I.log('phone', at('2026-12-12T15:40:00')); I.log('people', at('2026-12-11T11:00:00')); I.log('phone', at('2026-12-01T15:00:00'));
  assert.strictEqual(M.L.interrupts.length, 4); assert.strictEqual(M.L.interrupts[0].d, '2026-12-12');
  const w = I.week('2026-12-12');
  assert.strictEqual(JSON.stringify([w.n, w.by, w.peak, w.way]), JSON.stringify([3, [['phone', 2], ['people', 1]], 15, [['phone', 1]]]));
  const h = I.card('2026-12-12');
  for (const x of ['✋ Interruptions · last 7 days', '<b>3</b> tapped during study blocks: phone 2 · people 1. Most around 3 PM–4 PM.', 'The day close said what got in the way: phone 1 evening.', 'never a score']) assert.ok(h.includes(x), x);
  assert.strictEqual(I.card('2027-02-01'), '', 'a quiet week: no card');
});

test('daily cap guard (idea #12): quiet under 9.5 h, kind at 9.5 h, firm at 10 h, never names a total', () => {
  let lg = { maths: 300, physics: 200 };
  const { win } = load(lec('2027-01-20'), { SP: { loggedToday: () => lg } }), C = win.KgCap;
  assert.strictEqual(C.logged(), 500); assert.strictEqual(C.line(), '');
  lg = { maths: 300, physics: 200, chem: 75 }; assert.match(C.line(), /Today is full\./);
  lg = { maths: 400, physics: 210 }; assert.match(C.line(), /most a day holds/);
  assert.ok(!/\d/.test(C.line().replace(/data-kg="cap"/, '')), 'no numbers, so the veil holds');
  assert.match(win.KgDue.pinLine(), /data-kg="cap"/);
  assert.ok(html.includes("x = (window.KgCap ? window.KgCap.line() : '') + (window.KgLastTen ? window.KgLastTen.line() : '')"), 'the quarters card shows it too');
});

test('last 10 minutes (idea #28): 9:50 to 10 PM only, today\'s new notes, cards and misses, read-only', () => {
  const add = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const { win, M } = load(lec('2027-01-20'), { M: { add }, L: {
    lectures: [{ topic: 'BMS 21', made: '2026-12-12', gapq: 'Why does log(a+b) not split?' }, { topic: 'old', made: '2026-12-01' }, { topic: 'missed one', made: '2026-12-12', notesOnly: true }],
    cards: [{ q: 'd/dx ln x', a: '1/x', due: '2026-12-13', n: 0, st: 0 }, { q: 'reviewed', a: 'x', due: '2026-12-13', n: 2, st: 1 }],
    attempts: [{ d: '2026-12-12', ok: false, q: 'Mock 5 · Physics Q7' }, { d: '2026-12-12', ok: true, q: 'right' }] } }), T = win.KgLastTen;
  assert.strictEqual(JSON.stringify(T.items().map(x => x.k + ':' + x.q)), JSON.stringify(['lecture:BMS 21', 'card:d/dx ln x', 'miss:Mock 5 · Physics Q7']));
  const before = JSON.stringify(M.L);
  assert.strictEqual(T.line(new Date('2026-12-12T21:40:00')), ''); assert.strictEqual(T.line(new Date('2026-12-12T22:00:00')), '', 'study ends at 10');
  const h = T.line(new Date('2026-12-12T21:52:00'));
  for (const w of ['🕙 <b>Last 10 minutes:</b>', '📖 BMS 21</summary>Gap question: Why does log(a+b) not split?', '🃏 d/dx ln x</summary>1/x', '✗ Mock 5 · Physics Q7', 'nothing is graded']) assert.ok(h.includes(w), w);
  assert.ok(!/data-tq|data-a=|data-ws/.test(h), 'no buttons that grade or reschedule'); assert.strictEqual(JSON.stringify(M.L), before, 'reading changes nothing');
});

test('monthly letter (idea #59): this month so far or last month, from records only; no grades', () => {
  const add = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const ses = { '2026-12-02': [{ minutes: 120 }, { minutes: 60 }], '2026-12-10': [{ minutes: 90 }], '2026-11-20': [{ minutes: 45 }] };
  const { win, M } = load(lec('2027-01-20'), { M: { add, PANELS: { records: () => '<rec>' } }, L: {
    lectures: [{ topic: 'BMS 20', made: '2026-12-03' }, { topic: 'BMS 21', made: '2026-12-11' }, { topic: 'Nov one', made: '2026-11-05' }],
    attempts: [{ ok: false, q: 'q1', d: '2026-12-04' }, { ok: false, q: 'q2', d: '2026-11-04', retiredOn: '2026-12-09' }],
    mocks: [{ d: '2026-12-06', p: 60, c: 70, m: 50, max: 100 }], dayClose: { '2026-12-10': {}, '2026-12-11': {} }, interrupts: [{ d: '2026-12-10', r: 'phone' }, { d: '2026-12-11', r: 'phone' }, { d: '2026-12-11', r: 'people' }] } });
  win.HabitDesk = { sessionsOn: d => ses[d] || [] };
  const f = win.KgLetter.facts('2026-12');
  assert.strictEqual(JSON.stringify([f.days, f.mins, f.lec, f.miss, f.ret, f.mocks, f.best, f.closed, f.intr, f.intrTop[0], f.to]), JSON.stringify([2, 270, 2, 1, 1, 1, 60, 2, 3, 'phone', '2026-12-12']));
  const h = M.PANELS.records();
  for (const w of ['<section class="kl-card kl-stack" data-kg="letter">', 'DECEMBER 2026 · SO FAR', 'You studied on <b>2 days</b>, 4 h 30 min in all.', 'notes for <b>2 lectures</b>, most recently BMS 20, BMS 21', '1 missed question went into the notebook, and <b>1 retired</b>', 'the best was 60%', 'You closed 2 evenings', '3 interruptions, mostly phone', 'no grades', 'data-v="2026-11">← Last month']) assert.ok(h.includes(w), w);
  M.L.letterMonth = '2026-11'; const n = M.PANELS.records();
  assert.ok(n.includes('NOVEMBER 2026</p>') && n.includes('You studied on <b>1 day</b>, 45 min in all.') && n.includes('This month →'), n);
});

test('break nudge (idea #66): once per stretch after 90 minutes, never pauses, no timer in the text', () => {
  const { win, shown } = load(lec('2027-01-20')), B = win.KgBreakNudge, t0 = Date.parse('2026-12-12T10:00:00');
  let since = t0; win.HabitDesk = { runningSince: () => since };
  assert.strictEqual(B.check(t0 + 89 * 60000), false);
  assert.strictEqual(B.check(t0 + 91 * 60000), true); assert.strictEqual(B.check(t0 + 120 * 60000), false, 'once per stretch');
  assert.match(shown[0].innerHTML, /Long stretch without a break/); assert.ok(!/\d/.test(shown[0].innerHTML), 'no numbers');
  since = t0 + 130 * 60000; assert.strictEqual(B.check(since + 95 * 60000), true, 'after a pause and resume, a new stretch');
  since = 0; assert.strictEqual(B.check(t0 + 999 * 60000), false, 'nothing running');
  assert.ok(html.includes('runningSince:()=>h.active&&h.active.running?(+h.active.lastStart||0):0'));
});

test('doubt to card (idea #43): only resolved doubts with a note, one card each, back tomorrow, only on a tap', () => {
  const add = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const { win, M } = load(lec('2027-01-20'), { M: { add, PANELS: { doubts: () => '<doubts>' } }, L: { cards: [], doubts: [
    { id: 'd1', t: 'Why is log(a+b) not log a + log b?', n: 'log turns products into sums, not sums into anything', done: true, ch: 'm-basic-mathematics' },
    { id: 'd2', t: 'open one', done: false }, { id: 'd3', t: 'resolved, no note', done: true, n: '' }] } }), D = win.KgDoubtCard;
  assert.strictEqual(JSON.stringify(D.ready().map(x => x.id)), '["d1"]'); assert.strictEqual(M.L.cards.length, 0, 'nothing made without a tap');
  const h = M.PANELS.doubts(); assert.ok(h.startsWith('<doubts><section') && h.includes('data-a="kgdoubtcard" data-v="d1"'), h);
  const c = D.make('d1', '2026-12-12');
  assert.strictEqual(JSON.stringify([c.q, c.a, c.due, c.st, c.src, M.L.doubts[0].card === c.id]), JSON.stringify(['Why is log(a+b) not log a + log b?', 'log turns products into sums, not sums into anything', '2026-12-13', 0, 'doubt', true]));
  assert.strictEqual(D.make('d1'), null, 'one card per doubt'); assert.strictEqual(D.make('d2'), null); assert.strictEqual(D.make('d3'), null);
  assert.strictEqual(M.PANELS.doubts(), '<doubts>', 'nothing left to offer');
});

test('card from any mistake (idea #27): one card per miss, needs a back line, back tomorrow, the miss keeps its reviews', () => {
  const add = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const { win, M } = load(lec('2027-01-20'), { M: { add }, L: { cards: [], attempts: [
    { id: 'pm-1', q: 'Mock 3 · Physics Q7', ok: false, src: 'mock', ch: '', due: '2026-12-13', st: 0 },
    { id: 'rs-2', q: 'Re-solve Revise Limits · lecture 4 · class example 2', ok: false, src: 'resolve', ch: 'm-limits', due: '2026-12-13', st: 1, fix: 'factor before L\'Hôpital' }] } }), K = win.KgMistakeCard;
  assert.ok(K.btn(M.L.attempts[0]).includes('data-a="kgmcard" data-v="pm-1"')); assert.strictEqual(M.L.cards.length, 0, 'nothing made without a tap');
  assert.strictEqual(K.make('pm-1', '  '), null, 'an empty back makes nothing'); assert.strictEqual(K.make('pm-1', null), null, 'a cancelled prompt makes nothing');
  const c = K.make('rs-2', 'factor before L\'Hôpital', '2026-12-12');
  assert.strictEqual(JSON.stringify([c.q, c.a, c.ch, c.due, c.st, c.src, c.miss, M.L.attempts[1].card === c.id, M.L.attempts[1].due, M.L.attempts[1].st]),
    JSON.stringify(['Re-solve Revise Limits · lecture 4 · class example 2', 'factor before L\'Hôpital', 'm-limits', '2026-12-13', 0, 'mistake', 'rs-2', true, '2026-12-13', 1]));
  assert.strictEqual(K.make('rs-2', 'again'), null, 'one card per miss'); assert.strictEqual(K.make('nope', 'x'), null);
  assert.ok(K.btn(M.L.attempts[1]).includes('carded') && !K.btn(M.L.attempts[1]).includes('kgmcard'));
});

test('star to re-solve (idea #23): only right answers, one card, back in the hesitant band, unstar until reviewed', () => {
  const add = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const qs = [{ t: 'A ball is thrown at 20 m/s at 30°. Range?', a: 35.3, ok: true, x: '35.3', u: 'm', sub: 'Physics', sol: 'R = u² sin2θ / g' },
    { t: 'wrong one', a: 1, ok: false, x: '2' }, { t: 'flagged', a: 1, ok: true, bad: 'too easy' }];
  const { win, M } = load(lec('2027-01-20'), { M: { add, badRow: (k, i, q) => '<b>', keyText: q => String(q.a) + (q.u ? ' ' + q.u : '') }, L: { cards: [], sprint: { state: 'done', qs } } }), S = win.KgStar;
  assert.ok(M.badRow('sprint', 0, qs[0]).startsWith('<b>') && M.badRow('sprint', 0, qs[0]).includes('data-a="kgstar"'));
  assert.strictEqual(M.badRow('sprint', 1, qs[1]), '<b>', 'no star on a wrong answer'); assert.strictEqual(M.badRow('sprint', 2, qs[2]), '<b>', 'no star on a flagged question');
  assert.strictEqual(M.L.cards.length, 0, 'nothing without a tap');
  const c = S.star('sprint', 0, '2026-12-12');
  assert.strictEqual(JSON.stringify([c.q, c.a, c.src, c.st, c.n, qs[0].star === c.id]), JSON.stringify(['Re-solve: A ball is thrown at 20 m/s at 30°. Range?', 'Key: 35.3 m · R = u² sin2θ / g', 'star', 0, 0, true]));
  assert.ok(c.due >= '2026-12-15' && c.due <= '2026-12-19', c.due);
  assert.strictEqual(S.star('sprint', 0), null, 'one card per question'); assert.strictEqual(S.star('sprint', 1), null); assert.strictEqual(S.star('nope', 0), null);
  assert.ok(M.badRow('sprint', 0, qs[0]).includes('kgunstar'));
  assert.strictEqual(S.unstar('sprint', 0), true); assert.strictEqual(M.L.cards.length, 0); assert.ok(!qs[0].star);
  const c2 = S.star('sprint', 0, '2026-12-12'); c2.n = 1; assert.strictEqual(S.unstar('sprint', 0), false, 'a reviewed card stays'); assert.ok(!M.badRow('sprint', 0, qs[0]).includes('kgunstar'));
});

test('mixed review (idea #29): passed-twice skills interleave across subjects without the subject; one subject stays grouped', () => {
  const { win } = load(lec('2027-01-20'), {}), X = win.KgMix;
  const sk = (id, okStreak) => ({ id, okStreak });
  const subs = [['Maths', [sk('m1', 2), sk('m2', 3), sk('m3', 0)]], ['Physics', [sk('p1', 2), sk('p2', 1)]], ['Chemistry', [sk('c1', 4)]]];
  const o = X.order(subs).map(([s, h]) => s.id + ':' + h.split(' ·')[0]);
  assert.strictEqual(JSON.stringify(o), JSON.stringify(['m1:Mixed round', 'p1:Mixed round', 'c1:Mixed round', 'm2:Mixed round', 'm3:Maths', 'p2:Physics']));
  const one = X.order([['Maths', [sk('m1', 2), sk('m3', 0)]], ['Physics', [sk('p2', 1)]]]).map(([s, h]) => s.id + ':' + h.split(' ·')[0]);
  assert.strictEqual(JSON.stringify(one), JSON.stringify(['m1:Maths', 'm3:Maths', 'p2:Physics']), 'nothing to mix with one subject');
  assert.strictEqual(X.order([]).length, 0);
});

test('rescue that grows (idea #10): offered in the last minute of a short run, only lengths that end by 10 PM, never on a full day', () => {
  const { win } = load(lec('2027-01-20'), {}), R = win.KgRescueGrow;
  const at = (h, m) => new Date(2026, 11, 14, h, m).getTime();
  const run = { id: 's1', targetMs: 300000, elapsedMs: 250000, kind: 'review' };
  assert.strictEqual(JSON.stringify(R.offer(run, at(14, 0))), '[25,50]');
  assert.strictEqual(JSON.stringify(R.offer({ ...run, elapsedMs: 100000 }, at(14, 0))), '[]', 'not before the last minute');
  assert.strictEqual(JSON.stringify(R.offer(run, at(21, 20))), '[25]', '50 would run past 10 PM');
  assert.strictEqual(JSON.stringify(R.offer(run, at(21, 45))), '[]', 'nothing fits before 10 PM');
  assert.strictEqual(JSON.stringify(R.offer(run, at(14, 0), 580)), '[]', 'a full day gets no offer');
  assert.strictEqual(JSON.stringify(R.offer(null, at(14, 0))), '[]');
  const html = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes("growActive:(id,min)=>{const a=h.active,m=Number(min);if(!a||a.id!==id||!a.running||a.open||a.phase!=='study'||a.targetMs>600000||!(m>=15&&m<=90)||sleeping())return false;"));
});

test('smaller day first (idea #11): the 6-hour rows from the planner, restores the saved hours, sets them only on a tap', () => {
  const calls = [];
  const SP = { nowClock: () => 600, clk: m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'),
    templateDay: (L, d, dow, now) => { const h = ((L.sched || {}).hours || {})[d]; calls.push(h || 0); const n = h === 6 ? 2 : 3;
      return { rows: [{ kind: 'life', s: 700, e: 730 }].concat(Array.from({ length: n }, (_, i) => ({ kind: 'study', s: 760 + i * 100, e: 850 + i * 100, title: 'Maths · problems · older', subj: 'maths' }))) }; } };
  const acts = [];
  const { win, M } = load(lec('2027-01-20'), { SP, L: { sched: { hours: {} } }, M: { ACTIONS: { kgdhrs: b => acts.push(b.dataset.v) } } }), K = win.KgMinDay;
  const o = K.plan('2026-12-14');
  assert.strictEqual(JSON.stringify([o.change, o.rows.length]), '[true,2]'); assert.strictEqual(JSON.stringify(M.L.sched.hours), '{}', 'the saved hours are put back');
  assert.ok(K.html().includes('data-kgmin="set"') && K.html().includes('the smallest a day gets'));
  M.L.sched.hours['2026-12-14'] = 6; const k = K.plan('2026-12-14'); assert.strictEqual(k.change, false); assert.strictEqual(M.L.sched.hours['2026-12-14'], 6);
  assert.strictEqual(acts.length, 0, 'nothing set without a tap');
});

test('busy day form (idea #17): validates the day and times, replaces an overlapping entry, past days drop off', () => {
  const add = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const parseClock = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); if (!m) return null; let c = +m[1] * 60 + +m[2]; if (c < 240) c += 1440; return c; };
  const { win, M } = load(lec('2027-01-20'), { M: { add, today: () => '2026-12-14' }, SP: { parseClock, clk: c => String(c) }, L: { sched: {} } }), B = win.KgBusy;
  assert.match(B.add({ d: '2026-12-13', from: '13:00', to: '17:00' }), /Pick a day/);
  assert.match(B.add({ d: '2026-12-20', from: '17:00', to: '13:00' }), /after the time you leave/);
  assert.match(B.add({ d: '2026-12-20', from: '', to: '13:00' }), /Give the time/);
  assert.strictEqual(B.add({ d: '2026-12-20', from: '13:00', to: '17:00', what: ' wedding ' }), '');
  assert.strictEqual(B.add({ d: '2026-12-20', from: '16:00', to: '18:00', what: 'clinic' }), '');
  assert.strictEqual(JSON.stringify(M.L.sched.away), JSON.stringify({ '2026-12-20': [{ at: 960, len: 120, what: 'clinic' }] }), 'the overlapping entry is replaced');
  M.L.sched.away['2026-12-01'] = [{ at: 600, len: 60 }]; assert.strictEqual(B.upcoming().length, 1); assert.ok(!M.L.sched.away['2026-12-01']);
  assert.ok(B.del('2026-12-20', 960) && !M.L.sched.away['2026-12-20']);
});

test('ask about this lecture (idea #39): typed notes first, readable files lettered, unreadable files skipped', () => {
  const { win } = load(lec('2027-01-20'), { M: { lecApi: { label: e => 'Physics · Kinematics · L4' } } }), A = win.KgLecAsk;
  const e = { id: 'l1', details: 'Projectile range, max height', gapq: 'Why is range max at 45°?', files: ['f1', 'f2', 'f3'] };
  const p = A.pack(e, [{ name: 'L4.pdf', parts: [{ text: 'page one', from: 1, to: 1 }, { text: 'page two', from: 2, to: 2 }] }, { name: 'scan.pdf', parts: [] }, { name: 'L4b.pdf', parts: [{ text: 'more', from: 1, to: 1 }] }]);
  assert.strictEqual(p.name, 'A: L4.pdf, B: L4b.pdf'); assert.strictEqual(p.pages, 4);
  assert.ok(p.parts[0].text.startsWith('[My notes · Physics · Kinematics · L4]\nProjectile range, max height\nMy gap question: Why is range max at 45°?'));
  assert.ok(p.parts[1].text.startsWith('[Document A: L4.pdf · Physics · Kinematics · L4]\npage one') && p.parts[3].doc === 'B');
  const q = A.pack({ id: 'l2', details: 'only typed' }, []); assert.strictEqual(JSON.stringify([q.name, q.pages]), JSON.stringify(['My notes · Physics · Kinematics · L4', 1]));
  assert.ok(A.btn(e).includes('data-a="kglecask" data-v="l1"'));
});

test('slow-model fallback (idea #42): self-mark only on a pending recall check, clears the pending Iroha grade', () => {
  const marks = [];
  const { win, M } = load(lec('2027-01-20'), { L: { ask: { q: { text: 'Range formula?' } } } }), S = win.KgSlow;
  assert.strictEqual(S.kind(), '', 'nothing pending'); assert.strictEqual(S.self('got'), false);
  win.__kgPendingSrGrade = 'auto'; win.__kgSrGrade = g => marks.push(g);
  assert.strictEqual(S.kind(), 'recall'); assert.strictEqual(S.self('nope'), false); assert.strictEqual(S.self('shaky'), true);
  assert.strictEqual(JSON.stringify(marks), '["shaky"]'); assert.strictEqual(win.__kgPendingSrGrade, null, "her late reply grades nothing");
  M.L.ws = { id: 'w1' }; assert.strictEqual(S.kind(), 'block'); assert.strictEqual(JSON.stringify(S.WAIT), JSON.stringify({ recall: 10000, block: 20000 }));
});

test('course weekly target (idea #54): played minutes Monday to today, verdict by the part of the week gone, words only under the veil', () => {
  const lib = { v: 1, lec: {}, cw: { '2026-12-06': { c1: 3000 }, '2026-12-07': { c1: 1800, c2: 600 }, '2026-12-09': { c1: 1200 } } };
  const { win, store } = load(lec('2027-01-20'), { store: { 'kg-library-v1': JSON.stringify(lib) }, SP: { studyDate: () => '2026-12-09' } }), W = win.KgCourseWeek;
  assert.strictEqual(W.monday('2026-12-09'), '2026-12-07'); assert.strictEqual(W.monday('2026-12-13'), '2026-12-07');
  assert.strictEqual(W.week(lib, 'c1', '2026-12-09'), 50, 'Sunday 6 Dec is last week');
  assert.strictEqual(JSON.stringify(['2026-12-07', '2026-12-09', '2026-12-13'].map(d => W.verdict(30, 120, d))), JSON.stringify(['on', 'behind', 'behind']));
  assert.strictEqual(W.verdict(0, 120, '2026-12-09'), 'none'); assert.strictEqual(W.verdict(130, 120, '2026-12-09'), 'done'); assert.strictEqual(W.verdict(50, 0), '');
  assert.ok(W.set('c1', '120') && JSON.parse(store['kg-library-v1']).wk.c1 === 120 && JSON.parse(store['kg-library-v1']).cw, 'other records kept');
  assert.ok(W.line('c1', '2026-12-09').includes('50 of 120 min · on track this week'));
  assert.ok(require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').includes("${window.KgCourseWeek ? window.KgCourseWeek.line(c.id) : ''}"), 'course page hook');
  win.kgVeil = () => true; const v = W.line('c1', '2026-12-09'); assert.ok(v.includes('on track this week') && !v.includes('50 of'), v);
  assert.strictEqual(W.set('c1', '-5'), false); assert.ok(W.set('c1', '0') && !JSON.parse(store['kg-library-v1']).wk.c1);
});

test('skip or attempt (idea #35): per confidence level from 8+ answers in 60 days, attempt above 20% right', () => {
  const mk = (conf, ok, n, d = '2026-12-10') => Array.from({ length: n }, () => ({ conf, ok, d }));
  const attempts = [...mk('sure', true, 9), ...mk('sure', false, 1), ...mk('guess', true, 1), ...mk('guess', false, 8), ...mk('50-50', true, 3), ...mk('50-50', false, 2), ...mk('guess', true, 20, '2026-09-01')];
  const { win, M } = load(lec('2027-01-20'), { L: { attempts }, M: { PANELS: { overview: () => '<ov>' } } }), K = win.KgSkipAttempt;
  const r = K.rows(M.L, '2026-12-12');
  assert.strictEqual(JSON.stringify(r.map(x => [x.k, x.n, x.say])), JSON.stringify([['sure', 10, 'attempt'], ['50-50', 5, 'not enough yet'], ['guess', 9, 'leave it blank']]));
  assert.strictEqual(r[0].ev, 3.5); assert.ok(M.PANELS.overview().startsWith('<ov><section') && M.PANELS.overview().includes('leave it blank'));
});

test('first day back redraws the pinboard after its spread and Undo (Revive kept the items from before)', () => {
  const html = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('M.ACTIONS.kgbackundo = () => { const n = undo(); redrawAll();'));
  assert.ok(html.includes("setTimeout(() => { try { if (check()) redrawAll(); } catch (e) {} }, 2500);"));
  assert.ok(/function redrawAll\(\) \{[^\n]*HabitDesk\.refresh/.test(html));
});


function dailyReviews(L, options = {}) {
  const { M, win } = load(null, { L, ...options });
  M.add = (d, n) => new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);
  const due = html.slice(html.indexOf('  const lecDue = () => window.__kgOnBreak'), html.indexOf('  M.lecApi = { getFile'));
  const spread = html.slice(html.indexOf("  const KIND = { lecture: ['lectures', 'due']"), html.indexOf('  M.spreadAll = spreadAll;'));
  vm.runInNewContext(due + '\n' + spread + '\nM.spreadAll = spreadAll;', { M, L: M.L, window: win, today: () => M.today(), CAP: 5 });
  return { M, win, B: win.KgBack, count: () => win.__kgDueAll().total };
}

test('four misses and one lecture from a saved mixed spread restore four more lectures without moving earned dates', async () => {
  const d = '2026-12-12', next = '2026-12-13';
  const lectures = Array.from({ length: 7 }, (_, i) => ({ id: 'l' + i, topic: 'Lesson ' + i, due: i ? next : d }));
  const attempts = Array.from({ length: 4 }, (_, i) => ({ id: 'm' + i, q: 'Algebra', due: '2026-11-01', ok: false }));
  const undo = lectures.slice(1, 6).map(e => ['lecture', e.id, '2026-12-09', next, 0]);
  const { win, M, B } = dailyReviews({ lectures, attempts, backSpread: { d, cap: 5, undo } });
  M.PANELS.srs();
  assert.equal(win.__kgDueAll().lectures.length, 5);
  assert.equal(win.__kgDueAll().misses.length, 4);
  assert.equal(lectures[6].due, next);
  const order = win.KgDue.card();
  assert.ok(order.indexOf('Lecture checks') < order.indexOf('Missed questions'));
  assert.doesNotMatch(order, /Algebra Gu/);
  const startCode = html.slice(html.indexOf('  async function start(subj, only'), html.indexOf('  // Revise any lectures from one subject'));
  M.lecApi = { label: e => e.topic, lecDue: () => win.__kgDueAll().lectures };
  win.KgDue.guItems = () => [{ id: 'g|skill', title: 'Gu check' }];
  let session;
  const ctx = { window: win, M, L: () => M.L, today: M.today, uid: () => 'review',
    sk: id => M.L.skills.find(s => s.id === id), C: { pctOf: () => 0 }, openBlock: ws => { session = ws; } };
  await vm.runInNewContext(startCode + '\nstart()', ctx);
  assert.equal(session.items.length, 5);
  assert.equal(session.plan, 10);
  assert.ok(session.lectureOnly && session.items.every(x => x.lec && x.title.startsWith('Lesson')));
  for (const e of lectures.slice(0, 5)) { e.lastGraded = d; e.due = '2027-01-01'; }
  B.check();
  assert.equal(win.__kgDueAll().lectures.length, 0);
  assert.equal(lectures[5].due, next);
});

test('empty saved spread restores five postponed reviews on opening, including covered skills, once', () => {
  const d = '2026-12-12', tomorrow = '2026-12-13';
  const lectures = Array.from({ length: 9 }, (_, i) => ({ id: 'l' + i, due: tomorrow }));
  const undo = lectures.map(e => ['lecture', e.id, '2026-12-08', tomorrow, 0]);
  const skills = [{ id: 's', next: tomorrow, lectures: ['l0'] }];
  undo.push(['skill', 's', d, tomorrow, 1]);
  lectures[7].due = '2026-12-25';
  const { M, win, B, count } = dailyReviews({ lectures, skills, backSpread: { d, cap: 5, n: 9, undo } });
  assert.strictEqual(count(), 0);
  win.__kgOnBreak = true;
  assert.strictEqual(B.check(), null);
  win.__kgOnBreak = false;
  M.PANELS.srs();
  assert.strictEqual(count(), 5);
  assert.strictEqual(win.KgLoad.load()[0].n, 5);
  assert.strictEqual(skills[0].next, d);
  for (const e of lectures.slice(0, 5)) { e.lastGraded = d; e.due = '2026-12-19'; }
  skills[0].next = '2026-12-19';
  assert.strictEqual(B.check(), null);
  assert.strictEqual(count(), 0);
  assert.match(B.line(), /0 remaining today/);
  assert.strictEqual(B.undo(), 3);
  assert.strictEqual(B.check(), null);
  assert.strictEqual(lectures[7].due, '2026-12-25');
  assert.strictEqual(count(), 3);
});

test('a sleeping desk rolls forward and reserves space for reviews already due tomorrow', () => {
  const ticks = [], lectures = Array.from({ length: 16 }, (_, i) => ({ id: 'l' + i, due: i < 12 ? '2026-12-11' : '2026-12-13' }));
  const { M, B, win, count } = dailyReviews({ lectures }, { setInterval: fn => ticks.push(fn) });
  B.check();
  assert.deepStrictEqual(Array.from(win.KgLoad.load().slice(0, 4), x => x.n), [5, 5, 5, 1]);
  let draws = 0;
  win.KgDesk = { now: why => { if (why === 'back') draws++; } };
  M.today = () => '2026-12-13';
  ticks.forEach(fn => fn());
  assert.strictEqual(draws, 1);
  assert.strictEqual(count(), 5);
  assert.strictEqual(B.check(), null);
});

test('a short day fills from previous overflow only, respecting answers, changed dates and snoozes', () => {
  const d = '2026-12-12', later = '2026-12-15';
  const cards = Array.from({ length: 8 }, (_, i) => ({ id: 'c' + i, due: later }));
  const undo = cards.slice(0, 7).map(c => ['card', c.id, '2026-12-10', later, 0]);
  cards[0].seen = d;
  cards[1].due = '2026-12-20';
  cards[2].snooze = later;
  const { B, count } = dailyReviews({ lectures: [], cards, backSpread: { d: '2026-12-11', cap: 5, undo } });
  B.check();
  assert.strictEqual(count(), 4);
  assert.ok(cards.slice(3, 7).every(c => c.due === d));
  assert.strictEqual(cards[7].due, later);
  assert.strictEqual(B.undo(), 4);
  assert.strictEqual(count(), 0);
  assert.strictEqual(B.check(), null);
});

test('five a day across reloads until the postponed queue runs out', () => {
  let state = { lectures: Array.from({ length: 17 }, (_, id) => ({ id: String(id), due: '2026-12-01' })) };
  for (const [i, expected] of [5, 5, 5, 2, 0].entries()) {
    const day = '2026-12-' + (12 + i);
    const { M, B, count } = dailyReviews(state, { M: { today: () => day } });
    B.check();
    assert.strictEqual(count(), expected);
    for (const e of M.L.lectures.filter(e => e.due <= day)) {
      e.lastGraded = day;
      e.due = '2027-01-15';
      B.check();
    }
    state = JSON.parse(JSON.stringify(M.L));
    const reload = dailyReviews(state, { M: { today: () => day } });
    reload.B.check();
    assert.strictEqual(reload.count(), 0);
  }
});
