// Tests for the quarters (26 Nov 2026): the painted home room and the Gu cabinet. Every object opens an existing page or action,
// cultivation state is derived by KgCult/KgRank from the real records (only read here), and the only storage is view preferences.
// All fixtures are synthetic. Run: node --test tests/quarters.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(process.env.KG_INDEX || path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const pick = s => scripts.find(x => x.includes(s));
const Q = pick('window.KgQuarters ='), CULT = pick('window.KgCult = {'), RANK = pick('window.KgRank =');

// every tab id the desk defines, per page
function tabs() {
  const t = {}, add = (p, id) => (t[p] = t[p] || new Set()).add(id);
  const dict = html.match(/const SECTIONS = \{([\s\S]*?)\n  \};/)[1];
  for (const line of dict.split('\n')) { const m = line.match(/^\s*(\w+): \[(.*)\],?$/); if (m) for (const x of m[2].matchAll(/\['(\w+)'/g)) add(m[1], x[1]); }
  for (const m of html.matchAll(/SECTIONS\.(\w+)\.(?:push|unshift|splice)\([^[]*\['(\w+)'/g)) add(m[1], m[2]);
  for (const id of html.match(/const LIB = \[([^\]]*)\]/)[1].match(/\w+/g)) add('library', id);
  add('library', 'memory');
  return t;
}
const KEYB = 'bm:Basic Mathematics';
const syl = done => ({ courses: { bm: { cls: 11, subj: 'maths', name: 'Maths', chapters: [['Basic Mathematics', 23], ['Sets', 10]], done: [done, 4] } } });
function load({ withM = true, prefs = null, stage = null, done = 20, cult = null, habit = null, flow = null, mm = null } = {}) {
  const store = { 'kg-lab-v1': '{}' }, writes = [], clicks = [], went = [];
  if (prefs) store['kg-quarters-v1'] = JSON.stringify(prefs);
  if (cult) store['kg-cult-v1'] = JSON.stringify(cult);
  if (habit) store['ame-habit-v1'] = JSON.stringify(habit);
  const ls = { getItem: k => store[k] ?? null, setItem: (k, v) => { writes.push(k); store[k] = String(v); } };
  const body = { classList: { toggle() {}, contains: () => false, add() {}, remove() {} } }, root = { classList: { toggle() {} } };
  const doc = { createElement: () => ({}), head: { appendChild() {} }, body, documentElement: root, querySelector: () => null, addEventListener: (t, f) => { if (t === 'click') clicks.push(f); },
    getElementById: id => id === 'kg-scene' && stage ? { querySelector: s => stage.q(s), classList: { toggle() {}, add() {}, remove() {} } } : null };
  const ctx = { Math, JSON, Number, String, Object, Array, Set, Map, Date, console, localStorage: ls, document: doc, requestAnimationFrame: f => f(), matchMedia: mm || (() => ({ matches: false })),
    MouseEvent: function () {}, MutationObserver: function () { this.observe = () => {}; }, addEventListener() {}, setTimeout: () => 0, clearTimeout() {}, setInterval() {} };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.runInNewContext(CULT, ctx); vm.runInNewContext(RANK, ctx);
  ctx.StudyPlan = { templateDay: () => ({ rows: [] }) };
  if (withM) ctx.MoonLab = { PANELS: { cultivation: () => '<BASE>' }, ACTIONS: { go: b => went.push('action:' + b.dataset.v) }, SECTIONS: { study: [['cultivation'], ['session']] },
    L: { syl: syl(done), flow }, render() {}, go: (a, b) => went.push(a + ':' + (b || '')), esc: s => s };
  vm.runInNewContext(Q, ctx);
  // a click on an element carrying these data attributes, through the module's document listener
  const click = dataset => clicks.forEach(f => f({ target: { closest: () => ({ dataset }) }, preventDefault() {} }));
  return { ctx, Kq: ctx.KgQuarters, M: ctx.MoonLab, writes, store, click, went };
}
const gu = (name, level, skills, shown = [], kept = []) => ({ key: 'c:' + name, name, level, acq: level === 'none' ? 'not-obtained' : 'obtained', share: 40, done: 1, lectures: 2,
  skills: skills && skills.map(id => ({ id, name: 'skill ' + id })), refine: { shown: shown.map(id => ({ id })) }, retention: kept.length ? { covered: kept, next: [] } : null });

test('every place, menu entry and home object opens a tab that exists in the desk', () => {
  const T = tabs(), { Kq } = load({ withM: false });
  const all = [...Kq.targets()].concat([...Kq.HOME || []].filter(h => h[0] === 'qgo').map(h => h[1]));
  for (const t of all) { const [p, id] = t.split(':'); assert.ok(T[p] && T[p].has(id), 'missing tab ' + t); }
});

test('plates follow the approved skill list: none without one, gold only from a later retention check', () => {
  const { Kq } = load({ withM: false });
  assert.deepStrictEqual([...Kq.plates(gu('A', 'obtained', null))], []);
  assert.deepStrictEqual([...Kq.plates(gu('A', 'obtained', ['a', 'b', 'c', 'd'], ['a', 'b'], ['a']))], ['r', 'd', 'n', 'n']);
  assert.strictEqual(Kq.plates(gu('A', 'learning', Array.from({ length: 9 }, (_, i) => 's' + i))).length, 9);
});

test('nooks: chosen Gu first, then other obtained Gu by refinement, then chapters on their way; at most four', () => {
  const { Kq } = load({ withM: false });
  const v = { subjects: { maths: { gu: [gu('Sets', 'obtained', null), Object.assign(gu('Basic Mathematics', 'none', null), { done: 20, lectures: 23 })] },
    physics: { gu: [gu('Motion', 'proven', null), gu('Units', 'learning', null), gu('Vectors', 'proof', null)] } } };
  assert.deepStrictEqual([...Kq.nooks(v).map(g => g.name)], ['Motion', 'Vectors', 'Units', 'Sets']);
  assert.deepStrictEqual([...Kq.nooks(v, ['c:Sets']).map(g => g.name)], ['Sets', 'Motion', 'Vectors', 'Units']);
  const few = { subjects: { maths: { gu: [gu('Sets', 'obtained', null), Object.assign(gu('Basic Mathematics', 'none', null), { done: 20, lectures: 23 })] } } };
  assert.deepStrictEqual([...Kq.nooks(few).map(g => g.name)], ['Sets', 'Basic Mathematics'], 'a chapter being studied fills an empty nook');
  assert.deepStrictEqual([...Kq.nooks(v, ['c:Basic Mathematics']).map(g => g.name)].slice(0, 1), ['Motion'], 'only obtained Gu can be chosen for display');
});

test('journey on derived records: lectures → checklist → attempts → obtained → skills, each with its own next step', () => {
  // 1. lectures still running: acquisition progress, no refinement yet
  let { M } = load({ done: 20 });
  let h = M.PANELS.cultivation();
  assert.match(h, /GU CABINET/); assert.match(h, /<b>Southern Border<\/b> · studying Mathematics/); assert.doesNotMatch(h, /Mathematics region/);
  assert.match(h, /Basic Mathematics<\/b> <span class="kqc-st kqc-st-studying">Studying<\/span><br><span class="kl-small">lectures 20\/23 · assigned-work checklist not verified yet/);
  let r = load({ done: 20 }); r.click({ qsel: KEYB }); h = r.M.PANELS.cultivation();
  assert.match(h, /Next:<\/b> Finish 3 more lectures \(next: lecture 21 of 23\)/);
  assert.match(h, /Refinement<\/b> · refinement starts once the Gu is obtained/);
  // the lecture-stage hint follows the checklist: never asks to verify one that is already verified
  const ns = g => r.Kq.nextStep(Object.assign({ key: KEYB, acq: 'not-obtained', done: 20, lectures: 23, scope: 'unverified', attempted: 0, assigned: 0 }, g)).t;
  assert.match(ns({}), /You can verify the assigned-work checklist meanwhile/);
  assert.match(ns({ scope: 'verified', attempted: 1, assigned: 3 }), /Meanwhile, 2 assigned items still to attempt\./);
  assert.match(ns({ scope: 'verified', attempted: 1, assigned: 1 }), /Assigned work is all attempted\./);
  assert.doesNotMatch(ns({ scope: 'verified', attempted: 1, assigned: 1 }), /verify the assigned-work checklist/);
  // 2. lectures done, checklist not yet verified
  r = load({ done: 23 }); r.click({ qsel: KEYB }); assert.match(r.M.PANELS.cultivation(), /Next:<\/b> Lectures done\. Confirm the assigned-work checklist/);
  // 3. verified checklist with one assigned item, not attempted
  const inv = { [KEYB]: { status: 'verified', items: [{ id: 'q1', kind: 'hw', label: 'L21 Q1', status: 'confirmed' }] } };
  r = load({ done: 23, cult: { inv } }); r.click({ qsel: KEYB }); h = r.M.PANELS.cultivation();
  assert.match(h, /assigned attempts 0\/1/); assert.match(h, /Next:<\/b> Attempt 1 more assigned item\./);
  // 4. the attempt is saved as evidence of acquisition: the Gu is obtained; refinement waits for an approved skill list
  inv[KEYB].items[0].attempt = { how: 'independent', note: 'factorised, then a sign scheme', at: 1 };
  r = load({ done: 23, cult: { inv } }); r.click({ qsel: KEYB }); h = r.M.PANELS.cultivation();
  assert.match(h, /<h2 class="kqc-name">Wave-Sign Serpent <span class="kqc-st kqc-st-obtained">Obtained<\/span>/); assert.match(h, /data-qrow="1" data-subj="maths" data-st="obtained"/); assert.match(h, /Acquisition<\/b> · Gu obtained/); assert.match(h, /Next:<\/b> Approve this chapter’s skill list/);
  // 5. an approved list gives plates; the next step is a study session (the table's destination)
  const skills = { [KEYB]: { status: 'approved', list: [{ id: 's1', name: 'sign scheme', depth: 'developed' }, { id: 's2', name: 'excluded points', depth: 'developed' }] } };
  r = load({ done: 23, cult: { inv, skills } }); r.click({ qsel: KEYB }); h = r.M.PANELS.cultivation();
  assert.match(h, /0 of 2 skills shown independently · 0 retained/); assert.match(h, /Next:<\/b> Show 2 more skills independently/); assert.match(h, /data-qtable="1">Begin studying/);
  assert.match(h, /aria-label="Wave-Sign Serpent/, 'the obtained serpent appears');
});

test('the writing table resumes an unfinished session, else opens the session entry, whatever Study tab was last open', () => {
  let r = load(); r.click({ qtable: '1' }); assert.deepStrictEqual([...r.went], ['study:session']);
  assert.strictEqual(r.Kq.sessionState().label, 'Begin studying');
  r = load({ habit: { active: { subject: 'Maths', running: true, accruedMs: 0, lastStart: Date.now(), targetMs: 1500000 } } }); r.click({ qtable: '1' });
  assert.deepStrictEqual([...r.went], ['action:resume']); assert.strictEqual(r.Kq.sessionState().label, 'Resume session');
  r = load({ flow: { step: 'attempt' } }); r.click({ qtable: '1' }); assert.deepStrictEqual([...r.went], ['study:session']);
  assert.strictEqual(r.Kq.sessionState().label, 'Resume guided session');
});

test('rank: unresolved placement says what is missing and links to resolve it; chapter progress still shows', () => {
  const { M } = load();
  const h = M.PANELS.cultivation();
  assert.match(h, /Placement not established: the catalogue is incomplete for Physics, Chemistry <button class="kl-ghost kqc-link" data-qsetup="1">Resolve<\/button>/);
  assert.match(h, /Now: <button[^>]*data-qsel="bm:Basic Mathematics">Basic Mathematics<\/button> · lectures 20\/23/);
  // once every count is in, an unmet first gate is progress, not a setup gap: name the next gate, offer no "Resolve"
  const r = load(), id = r.Kq.identity({ v: { placement: 'computable', why: [], subjects: { maths: { gu: [] }, physics: { gu: [] }, chem: { gu: [] } } }, st: {} });
  assert.strictEqual(id.rank.t, 'Placed below Rank 1 · initial'); assert.strictEqual(id.rank.why, '');
  assert.match(id.rank.next, /^next gate: Rank 1 · initial, Placement computable from a complete, confirmed Class 11 catalogue/);
  // a finished chapter whose checklist and skill list aren't settled: placement first, no distant gate
  const fin = { key: 'bm:Basic Mathematics', name: 'Basic Mathematics', done: 23, lectures: 23, scope: 'unverified', skills: null, acq: 'scope-unverified', level: 'none' };
  const id2 = r.Kq.identity({ v: { placement: 'computable', why: [], subjects: { maths: { gu: [fin] }, physics: { gu: [] }, chem: { gu: [] } } }, st: {} });
  assert.strictEqual(id2.rank.t, 'Placement not established'); assert.ok(!id2.rank.next);
  assert.match(id2.rank.why, /checklists verified for 0 of 1 finished chapters; skill lists approved for 0 of 1 finished chapters/);
  assert.match(id2.rank.a, /data-qdetail="bm:Basic Mathematics"/);
});

test('rules, sources and setup sit behind labelled controls; the classic records open from there and come back', () => {
  const r = load(); let h = r.M.PANELS.cultivation();
  assert.ok(!h.includes('<BASE>')); assert.match(h, /<summary><b>How cultivation works<\/b><\/summary>/); assert.match(h, /Records, sources and catalogue setup/);
  r.click({ qsetup: '1' }); h = r.M.PANELS.cultivation(); assert.ok(h.endsWith('<BASE>')); assert.match(h, /Back to the Gu cabinet/);
  r.click({ qback: '1' }); assert.match(r.M.PANELS.cultivation(), /GU CABINET/);
});

test('display choice is a view preference: the only thing ever written', () => {
  const inv = { [KEYB]: { status: 'verified', items: [] } };
  const r = load({ done: 23, cult: { inv } });
  r.M.PANELS.cultivation(); r.click({ qsel: KEYB }); r.M.PANELS.cultivation();
  assert.deepStrictEqual([...r.writes], []);
  r.click({ qshow: KEYB }); assert.deepStrictEqual([...r.writes], ['kg-quarters-v1']);
  assert.deepStrictEqual(JSON.parse(r.store['kg-quarters-v1']).shown, [KEYB]);
  r.click({ qshow: KEYB }); assert.deepStrictEqual(JSON.parse(r.store['kg-quarters-v1']).shown, []);
});

// a stand-in for the desk's home stage (.kq-stage) with just what mountHome touches
const fakeStage = () => { const st = { cls: new Set(), html: '', classList: { toggle: (c, on) => on ? st.cls.add(c) : st.cls.delete(c) },
  q: s => s === '.kq-stage' ? st : s === '.kqp-home' && st.html ? { remove: () => { st.html = ''; } } : null, insertAdjacentHTML: (w, h) => { st.html = h; } }; st.querySelector = st.q; return st; };

test('home: painted by default, every place has an object, labels appear on hover/focus unless switched on, and there is a room guide', () => {
  const st = fakeStage(), { Kq, writes } = load({ stage: st });
  assert.ok(st.cls.has('kqp-painted'));
  assert.match(st.html, /<g class="kq-scene kq-painted" aria-hidden="true"><image class="kq-day" href="art\/quarters-day-desktop\.webp"[^>]*\/><image class="kq-night" href="art\/quarters-night-desktop\.webp"/, 'the room is a painting, with a day and a night version in the same frame');
  assert.match(st.html, /aria-label="Tea pavilion · teacup"><rect class="kq-hit" x="398" y="662"/, 'the Tea pavilion hotspot sits on the painted teacup');
  assert.match(st.html, /viewBox="0 0 1672 941" preserveAspectRatio="none"/, 'the whole painting shows; hotspots sit in image pixels, so letterboxing never moves them');
  // cabinet → Gu, notebook → Writing table, bookshelf → archive, scroll → calendar, doorway → courtyard, round window → Our Little Universe
  const targets = [...Kq.HOME.map(h => h[1])];
  for (const t of ['study:cultivation', 'today', 'practice', 'library:courses', 'plan', 'settings', 'company']) assert.ok(targets.includes(t), 'no object for ' + t);
  assert.match(st.html, /<svg class="kqp-home" /, 'labels hidden until hover or focus');
  assert.match(st.html, /data-kv="today" tabindex="0" role="button" aria-label="Writing table"/);
  assert.match(st.html, /data-kt="practice" tabindex="0" role="button" aria-label="Practice courtyard · doorway"/);
  assert.match(st.html, /data-qmoon="1" tabindex="0" role="button" aria-label="Our Little Universe · round window"/);
  assert.ok(!/data-qtable/.test(st.html), 'the writing table opens the daily leaf, never a session');
  assert.match(st.html, /<details class="kqp-guide"><summary>Destinations<\/summary>/);
  assert.match(st.html, /class="kqp-id"[\s\S]*<b>Southern Border<\/b><span>Studying Mathematics<\/span>/);
  assert.ok(!/iroha-desk|kaguya-still/.test(st.html), 'the live companions stay; no painted duplicates');
  assert.deepStrictEqual(writes, []);
  const on = fakeStage(); load({ stage: on, prefs: { showLabels: true } }); assert.match(on.html, /<svg class="kqp-home kqp-labels"/);
});

test('home: switching the painted room off, or Simplify, restores the original scene', () => {
  for (const prefs of [{ home: false }, { simplify: true }]) { const st = fakeStage(); load({ stage: st, prefs }); assert.ok(!st.cls.has('kqp-painted')); assert.strictEqual(st.html, ''); }
  const simp = load({ prefs: { simplify: true } }).M.PANELS.cultivation();
  for (const id of ['scroll', 'table', 'planner', 'cabinet', 'shelf', 'chest', 'door', 'iroha', 'kaguya']) assert.match(simp, new RegExp(`id="kq-place-${id}"`));
});

test('the clock: quiet outside study, an explicitly labelled session timer with pause/resume while studying', () => {
  assert.match(Q, /Session timer · \$\{esc\(a\.subject \|\| 'study'\)\}/);
  assert.match(Q, /data-qpause="1">\$\{a\.running \? 'Pause' : 'Resume'\}/);
  assert.match(Q, /kqp-quiet/); assert.match(Q, /Planner · \$\{esc/);
  assert.match(Q, /prefers-reduced-motion:reduce\)\{\.kq-breathe\{animation:none/);
});

test('the serpent stays an illustrative sign diagram; no decay, upkeep or later-arc story names', () => {
  assert.match(Q, /illustrative sign diagram[^<]*not a graph/);
  assert.match(Q, /class="pt-excluded"/); assert.match(Q, /mask="url\(#\$\{P\}-hole\)"/);
  assert.ok(!/graph of/i.test(Q));
  assert.ok(!/decay\s*\(|upkeep\s*\(/.test(Q));
  assert.ok(!/Venerable|Heavenly Court|Lang Ya|Rank [6-9]|Fang Yuan/.test(Q));
});

test('chapter states, filters and the drawn Gu: untouched chapters are Unstarted, never "On its way"', () => {
  const r = load({ done: 20 }), h = r.M.PANELS.cultivation(), K = r.Kq;
  assert.match(h, /data-st="studying" data-name="basic mathematics"/); assert.match(h, /data-st="studying" data-name="sets"/);
  assert.match(h, /data-qf="q"/); assert.match(h, /<option value="studying">Studying \(2\)<\/option>/);
  const u = load({ done: 0 }).M.PANELS.cultivation();
  assert.match(u, /data-st="unstarted" data-name="basic mathematics"><svg class="kqc-thumb"[^]*?<\/svg><span><b>Basic Mathematics<\/b> <span class="kqc-st kqc-st-unstarted">Unstarted<\/span><br><span class="kl-small">23 lectures · not started/);
  assert.match(u, /<option value="unstarted">Unstarted \(1\)<\/option>/);
  assert.doesNotMatch(h, /On its way/);
  // the nook shows a cocoon for a chapter being studied, and inspection brings it forward with name, state and next action
  assert.match(h, /clipPath id="egg-n0c"/);
  r.click({ qsel: KEYB }); const g = r.M.PANELS.cultivation();
  assert.match(g, /<h2 class="kqc-name">Basic Mathematics Gu <span class="kqc-st kqc-st-studying">Studying<\/span>/);
  assert.match(g, /<button class="kl-primary" data-qgo="today:today">Open today’s lectures<\/button><button data-qstudy="bm:Basic Mathematics">Guided session on this chapter<\/button>/);
  // obtained chapters are creatures, not cocoons
});

test('returning to quarters by click or tap leaves no object highlighted; keyboard focus still shows its ring', () => {
  const h = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(!/\.kq-hot:focus \.kq-ring/.test(h) && !/\.kq-hot:focus \.kqp-lab/.test(h), 'plain :focus (set by the desk on return) never lights an object');
  assert.match(h, /\.kq-hot:hover \.kq-ring,\.kq-hot:focus-visible \.kq-ring\{opacity:\.9\}/);
  assert.match(h, /body\.kq-ptr \.kq-hot:focus-visible:not\(:hover\) \.kq-ring/);
});

test('kept ring: one segment per essential skill, gold for each kept one; no approved list, no ring', () => {
  const { ctx, Kq } = load(), g = gu('Basic Mathematics', 'learning', ['a', 'b', 'c']);
  assert.strictEqual(Kq.keptRing(g), '', 'no KgGuHome: nothing drawn');
  ctx.KgGuHome = { kept: k => k === g.key ? { n: 1, m: 3, rows: [] } : null };
  const r = Kq.keptRing(g);
  assert.strictEqual((r.match(/<path /g) || []).length, 3); assert.strictEqual((r.match(/stroke="#f5d27a"/g) || []).length, 1);
  assert.match(r, /<title>1 of 3 skills kept<\/title>/);
  assert.strictEqual(Kq.keptRing(gu('Sets', 'learning', ['x'])), '', 'a Gu without an approved list has no ring');
  ctx.KgGuHome = { kept: () => { throw new Error('boom'); } }; assert.strictEqual(Kq.keptRing(g), '', 'errors never break the cabinet');
});

test('portrait tablets use the portrait quarters painting, keeping the Steward’s station lantern in the viewport', () => {
  const breakpoint = html.match(/\(max-aspect-ratio:(\d+)\/(\d+)\)/);
  assert.ok(breakpoint, 'the scene has a portrait breakpoint');
  const ratio = +breakpoint[1] / +breakpoint[2];
  assert.ok(768 / 900 <= ratio, 'a 768x900 tablet is portrait layout, not the cropped desktop painting');
  assert.ok(1280 / 800 > ratio, 'a 1280x800 desktop stays on the desktop painting');
  assert.ok(!/aspect-ratio:4\/5/.test(html), 'every scene rule uses the same portrait breakpoint');
  const mm = q => { const m = q.match(/\(max-aspect-ratio:(\d+)\/(\d+)\)/); return { matches: !!m && 768 / 900 <= +m[1] / +m[2] }; };
  const st = fakeStage(); load({ stage: st, mm });
  assert.match(st.html, /href="art\/quarters-day-phone\.webp"/);
  assert.match(st.html, /viewBox="0 0 941 1672" preserveAspectRatio="none"/);
  assert.match(st.html, /data-kv="settings" tabindex="0" role="button" aria-label="Steward’s station · hanging lantern"><rect class="kq-hit" x="35" y="0" width="150" height="245"/);
  const scale = 768 / 941, vh = 900;
  for (const [, , , [x, y, w, h]] of [['qgo', 'study:cultivation', 'Gu cabinet', [8, 270, 225, 420]], ['kv', 'today', 'Writing table', [130, 618, 380, 182]], ['kv', 'settings', 'Steward’s station', [35, 0, 150, 245]]]) {
    assert.ok(x * scale >= 0 && (x + w) * scale <= 768 && y * scale >= 0 && (y + h) * scale <= vh, 'hotspot stays on screen');
  }
  assert.ok(768 * 1672 / 941 * .5 > 800 * scale, 'the card starts below the table, never covering its hotspot');
  assert.match(html, /padding:calc\(100vw \* 1672 \/ 941 \* \.5\) 12px 120px!important/);
  assert.match(html, /@media \(max-aspect-ratio:1\/1\) and \(min-width:641px\)\{[^}]*kqp-id\.kqp-id\{left:auto!important;right:12px!important;max-width:calc\(\(100vw - 230px\) \/ var\(--kgz, 1\)\)\}/, 'on portrait tablets the plaque clears the lantern hotspot');
  const desk = fakeStage(); load({ stage: desk, mm: q => ({ matches: false }) });
  assert.match(desk.html, /viewBox="0 0 1672 941" preserveAspectRatio="none"/);
});
