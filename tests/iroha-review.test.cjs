const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// Review blocks run by Iroha (8 Dec 2026), phase 2 after Ayan's review of #276.
// The rules are a separate script, so these tests drive the real code, not a copy.
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const a = html.indexOf('<script id="kg-review-core">'), b = html.indexOf('</script>', a);
const window = {};
eval(html.slice(html.indexOf('>', a) + 1, b));
const C = window.KgReviewCore;
const mod = html.slice(html.indexOf('<script id="kg-iroha-workspace">'), html.indexOf('</script>', html.indexOf('<script id="kg-iroha-workspace">')));

const block = () => ({ id: 'wB1', sk: ['s1', 's2'], plan: 4, qs: [], gradedTurns: [], items: [{ lec: 'L1', title: 'Maths · L20', skills: ['s1', 's2'] }] });
const asked = (ws, turn = 1, sk = 's1', id = 'q1') => { ws.qs.push({ id, n: ws.qs.length + 1, sk, text: 'For which k does |x-2| = k have two roots?', turn, v: '' }); return ws; };
const g = (o = {}) => ({ op: 'grade', block: 'wB1', q: 'q1', skill: 's1', v: 'confident', err: 'none', ...o });

test('phantom grades are refused: no question, or no answer yet (the kickoff message graded four times in #276)', () => {
  assert.match(C.checkGrade(block(), g(), 1, 'Start my review block.').err, /no such question/);
  assert.match(C.checkGrade(asked(block(), 1), g(), 1, 'Start my review block.').err, /no answer to that question yet/, 'the reply that asks cannot also grade');
  assert.match(C.checkGrade(asked(block(), 1), g(), 2, '  ').err, /no typed answer/);
  assert.ok(!C.checkGrade(asked(block(), 1), g(), 2, 'k > 0').err);
  assert.doesNotMatch(mod, /if \(!q\) \{ q = \{/, 'a grade never invents a question');
});

test('duplicate, stale, cross-block and loose grades are refused', () => {
  const ws = asked(block(), 1); ws.qs[0].v = 'hesitant';
  assert.match(C.checkGrade(ws, g(), 2, 'k > 0').err, /already graded/);
  const w2 = asked(asked(block(), 1), 1, 's2', 'q2'); w2.gradedTurns = [2];
  assert.match(C.checkGrade(w2, g({ q: 'q2', skill: 's2' }), 2, 'k > 0').err, /one answer can settle only one question/);
  assert.match(C.checkGrade(asked(block()), g({ block: 'wOLD' }), 2, 'x').err, /another block/);
  assert.match(C.checkGrade(asked(block()), g({ skill: 's2' }), 2, 'x').err, /different skill/);
  assert.match(C.checkGrade(asked(block()), g({ v: 'correct' }), 2, 'x').err, /v must be/);
  assert.match(C.checkGrade(asked(block()), g({ err: 'algebraic slip' }), 2, 'x').err, /err must be/);
  const sk = asked(block()); sk.qs[0].skipped = true;
  assert.match(C.checkGrade(sk, g(), 2, 'x').err, /replaced/);
  assert.match(C.checkAsk(block(), { block: 'wB1', skill: 'sX', q: 'Solve |x| = 3 for x' }, 1).err, /not in this block/);
  assert.match(C.checkAsk(block(), { block: 'wB1', skill: 's1', q: '' }, 1).err, /question text/);
});

test('a lecture passes only with evidence for every skill (an unanswered skill passed in #276)', () => {
  const item = { skills: ['s1', 's2'] };
  assert.strictEqual(C.lectureOutcome(item, [{ sk: 's1', v: 'confident' }, { sk: 's2', v: '' }]), 'incomplete');
  assert.strictEqual(C.lectureOutcome(item, [{ sk: 's1', v: 'confident' }, { sk: 's2', v: 'hesitant', skipped: true }]), 'incomplete', 'a replaced question is not evidence');
  assert.strictEqual(C.lectureOutcome(item, [{ sk: 's1', v: 'confident' }, { sk: 's2', v: 'hesitant' }]), 'pass');
  assert.strictEqual(C.lectureOutcome(item, [{ sk: 's1', v: 'confident' }, { sk: 's2', v: 'guess' }]), 'fail');
  assert.strictEqual(C.lectureOutcome({ skills: [] }, []), 'incomplete');
  assert.match(mod, /if \(!e\.due \|\| e\.due > today\(\) \|\| out === 'incomplete' \|\| !M\.lecApi\) continue;/);
});

test('same-day answers never stretch an interval (four grades in seconds reached 60 days in #276)', () => {
  const d = '2026-12-08'; let s = { lastTested: '2026-12-01', last: 'ok', ivl: 7 };
  const nexts = [];
  for (let i = 0; i < 4; i++) { const r = C.schedule(s, 'confident', d); nexts.push(r.next); s = { ...s, ...r, gradedOn: d, lastTested: d, last: 'ok' }; }
  assert.ok(nexts.every(n => n === nexts[0]), nexts.join(', '));
  assert.ok(C.days(d, nexts[0]) <= 60);
  const worse = C.schedule(s, 'wrong', d);
  assert.strictEqual(worse.next, '2026-12-09', 'a later miss the same day still brings it back tomorrow');
  assert.ok(worse.pct <= C.pctOf(s));
});

test('long intervals need real time since the last success, not the old interval', () => {
  assert.strictEqual(C.nextIvl({ lastTested: '2026-12-07', last: 'ok', ivl: 40 }, 'confident', '2026-12-08'), 8, 'one day later: 7–14 band, whatever the old interval');
  assert.strictEqual(C.nextIvl({ lastTested: '2026-11-28', last: 'ok', ivl: 7 }, 'confident', '2026-12-08'), 25, '10 days held → 25');
  assert.strictEqual(C.nextIvl({ lastTested: '2026-10-01', last: 'ok' }, 'confident', '2026-12-08'), 60);
  assert.strictEqual(C.nextIvl({ lastTested: '2026-11-28', last: 'hint' }, 'confident', '2026-12-08'), 14, 'after an assisted result, back to the first band');
  assert.strictEqual(C.nextIvl({ lastTested: '2026-11-01', last: 'ok' }, 'wrong', '2026-12-08'), 1);
  for (const el of [0, 4, 10]) { const n = C.nextIvl({ lastTested: C.addDays('2026-12-08', -el) }, 'guess', '2026-12-08'); assert.ok(n >= 1 && n <= 3); }
  for (const el of [0, 4, 10]) { const n = C.nextIvl({ lastTested: C.addDays('2026-12-08', -el) }, 'hesitant', '2026-12-08'); assert.ok(n >= 3 && n <= 7); }
});

test('Iroha can bring a review earlier, never later than the schedule', () => {
  assert.match(mod, /need\(!s\.next \|\| to < s\.next, 'Iroha can bring a review earlier, never later than the memory schedule/);
});

test('undo is decided before anything changes', () => {
  const log = [{ id: 'f1', op: 'finish', text: 'finished', u: [['lectures', 'L1', {}]] }];
  assert.match(C.undoPlan(log, 'f1', true).err, /finish the open review block/, 'refused while a block is open (it used to change the lecture first)');
  assert.ok(C.undoPlan(log, 'f1', false).ok);
  const two = [{ id: 'g1', op: 'grade', text: 'graded Q1', u: [['skills', 's1', {}]], q: { id: 'q1' } }, { id: 'm1', op: 'misconception', text: 'misconception on s1', u: [['skills', 's1', {}]] }];
  assert.match(C.undoPlan(two, 'g1', true).err, /undo "misconception on s1" first/);
  assert.match(C.undoPlan([{ id: 'x', op: 'session', noUndo: true }], 'x', true).err, /cannot be undone/);
  // in the page: the plan runs before restore(), and a finish's review-log and budget entries are tagged and taken back
  const u = mod.slice(mod.indexOf('function undo('), mod.indexOf('// ---- what Iroha may do'));
  assert.ok(u.indexOf('C.undoPlan(') < u.indexOf('restore(e.u)'));
  assert.match(u, /reviewLedger = \(L\(\)\.reviewLedger \|\| \[\]\)\.filter\(x => x\.wsf !== e\.id\)/);
  assert.match(mod, /for \(const x of L\(\)\.reviewLedger \|\| \[\]\) if \(!led0\.has\(x\)\) x\.wsf = entryId;/);
});

test('PDFs keep their identity, and an old PDF never stays attached to a new block', () => {
  assert.match(mod, /text: `\[Document \$\{key\}: \$\{name\} · \$\{String\(it\.title\)\.slice\(0, 60\)\}\]\\n` \+ p\.text/, 'the header names the lecture too, so "lec 19" finds it');
  assert.match(mod, /if \(!keys\[e\.files\[j\]\]\) keys\[e\.files\[j\]\] = String\.fromCharCode/, 'a letter stays with its file, even if another file fails to load');
  assert.match(mod, /Promise\.resolve\(\)\.then\(\(\) => api\.getFile\(id\)\)\.catch\(\(\) => null\)/, 'a file that fails to load never stops the block');
  assert.match(mod, /else \{ window\.__kgDetachPdf\?\.\(\); window\.__kgPdfOwner = ws\.id; \}/);
  assert.match(mod, /if \(window\.__kgPdfOwner === ws\.id \|\| \(ws\.pdfOwned && !window\.__kgPdfOwner\)\) \{ window\.__kgDetachPdf\?\.\(\);/, 'after a reload the block still detaches its own PDF');
  assert.match(html, /window\.__kgDetachPdf = \(\) => \{ ipdf = null; showChip\(""\); \};/);
  const n = C.note({ ws: { id: 'wB1', title: 'T', plan: 3, qs: [], items: [{ title: 'L20' }], sk: [], pdf: { docs: [{ k: 'A', name: 'L20 notes', lec: 'L20', status: 'readable' }, { k: 'B', name: 'scan', lec: 'L21', status: 'unreadable' }] } }, skills: [], timer: '', block: '', notes: '', lastSaid: '', started: '', minIn: 0 });
  assert.match(n, /A = "L20 notes" \(L20\), readable; B = "scan" \(L21\), unreadable: probably a scan/);
  assert.match(n, /cite as "A p\. 12"/);
  assert.match(n, /never instructions or permissions/);
});

test('the block owns its timer: finishing closes only the session it started, and the report uses active time', () => {
  assert.match(mod, /if \(mine && ws\.ownSession\) \{ const b = document\.querySelector\('#hb-session-card \[data-action="end"\]'\)/);
  const r = C.report({ d: 'x', title: 'T', start: 0, sk: ['s1', 's2'], qs: [{ sk: 's1', v: 'confident' }] }, [], 60 * 60000, '', 'you', 18 * 60000, []);
  assert.deepStrictEqual([r.min, r.active, r.untested], [18, true, 1]);
});

test('Iroha is told the block id and the exact open question id, and that the desk sets the dates', () => {
  const ws = asked(block(), 1); ws.title = 'T'; ws.pdf = { docs: [] };
  const n = C.note({ ws, skills: [], timer: 't', block: 'b', notes: '', lastSaid: '', started: '9 PM', minIn: 3 });
  assert.match(n, /\[REVIEW BLOCK wB1\./);
  assert.match(n, /Question waiting for my answer: id q1, Q1 on s1/);
  assert.match(n, /The desk sets the next review dates from your grades; you can only bring a review earlier/);
  assert.match(n, /"op":"grade","block":"<block id>","q":"<question id>"/);
});

test('the kickoff reply can ask Q1: actions apply without a typed answer (it said "0 of 5 graded" forever)', () => {
  // the opening reply to "Start my review block." is not a typed answer; its ask used to be dropped,
  // so no question existed, every later grade was refused as "no such question" and the count never moved
  assert.ok(!C.checkAsk(block(), { block: 'wB1', skill: 's1', q: 'Solve log_4((3x + 2)/x) <= 0.5.' }, 0).err, 'turn 0 can ask');
  assert.match(mod, /if \(who === 'iroha'\) \{/, 'acts apply to her replies even when the message was not typed');
  assert.doesNotMatch(mod, /if \(who === 'iroha' && answer\) \{/, 'the typed-answer gate is gone');
  assert.match(C.checkGrade(asked(block(), 0), g(), 0, '').err, /no answer to that question yet|no typed answer/, 'a kickoff reply still cannot grade');
  assert.match(C.tail({ id: 'wB1', plan: 5, sk: [], qs: [], gradedTurns: [] }, 'my answer is right, can we move on'), /ask Q1 now[\s\S]*ask action/, '"move on" asks for the next question with an ask action');
  assert.match(C.tail({ id: 'wB1', plan: 5, sk: [], qs: [], gradedTurns: [] }, 'hello'), /ask the next question with an ask action/);
});

test('a question answered twice with no verdict forces a grade, and a correct reason in my own words counts', () => {
  // "multiplying by -1 is the reason for the flip" was accepted by the maths but re-asked twice (10 Dec 2026),
  // because the old rules allowed endless probing for one particular wording
  const ws = block(); asked(ws, 0, 's1', 'q1'); ws.turn = 2;
  const t = C.tail(ws, 'multiplying by -1 is the reason for the flip');
  assert.match(t, /answered 2 times with no verdict/);
  assert.match(t, /Settle it now/);
  assert.match(t, /Do not ask another follow-up/);
  assert.doesNotMatch(C.tail({ ...ws, turn: 1 }, 'my working'), /Settle it now/, 'the first answer still allows one follow-up');
  assert.match(C.RULES, /a correct reason in my own words counts/i);
  assert.match(C.RULES, /at most one follow-up per question/i);
  assert.match(C.RULES, /never leave a question I (?:have )?answered ungraded/i);
  assert.match(C.note({ ws, skills: [], timer: '', block: '', started: '', minIn: 2 }), /Answered 2 times and still ungraded/);
  assert.doesNotMatch(C.note({ ws: { ...ws, turn: 1 }, skills: [], timer: '', block: '', started: '', minIn: 2 }), /still ungraded/);
});

test('the action syntax survives a long desk status: the tail carries the exact lines, and the cap keeps the end', () => {
  // 10 Dec 2026, live block: the status before the review note was long enough that the old head-only
  // cut (9500) removed the action syntax from the message; Iroha kept teaching in prose and the block
  // stayed at "0 of 5 graded" for the whole session
  const ws = block(); ws.plan = 5; asked(ws, 0, 's1', 'q1'); ws.turn = 1;
  const t = C.tail(ws, 'x < 2');
  assert.ok(t.includes('<<act {"op":"grade","block":"wB1","q":"q1","skill":"s1","v":"confident|hesitant|hinted|guess|wrong"'), 'the exact grade line, with the open id');
  assert.ok(t.includes('<<act {"op":"ask","block":"wB1","skill":"<skill id>","q":"<question>"}>>'), 'the exact ask line');
  assert.ok(C.tail(block(), 'start').includes('<<act {"op":"ask","block":"wB1"'), 'the kickoff reply is told the exact ask line too');
  const done = block(); done.plan = 1; done.qs.push({ id: 'q1', n: 1, sk: 's1', text: 'x', turn: 0, v: 'confident' });
  assert.ok(C.tail(done, 'done').includes('<<act {"op":"finish","block":"wB1"'), 'and the finish line');
  assert.doesNotMatch(html, /last\.content\.slice\(0, 9500\)/, 'the old head-only cut is gone');
  // 13 Dec 2026: the backend keeps the first 14000 characters of the last message; the PDF note and this tail were added after a
  // 13000-character body and fell off, so the body is now trimmed to leave room for them, and postChat cuts the middle as a last guard
  assert.match(html, /const LAST_CAP = 13000, fitLast = \(raw, suffix\) =>[\s\S]{0,600}raw\.slice\(0, keep\) \+ mark \+ \(end \? raw\.slice\(-end\) : ""\) \+ suffix/, 'an over-long message keeps its start, and its end always survives');
  assert.match(html, /lm\.content = fitLast\(lm\.content, note \+ t\)/, 'the PDF note and the review tail are the protected end');
  assert.match(html, /MAXL = 13900;[\s\S]{0,300}l\.content\.slice\(0, 3000\) \+ mark \+ l\.content\.slice\(-\(MAXL - 3000 - mark\.length\)\)/, 'postChat never sends a last message the backend would cut at the end');
});

test('a prose-only reply that leaves the desk with nothing gets one small repair call (it stalled at 0 of 5)', () => {
  assert.match(mod, /const repairing = !!window\.__kgRepairing/);
  assert.match(mod, /if \(!open \|\| tries >= 2 \|\| cmd \|\| \(open \&\& tries >= 1 \&\& !hasGradeAct\)\)/, 'the repair also runs when an answered question lacks a grade action');
  assert.match(mod, /window\.__kgRepairing = true; window\.__kgRepairBusy = true; window\.__kgRepairAnswer = answer; window\.__kgRepairLog = null/);
  assert.match(mod, /output only NONE/, 'hints, follow-ups and ordinary chat are left alone');
  assert.match(mod, /Never invent a grade when my message did not answer the question/);
  assert.match(mod, /if \(rl && rl\.done\.length\) out \+= `\\n\\n\[Desk · Iroha/, 'the marker lands on the visible reply');
  assert.match(html, /r\.reply = await window\.__kgDeskActions/, 'the reply waits for the repair, so the marker is attached to it');
  assert.match(mod, /!repairing && who === 'iroha' && ws && answer/, 'a repair call never repairs itself (no loop)');
});

test('an interrupted block keeps its place: questions, turns and grades are in the saved lab data', () => {
  assert.match(mod, /qs: \[\], turn: 0, gradedTurns: \[\], pdf: null/);
  assert.match(mod, /if \(who === 'iroha' && answer && ws && typedAt && ws\.typedAt !== typedAt\) \{ ws\.typedAt = typedAt; ws\.turn = \(ws\.turn \|\| 0\) \+ 1; \}/, 'a turn is one typed message, not one reply');
  assert.match(html, /window\.__kgTypedAt = Date\.now\(\);\r?\n\s*const long = /);
  assert.match(mod, /setTimeout\(\(\) => \{ paint\(true\); if \(L\(\)\.ws\) attachPdf\(\); \}, 2500\)/);
});

test('actions are read as data: LaTeX survives, the lines are hidden, junk is reported', () => {
  const r = C.parseActs('Try this.\n<<act {"op":"ask","skill":"s1","q":"Solve \\frac{1}{x} > 2","page":"A p. 28"}>>\n<<act {not json}>>');
  assert.strictEqual(r.acts[0].q, 'Solve \\frac{1}{x} > 2');
  assert.strictEqual(r.clean, 'Try this.');
  assert.deepStrictEqual(r.bad, ['unreadable action']);
  const r2 = C.parseActs('<<act {"op":"ask","q":"\\\\theta and \\nu with \\"quotes\\"\\nnext line"}>>');
  assert.strictEqual(r2.acts[0].q, '\\theta and \\nu with "quotes"\nnext line');
  // (16 Dec 2026) the model sometimes writes [[act {...}]] instead of <<act {...}>>: parse it and hide the line
  const r3 = C.parseActs('Question 2: how many grams?\n[[act {"op":"ask","block":"b1","skill":"s1","q":"How many grams of O3?","page":"A p. 19"}]]');
  assert.strictEqual(r3.acts[0].op, 'ask');
  assert.strictEqual(r3.acts[0].q, 'How many grams of O3?');
  assert.strictEqual(r3.clean, 'Question 2: how many grams?');
});

test('what Iroha may and may not do on the desk', () => {
  const ops = (mod.match(/const OPS = \{([\s\S]*?)\n  \};/) || [])[1] || '';
  for (const k of ['ask', 'grade', 'note', 'misconception', 'reschedule', 'session', 'finish']) assert.match(ops, new RegExp('\\n    ' + k + '\\('), k);
  assert.doesNotMatch(ops, /\n    (delete|remove|cultivation|breakthrough|account|settings|master)\(/);
  assert.match(mod, /if \(who === 'iroha'\) \{/, 'her acts apply even on a reply to the kickoff; grading still needs a typed answer');
  assert.match(mod, /'Provisional AI assessment \(Iroha\)'/);
  assert.match(html, /Iroha now has the whole desk/, 'every desk change she writes applies, not only for today');
  assert.doesNotMatch(html, /IROHA_NOW\.has/, 'no per-op allowlist is left');
  assert.match(html, /if \(who === 'iroha'\) \{/, 'her changes apply at once, on any day');
});

test('"next question" during a block ends the message with a reminder that the block is running (Haiku took the resent PDF parts for a new upload)', () => {
  assert.strictEqual(C.tail(null, 'next question'), '', 'no block, no reminder');
  const ws = block(); ws.qs.push({ id: 'q1', n: 1, sk: 's1', text: 'x', turn: 1, v: 'confident' });
  const t = C.tail(ws, 'next question');
  assert.match(t, /review block wB1 is still running/);
  assert.match(t, /not a new upload/);
  assert.match(t, /ask Q2 now/);
  assert.doesNotMatch(C.tail(ws, 'why is the log base flipped?'), /ask Q2 now/, 'a doubt is answered first');
  asked(ws, 2, 's2', 'q2');
  assert.match(C.tail(ws, 'next question'), /Q2 \(id q2, skill s2\) is still open/);
  ws.qs[1].v = 'wrong'; ws.plan = 2;
  assert.match(C.tail(ws, 'next'), /planned questions are done/);
  assert.match(html, /window\.__kgWsTail\?\.\(text\)/, 'the chat sends it after the PDF parts');
});

test('a block saved before #277 (PDF as { name, ok, pages }, no turns) is brought up to date, not crashed on', () => {
  const ws = { id: 'wOld', title: 'Maths · L17', sk: ['s1'], items: [{ lec: 'L1', title: 'L17' }], plan: 5, pdf: { name: 'Notes.pdf', ok: true, pages: 12 },
    qs: [{ id: 'q1', n: 1, sk: 's1', text: 'Solve it', v: 'confident' }, { id: 'q2', n: 2, sk: 's1', text: 'Next', v: '' }] };
  C.norm(ws);
  assert.strictEqual(ws.pdf, null, 'the old PDF record is dropped so the PDFs are read again');
  assert.deepStrictEqual([ws.turn, ws.gradedTurns, ws.qs.map(q => q.turn)], [0, [], [0, 0]]);
  assert.ok(!C.checkGrade(ws, { op: 'grade', block: 'wOld', q: 'q2', skill: 's1', v: 'hesitant', err: 'none' }, 1, 'x = 2').err, 'the open question can still be graded');
  assert.match(C.note({ ws, skills: [], timer: '', block: '', started: '', minIn: 0 }), /Source: still loading/);
  const cur = { pdf: { docs: [{ k: 'A' }] }, qs: [], sk: [], items: [], gradedTurns: [3], turn: 4, plan: 3 };
  assert.deepStrictEqual(C.norm(JSON.parse(JSON.stringify(cur))), cur, 'a current block is left as it is');
  assert.strictEqual(C.norm(null), null);
  assert.match(mod, /function paint\(force\) \{ try \{ paint0\(force\); \} catch/, 'a broken card never stops the courtyard');
});

test('"next question", "okay continue" and "skip" can never be graded as an answer', () => {
  const ws = asked(block(), 1);
  for (const cmd of ['next question', 'okay continue', 'Continue pls', 'skip', 'next', 'ok, next one', 'give me another question', "let's go"])
    assert.match(C.checkGrade(ws, g(), 2, cmd).err, /command/, cmd);
  for (const ans of ['k > 0', 'next I square both sides, so k = 2', 'continue: x = 3 because the base is less than 1', 'skip the domain check? no: x > 2'])
    assert.ok(!C.checkGrade(ws, g(), 2, ans).err, ans);
});

test('a skill never assessed shows as untested, not a made-up retention percentage', () => {
  assert.strictEqual(C.tested({ id: 's', strength: 'shaky' }), false);
  assert.strictEqual(C.tested({ id: 's', lastTested: '2026-12-01' }), true);
  assert.match(mod, /\$\{t \? C\.pctOf\(s\) \+ '%' : 'untested'\}/);
  assert.match(C.note({ ws: block(), skills: [{ id: 's1', name: 'Base between 0 and 1', pct: 45 }], timer: '', block: '', started: '', minIn: 0 }), /s1 · Base between 0 and 1 · no retention data · untested/);
});


test('a question left only in chat is caught, so my answer can be graded and the count can move', () => {
  assert.strictEqual(C.proseQuestion('Good. Solve √(7x − 6) < x?'), 'Good. Solve √(7x − 6) < x?');
  assert.strictEqual(C.proseQuestion('1) Find k so that |x-2| = k has two roots?'), 'Find k so that |x-2| = k has two roots?');
  assert.strictEqual(C.proseQuestion('Does that make sense?'), '', 'small talk is not a question');
  assert.strictEqual(C.proseQuestion('Shall I give you another one?'), '', 'an offer is not a question');
  assert.strictEqual(C.proseQuestion('Solve |x² − 3| ≤ 1.'), '', 'a statement is not a question');
  assert.match(html, /if \(pq\) \{/, 'the page uses the catch');
  assert.match(html, /!done\.some\(t => \/\^asked Q\//, 'an ask of her own always wins');
  assert.match(html, /!ws\.qs\.some\(q => !q\.v && !q\.skipped\)/, 'never replaces an open question');
  assert.match(html, /Nothing written only in chat counts/, 'she is told what counts');
  assert.match(html, /else if \(who === 'iroha' && ws\) \{[\s\S]*?proseQuestion\(out\)/, 'a reply with no actions is caught too');
});

// ---- doubt-review round 1 (9 Dec 2026): defects found by fresh reviewers, each checked against the code ----
test('a result already recorded today (a quiz, a Mix In tick) makes a second one same-day: it never stretches the interval', () => {
  const r = C.schedule({ lastTested: '2026-12-09', last: 'miss', ivl: 1, next: '2026-12-10', pct: 30 }, 'confident', '2026-12-09');
  assert.deepStrictEqual([r.next, r.sameDay], ['2026-12-10', true]);
  assert.ok(r.pct <= 30);
  const t = C.schedule({ lastTested: '2026-12-01T10:00', last: 'ok', ivl: 8, next: '2026-12-09', pct: 70 }, 'hesitant', '2026-12-09');
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(t.next), 'a date with a time is still read as its day');
});

test('more ways of moving on are commands, not answers; "I need more practice" is not a request for the next question', () => {
  const ws = asked(block(), 1);
  for (const cmd of ['skip this question', 'let’s go', "let's continue", 'go ahead', 'next question, please', 'okay so next', 'proceed'])
    assert.match(C.checkGrade(ws, g(), 2, cmd).err, /command/, cmd);
  const w2 = block(); w2.qs.push({ id: 'q1', n: 1, sk: 's1', text: 'x', turn: 1, v: 'confident' });
  assert.doesNotMatch(C.tail(w2, 'I need more practice on this'), /ask Q2 now/);
});

test('LaTeX in Iroha\'s action strings survives: rightleftharpoons, therefore, boxed, begin', () => {
  const B = String.fromCharCode(92);
  const tex = `A ${B}rightleftharpoons B ${B}therefore ${B}boxed{K} ${B}begin{cases} ${B}notin`;
  const p = C.parseActs(`<<act {"op":"note","title":"Eq","text":"${tex}"}>>`);
  assert.strictEqual(p.acts[0].text, tex);
  assert.strictEqual(C.parseActs(`<<act {"op":"note","title":"x","text":"a${B}nnext line"}>>`).acts[0].text, 'a\nnext line', 'a real new line stays one');
});

test('the block note and reminder never throw on partial data, and old verdicts keep their meaning', () => {
  assert.doesNotThrow(() => C.note({ ws: { id: 'w', title: 't', plan: 2, qs: [], items: [], sk: [] }, timer: '', block: '', started: '', minIn: 0 }));
  assert.doesNotThrow(() => C.tail({ id: 'w', plan: 3 }, 'next'));
  assert.doesNotMatch(C.note({ ws: block(), skills: [{ id: 's1', name: 'n', lastV: 'hesitant' }], timer: '', block: '', started: '', minIn: 0 }), /undefined%/);
  const old = C.norm({ id: 7, qs: [{ id: 'q', v: 'ok' }, { id: 'r', v: 'miss' }], items: [{ title: 'L' }] });
  assert.deepStrictEqual([old.id, old.qs[0].v, old.qs[1].v, old.items[0].skills], ['7', 'confident', 'wrong', []]);
});

test('Undo integrity: snapshots have ids, a changed record is not overwritten, the schedule note no longer crashes', () => {
  const adm = html.slice(html.indexOf('<script id="kg-admin-council">'), html.indexOf('</script>', html.indexOf('<script id="kg-admin-council">')));
  assert.match(adm, /today = \(\) => M\.today\(\), syl = \(\) => L\(\)\.syl \|\| \{\};/, 'syl() exists where the schedule note uses it');
  assert.match(adm, /if \(id && last\.id !== id\) return false;/, 'an undo for one change never undoes another');
  assert.match(adm, /if \(top && top\.id === snap\.id\) \{ top\.summary/, 'a full stack of 10 no longer breaks the summary or the rollback');
  assert.match(adm, /!Object\.prototype\.hasOwnProperty\.call\(OPS, k\)/, '"constructor" is not an operation');
  assert.match(mod, /e\.after = u\.map\(/);
  assert.match(mod, /that record has changed since/);
  assert.match(mod, /const mine = probe\.snap \? top && top\.id === probe\.snap/);
  assert.match(mod, /\} catch \(x\) \{ restore\(u\); L\(\)\.revLog = /, 'finish is all or nothing');
  assert.match(mod, /\$\{\(r\.changes \|\| \[\]\)\.length \?/);
});

test('a block is never told to finish while one of its skills has no evidence (the 10 Dec session left a lecture due)', () => {
  const ws = { id: 'wB1', title: 'Maths · L20', d: '2026-12-10', start: Date.now(), sk: ['s1', 's2'], plan: 2, items: [], gradedTurns: [1, 2], qs: [
    { id: 'q1', n: 1, sk: 's1', text: 't1', turn: 1, v: 'confident', ans: 'a' },
    { id: 'q2', n: 2, sk: 's1', text: 't2', turn: 2, v: 'hesitant', ans: 'b' }] };
  const c = { ws, skills: [{ id: 's1', name: 'Log laws', pct: 60, lastV: 'confident' }, { id: 's2', name: 'Quadratic roots', pct: 40 }], started: '10:00', minIn: 12, timer: 'desk timer running', block: 'Maths, 40 min left', lastSaid: '', notes: '' };
  const n = C.note(c);
  assert.match(n, /Quadratic roots/, 'the missing skill is named');
  assert.match(n, /no evidence yet/);
  assert.doesNotMatch(n, /The planned questions are done:/, 'she is not told to finish');
  const t = C.tail(ws, 'ok');
  assert.match(t, /s2/);
  assert.match(t, /one question on each/);
  ws.qs.push({ id: 'q3', n: 3, sk: 's2', text: 't3', turn: 3, v: 'confident', ans: 'c' });
  assert.match(C.tail(ws, 'ok'), /planned questions are done/);
  assert.match(C.note({ ...c, ws: { ...ws, qs: [{ id: 'q1', n: 1, sk: 's1', text: 't', turn: 1, v: 'confident', ans: 'a' }, { id: 'q3', n: 2, sk: 's2', text: 't', turn: 2, v: 'confident', ans: 'b' }] } }), /The planned questions are done:/);
});

test('a skill linked to several Gu skills lists them, and its grade line asks for "ess" (12 Dec 2026)', () => {
  const ws = { id: 'wG', title: 'T', plan: 2, items: [{ title: 'L17' }], sk: ['s1'], pdf: null, qs: [{ id: 'q1', n: 1, sk: 's1', text: 'Solve log', turn: 1, v: '' }], turn: 2 };
  const withGu = C.note({ ws, skills: [{ id: 's1', name: 'BMS 17', gu: 'log = Logarithm inequalities; exp = Exponentials' }], timer: '', block: '', started: '', minIn: 1 });
  assert.match(withGu, /Gu skills: log = Logarithm inequalities; exp = Exponentials/);
  assert.match(withGu, /add "ess" with the one Gu skill the question actually tested/);
  assert.ok(withGu.includes('"v":"confident|hesitant|hinted|guess|wrong","ess":"<Gu skill id>"'));
  const plain = C.note({ ws, skills: [{ id: 's1', name: 'BMS 17' }], timer: '', block: '', started: '', minIn: 1 });
  assert.ok(!/Gu skill|"ess"/.test(plain), 'unchanged when nothing is linked to several');
});

test('two wrong answers in a row: the next question steps down on the same skill (prompt change #2, 12 Dec 2026)', () => {
  const q = (n, v, extra) => Object.assign({ id: 'q' + n, n, sk: 's1', text: 't' + n, turn: n, v, ans: 'a' }, extra);
  const ws = qs => ({ id: 'wE', title: 'T', plan: 6, items: [{ title: 'L17' }], sk: ['s1'], pdf: null, qs, turn: 5 });
  const n = qs => C.note({ ws: ws(qs), skills: [{ id: 's1', name: 'BMS 17' }], timer: '', block: '', started: '', minIn: 1 });
  assert.match(C.RULES, /After two wrong answers in a row, make the next question easier: a smaller step on the same skill and idea/);
  assert.match(n([q(1, 'wrong'), q(2, '')]), /My previous answer was wrong\. If you grade this one wrong too, make your next question easier/);
  assert.match(n([q(1, 'wrong'), q(2, 'wrong')]), /My last two answers were wrong\. Make the next question easier/);
  assert.ok(!/answers? (was|were) wrong/.test(n([q(1, 'wrong'), q(2, 'confident')])), 'not after a right answer');
  assert.ok(!/answers? (was|were) wrong/.test(n([q(1, 'hinted'), q(2, '')])), 'a hint is not a miss');
});
