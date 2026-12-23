'use strict';
// Iroha Mastery Dojo + Mastery Prep Day (21 Dec 2026): 5-question adaptive waves mixing PW + ALLEN notes,
// slow-win (>4 min) detection, sub-skill mastery that unlocks the Chapter Proof, and the all-day prep plan.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');

function slice(from, to) {
  const a = html.indexOf(from), b = html.indexOf(to, a);
  assert.ok(a > -1 && b > a, `slice ${from} -> ${to}`);
  return html.slice(a, b);
}

const planSrc = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('root.StudyPlan=api'));
const MON = '2026-11-23', NOW = new Date('2026-11-23T06:00:00Z').getTime();
class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
function studyPlan(lab) {
  const store = { 'kg-lab-v1': JSON.stringify(lab) };
  const ctx = { Date: FixedDate, Math, JSON, Number, String, Object, Array, Set, Map, console, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } } };
  ctx.globalThis = ctx; ctx.__noCExam = true;
  vm.runInNewContext(planSrc, ctx);
  return ctx.StudyPlan;
}
const CTX = { actual14: {}, loggedAny: false, diplomaToday: 0, noCExam: true };

test('Mastery Prep Day schedules the 6 Dojo stages and a 6:30 PM proof slot that unlocks only when ready', () => {
  const blank = studyPlan({ sched: {} });
  const base = { syl: blank.seedSyllabus(), sched: { reading: false, wake: { [MON]: 420 } } };
  const normal = studyPlan(JSON.parse(JSON.stringify(base))).templateDay(base, MON, 1, 420, CTX);
  assert.ok(!normal.rows.some(r => /Mastery Dojo/.test(r.title || '')), 'a normal day has no Dojo blocks');

  const prep = { ...base, sched: { ...base.sched, masteryDay: { [MON]: { ch: 'm-basic-mathematics', name: 'Basic Mathematics' } } } };
  const day = studyPlan(JSON.parse(JSON.stringify(prep))).templateDay(prep, MON, 1, 420, CTX);
  assert.strictEqual(day.special, 'Mastery Prep Day · Basic Mathematics');
  assert.deepStrictEqual([day.masteryDay.ch, day.masteryDay.ready], ['m-basic-mathematics', false]);
  const study = day.rows.filter(r => r.kind === 'study');
  assert.strictEqual(study.filter(r => /Wave [1-4]/.test(r.title)).length, 4, 'four Dojo waves');
  assert.ok(study.every(r => /Mastery Dojo/.test(r.title)), 'no ordinary lecture or practice block remains on a Mastery Prep Day');
  const titles = study.map(r => r.title).join('\n');
  for (const part of ['Wave 1', 'Wave 2', 'Wave 3', 'Wave 4', 'Post-Proof Review', 'Evening Light Recall & Error-Sheet Lock', 'Final sub-skill repair wave']) assert.ok(titles.includes(part), part);
  const proof = day.rows.find(r => r.s === 1110 && r.e === 1170);
  assert.ok(proof && /🔒/.test(proof.title) && /Chapter Proof unlocks once all sub-skills hit Ready/.test(proof.title), 'not-ready day shows a locked 6:30 PM proof slot');

  const ready = JSON.parse(JSON.stringify(prep));
  ready.medals = { 'm-basic-mathematics': { at: NOW } };
  const dayReady = studyPlan(ready).templateDay(ready, MON, 1, 420, CTX);
  const proofReady = dayReady.rows.find(r => r.s === 1110 && r.e === 1170);
  assert.ok(proofReady && /UNLOCKED/.test(proofReady.title), 'medal unlocks the proof slot');

  const bySkills = JSON.parse(JSON.stringify(prep));
  bySkills.dojoSkills = { 'm-basic-mathematics': { a: { st: 'ready' }, b: { st: 'ready' }, c: { st: 'ready' }, d: { st: 'ready' }, e: { st: 'warming' } } };
  bySkills.dojoWaves = { 'm-basic-mathematics': 1 };
  assert.strictEqual(studyPlan(JSON.parse(JSON.stringify(bySkills))).templateDay(bySkills, MON, 1, 420, CTX).masteryDay.ready, false, 'one wave is not enough');
  bySkills.dojoWaves = { 'm-basic-mathematics': 2 };
  assert.strictEqual(studyPlan(JSON.parse(JSON.stringify(bySkills))).templateDay(bySkills, MON, 1, 420, CTX).masteryDay.ready, false, '2 waves unlock Phase 2, but Proof still needs 2 clean Phase-2 waves');
  bySkills.dojoP2Waves = { 'm-basic-mathematics': 1 };
  assert.strictEqual(studyPlan(JSON.parse(JSON.stringify(bySkills))).templateDay(bySkills, MON, 1, 420, CTX).masteryDay.ready, false, 'one clean Phase-2 wave is not enough for Proof');
  bySkills.dojoP2Waves = { 'm-basic-mathematics': 2 };
  assert.strictEqual(studyPlan(JSON.parse(JSON.stringify(bySkills))).templateDay(bySkills, MON, 1, 420, CTX).masteryDay.ready, true, 'Phase 2 unlocked + 2 clean Phase-2 waves');
  bySkills.dojoSkills['m-basic-mathematics'].e.st = 'shaky';
  assert.strictEqual(studyPlan(JSON.parse(JSON.stringify(bySkills))).templateDay(bySkills, MON, 1, 420, CTX).masteryDay.ready, false, 'a shaky skill locks Phase 2 and proof');
});

function waveApi(L) {
  const M = { loadBank: async () => [
    { id: 'bm-01', ch: 'm-basic-mathematics', topic: 'Modulus', t: 'Solve |x-1|=3', a: '4', skill: 'modulus', fam: 'mod-1' },
    { id: 'bm-02', ch: 'm-basic-mathematics', topic: 'Logarithm', t: 'log2 8 = ?', a: '3', skill: 'log', fam: 'log-1' },
    { id: 'bm-03', ch: 'm-basic-mathematics', topic: 'Inequality', t: 'x^2<4', a: '-2<x<2', skill: 'ineq', fam: 'ineq-1' },
    { id: 'bm-04', ch: 'm-basic-mathematics', topic: 'Wavy curve', t: 'Sign of (x-1)', a: '+', skill: 'wavy', fam: 'wavy-1' },
    { id: 'bm-05', ch: 'm-basic-mathematics', topic: 'Modulus', t: 'Solve |x+2|=5', a: '3', skill: 'modulus', fam: 'mod-2' },
    { id: 'bm-06', ch: 'm-basic-mathematics', topic: 'Logarithm', t: 'log3 27', a: '3', skill: 'log', fam: 'log-2' },
    { id: 'bm-07', ch: 'm-basic-mathematics', topic: 'Wavy curve', t: 'Sign of (x+1)', a: '-', skill: 'wavy', fam: 'wavy-2' }
  ] };
  const chap = id => (id === 'm-basic-mathematics' ? { id, name: 'Basic Mathematics', subj: 'maths' } : null);
  return new Function('L', 'M', 'chap', 'today', slice('  const DOJO_BRIDGE = {', '  function dojoCardHTML') + '\nreturn { buildDojoWave, masteryStatus, dojoNoteContext, DOJO_BRIDGE, twoPathHint };')(L, M, chap, () => MON);
}

test('Dojo waves hold 5 questions across PW + ALLEN flavors and repair prioritizes shaky skills', async () => {
  const L = { dojoSkills: {}, dojoWaves: {}, badBank: {}, seenQ: {}, lectures: [], syl: { qs: [] }, allen: { qs: [] }, dojo: { seenIds: [] } };
  const api = waveApi(L);
  for (const [k, br] of Object.entries(api.DOJO_BRIDGE)) assert.ok(k && br.pw && br.pw.length && br.allen && br.allen.length, `bridge names PW and ALLEN for ${k}`);
  assert.match(api.DOJO_BRIDGE['m-basic-mathematics'].allen.join(' '), /Sets and Relations/);

  const w1 = await api.buildDojoWave('m-basic-mathematics');
  assert.strictEqual(w1.waveNo, 1);
  assert.strictEqual(w1.mode, 'diagnostic');
  assert.strictEqual(w1.qs.length, 5);
  assert.strictEqual(new Set(w1.qs.map(q => q.bid)).size, 5, 'no repeated question in one wave');
  const flavors = w1.qs.map(q => q.flavor).join(' | ');
  assert.match(flavors, /PW \+ ALLEN Synthesis/);
  assert.match(flavors, /Dual-Note Wildcard/);
  assert.ok(w1.qs.every(q => q.a && typeof q.u === 'string' && q.flavor && q.ch === 'm-basic-mathematics'), 'each question carries its answer, unit and flavor');

  L.dojoSkills['m-basic-mathematics'] = { modulus: { st: 'shaky', misses: 2 } };
  L.dojoWaves['m-basic-mathematics'] = 1;
  const w2 = await api.buildDojoWave('m-basic-mathematics', 'repair');
  assert.strictEqual(w2.waveNo, 2);
  assert.strictEqual(w2.qs.length, 5);
  assert.strictEqual(w2.qs[0].skill, 'modulus', 'repair wave opens on the shaky skill');
  assert.ok(w2.qs[0].flavor.includes('Repair') || w2.qs.some(q => q.flavor.includes('Repair')));

  const hint = api.twoPathHint({ topic: 'Modulus', t: 'Solve |x-1|=3', flavor: 'Core' });
  assert.match(hint, /PW path: .*breakpoint/);
  assert.match(hint, /ALLEN shortcut: .*graph/);
});

function gradeApi(L) {
  const ms = slice('  function masteryStatus(chId)', '  M.masteryReady');
  const M = { render() {}, checkStickers() {}, yourText: () => '', keyText: () => '' };
  const masteryStatus = new Function('L', ms + '\nreturn masteryStatus;')(L);
  return new Function('L', 'M', 'right', 'attempt', 'save', 'I', 'ask', 'Date', 'twoPathHint', 'chName', 'masteryStatus',
    slice('  async function gradeDojo()', '  function dojoCardHTML') + '\nreturn { gradeDojo };')(L, M, q => q.x === q.a, () => {}, () => {}, () => {}, async () => ({}), Date, () => 'PW path\nALLEN path', () => 'Basic Mathematics', masteryStatus).gradeDojo;
}
const qn = (i, over = {}) => Object.assign({ t: 'Q' + i, a: '4', x: '4', s: 60, skill: 'sk' + i, topic: '', flavor: 'Core' }, over);

test('Dojo grading warms skills, flags misses and >4 min Slow Wins, and unlocks proof after two clean waves', async () => {
  const L = { dojo: { ch: 'm-basic-mathematics', state: 'open', start: 0, waveNo: 1, mode: 'diagnostic', qs: [1, 2, 3, 4, 5].map(i => qn(i)) }, dojoSkills: {}, dojoWaves: {}, medals: {} };
  await gradeApi(L)();
  assert.strictEqual(L.dojo.state, 'done');
  assert.strictEqual(L.dojo.score, 5);
  assert.strictEqual(L.dojo.nextMode, 'escalate');
  assert.strictEqual(L.dojoWaves['m-basic-mathematics'], 1);
  assert.match(L.dojo.diagnosis, /5\/5 clean and fast/);
  assert.match(L.dojo.diagnosis, /🔒 Proof readiness: 0\/4 Ready · 5 warming/);
  assert.ok(Object.values(L.dojoSkills['m-basic-mathematics']).every(v => v.st === 'warming'), 'one clean hit warms, it does not certify');

  L.dojo = { ch: 'm-basic-mathematics', state: 'open', start: 0, waveNo: 2, mode: 'escalate', qs: [1, 2, 3, 4, 5].map(i => qn(i)) };
  await gradeApi(L)();
  assert.strictEqual(L.dojoWaves['m-basic-mathematics'], 2);
  assert.match(L.dojo.diagnosis, /✅ Phase 2 unlocked! 0\/2 clean Phase-2 waves/);
  assert.ok(Object.values(L.dojoSkills['m-basic-mathematics']).every(v => v.st === 'ready'));

  L.dojoP2Waves = {};
  L.dojo = { ch: 'm-basic-mathematics', state: 'open', start: 0, waveNo: 3, mode: 'escalate', phase: 2, qs: [1, 2, 3, 4, 5].map(i => qn(i)) };
  await gradeApi(L)();
  assert.strictEqual(L.dojoP2Waves['m-basic-mathematics'], 1);
  assert.match(L.dojo.diagnosis, /Phase 2 unlocked! 1\/2 clean Phase-2 waves/, 'one clean Phase-2 wave does not unlock the Proof');
  L.dojo = { ch: 'm-basic-mathematics', state: 'open', start: 0, waveNo: 4, mode: 'escalate', phase: 2, qs: [1, 2, 3, 4, 5].map(i => qn(i)) };
  await gradeApi(L)();
  assert.strictEqual(L.dojoP2Waves['m-basic-mathematics'], 2);
  assert.match(L.dojo.diagnosis, /✅ Phase 2\/2 complete .* cleared to take the 60-minute Chapter Proof/, 'two clean Phase-2 waves unlock the Proof');

  const Lp2 = { dojo: { ch: 'm-basic-mathematics', state: 'open', start: 0, waveNo: 3, mode: 'escalate', phase: 2, qs: [qn(1, { x: '9' }), qn(2), qn(3), qn(4), qn(5)] }, dojoSkills: { 'm-basic-mathematics': { sk1: { st: 'ready' }, sk2: { st: 'ready' }, sk3: { st: 'ready' } } }, dojoWaves: { 'm-basic-mathematics': 2 }, dojoP2Waves: {}, medals: {} };
  await gradeApi(Lp2)();
  assert.strictEqual(Lp2.dojoP2Waves['m-basic-mathematics'] || 0, 0, 'a 4/5 Phase-2 wave with a shaky sub-skill is not clean');

  const L2 = { dojo: { ch: 'm-basic-mathematics', state: 'open', start: 0, waveNo: 1, mode: 'diagnostic', qs: [qn(1, { x: '9' }), qn(2, { s: 300 }), qn(3), qn(4), qn(5)] }, dojoSkills: {}, dojoWaves: {}, medals: {} };
  await gradeApi(L2)();
  assert.strictEqual(L2.dojo.score, 4);
  assert.strictEqual(L2.dojo.nextMode, 'repair');
  assert.match(L2.dojo.diagnosis, /4\/5\. Weak sub-skills flagged: sk1\. Slow Wins \(>4 min\): Q2 \(sk2: 5m 0s\)/);
  assert.strictEqual(L2.dojoSkills['m-basic-mathematics'].sk1.st, 'shaky');
  assert.strictEqual(L2.dojoSkills['m-basic-mathematics'].sk2.st, 'warming');

  const L3 = { dojo: { ch: 'm-basic-mathematics', state: 'open', start: 0, waveNo: 1, mode: 'diagnostic', qs: [qn(1, { s: 240 }), qn(2, { s: 241 }), qn(3), qn(4), qn(5)] }, dojoSkills: {}, dojoWaves: {}, medals: {} };
  await gradeApi(L3)();
  assert.strictEqual(L3.dojo.qs[0].slowWin, false, 'exactly 4 minutes is not a Slow Win');
  assert.strictEqual(L3.dojo.qs[1].slowWin, true);
  assert.strictEqual(L3.dojo.nextMode, 'repair');
});

test('Dojo card, prep-day toggle and readiness gate are wired into Exams, Practice and saved state', () => {
  assert.match(html, /M\.masteryReady = masteryStatus;/);
  assert.match(html, /return html \+ '<\/section>' \+ dojoCardHTML\('exams'\) \+ sparring\(\);/);
  assert.match(html, /return dojoCardHTML\('practice'\) \+ sprintCard\(\) \+ raidCard\(\)/);
  assert.match(html, /data-a="dojoday" data-ch="\$\{esc\(selCh\)\}"/);
  assert.match(html, /sc\.masteryDay\[d\] = \{ ch: chId, name: chName\(chId\) \|\| chId \};/);
  assert.match(html, /delete sc\.masteryDay\[d\];/);
  assert.match(html, /if \(L\.dojo && L\.dojo\.state === 'loading'\) \{ L\.dojo\.state = 'error'; L\.dojo\.err = 'reload'; \}/);
  assert.match(html, /for\(const k of \['wake','plan','extend','piano','food','switches','edits','focus','weekSize','shift','hoursPattern','studyStart','templates','onlySubj','noNewLec','masteryDay'\]\)/);
  assert.match(html, /skSolid=skVals\.filter\(x=>x&&\(x\.st==='ready'\|\|\(x\.streak\|\|0\)>=2\)\)\.length,skShaky=skVals\.some\(x=>x&&x\.st==='shaky'\)/);
  assert.match(html, /p2Unlocked=skVals\.length>0&&\(\(L&&L\.dojoWaves&&L\.dojoWaves\[chId\]\)\|\|0\)>=2&&skSolid>=Math\.min\(3,skVals\.length\)&&!skShaky/);
  assert.match(html, /rdy=!!\(L&&L\.medals&&L\.medals\[chId\]\)\|\|\(p2Unlocked&&\(\(L&&L\.dojoP2Waves&&L\.dojoP2Waves\[chId\]\)\|\|0\)>=2\)/);
});
