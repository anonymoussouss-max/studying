// Regression tests for the adversarial review of the desks and Gu powers (doubt cycle 1)
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const DK = require('../universe/desk.js'), O = require('../universe/core.js'), GE = require('../universe/gu-effects.js');
const C = require('../claire/core.js'), G = require('../claire/gu-catalogue.js');
const claire = fs.readFileSync(path.join(__dirname, '..', 'claire.html'), 'utf8');
const t = 1e12;
function room() { const S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; O.presence(S, 'ayan', +1, 1); O.presence(S, 'partner', +1, 1); return S; }
const go = (S, m, act, n) => O.apply(S, m, act, n).S;

test('desk: hiding is held by the room, so another device or a late heartbeat cannot undo it', () => {
  const D = DK.blank();
  DK.apply(D, 'ayan', { op: 'hide', on: true }, t);
  DK.apply(D, 'ayan', { op: 'beat', studying: true, hide: false }, t + 1000);
  assert.deepEqual(DK.view(D, 'partner', t + 2000).other, { here: false, studying: false });
  assert.equal(DK.view(D, 'ayan', t + 2000).hide, true, 'each desk reads its own setting back');
  DK.apply(D, 'ayan', { op: 'hide', on: false }, t + 3000); DK.apply(D, 'ayan', { op: 'beat', studying: true }, t + 4000);
  assert.deepEqual(DK.view(D, 'partner', t + 5000).other, { here: true, studying: true });
});

test('desk: views are an allowlist — no times of change, due dates, minutes or finishing times', () => {
  const D = DK.blank();
  DK.apply(D, 'partner', { op: 'plan', perm: 'edit', d: '2026-12-07', blocks: [{ id: 'a', t: 'Read ch. 3', from: 600, to: 625, due: '2026-12-08' }, { rest: true, from: 625, to: 630 }], later: [{ id: 'b', t: 'Essay', min: 75 }] }, t);
  const va = DK.view(D, 'ayan', t + 10);
  assert.deepEqual(va.plan, { perm: 'edit', lock: false, d: '2026-12-07', ai: false, blocks: [{ id: 'a', t: 'Read ch. 3', from: 600, to: 625 }, { rest: true, from: 625, to: 630 }], later: [{ id: 'b', t: 'Essay' }] });
  assert.ok(!JSON.stringify(D).includes('2026-12-08') && !JSON.stringify(D).includes('75'), 'not even stored');
  DK.apply(D, 'ayan', { op: 'invite', mode: 'finish', minutes: 60 }, t + 20); DK.apply(D, 'partner', { op: 'join', sid: D.together && D.together.sid }, t + 30); DK.apply(D, 'ayan', { op: 'done', sid: D.together && D.together.sid }, t + 40);
  const T = DK.view(D, 'partner', t + 50).together;
  assert.deepEqual(T.done, { ayan: true }); assert.equal(T.at, undefined); assert.equal(T.ended, false);
  DK.apply(D, 'ayan', { op: 'suggest', text: 'hi' }, t + 60);
  assert.deepEqual(Object.keys(DK.view(D, 'partner', t + 70).notes[0]).sort(), ['d', 'n', 'order', 'text']);
});

test('desk: the sharing setting changes only when she changes it; "none" keeps only her unread suggestions', () => {
  const D = DK.blank();
  DK.apply(D, 'partner', { op: 'plan', perm: 'edit', blocks: [{ id: 'a', t: 'A', from: 600, to: 625 }, { id: 'b', t: 'B', from: 630, to: 655 }] }, t);
  DK.apply(D, 'partner', { op: 'plan', blocks: [{ id: 'a', t: 'A', from: 600, to: 625 }] }, t + 1);
  assert.equal(D.plan.perm, 'edit', 'a plain re-share from another device keeps her setting');
  DK.apply(D, 'partner', { op: 'plan', blocks: [{ id: 'a', t: 'A', from: 600, to: 625 }, { id: 'b', t: 'B', from: 630, to: 655 }] }, t + 2);
  DK.apply(D, 'ayan', { op: 'suggest', text: '', order: ['b', 'b', 'a'] }, t + 3);
  assert.deepEqual(D.notes[0].order, ['b', 'a'], 'an order names each task once');
  DK.apply(D, 'partner', { op: 'seen', n: 1, ok: true }, t + 4);
  DK.apply(D, 'partner', { op: 'plan', perm: 'none' }, t + 5);
  assert.deepEqual(D.plan, { perm: 'none', permAt: t + 5 }); assert.deepEqual(D.notes, [], 'answered orders (her task ids) go too');
  const E = DK.blank(); DK.apply(E, 'partner', { op: 'plan', blocks: [{ id: 'a', t: 'A', from: 600, to: 625 }] }, t);
  assert.deepEqual(E.plan, { perm: 'none' }, 'without her setting, nothing is stored');
  assert.deepEqual(DK.view(D, 'ayan', t + 6).notes, [], 'Ayan sees nothing while she does not share');
});

test('desk: a note with an empty order is still a note; a running session can\'t be replaced; hidden text is cleaned', () => {
  const D = DK.blank();
  DK.apply(D, 'partner', { op: 'plan', perm: 'suggest', blocks: [{ id: 'a', t: 'A', from: 600, to: 625 }] }, t);
  DK.apply(D, 'ayan', { op: 'suggest', text: 'tea first‮', order: [] }, t + 1);
  assert.equal(D.notes[0].text, 'tea first'); assert.equal(D.notes[0].order, null);
  DK.apply(D, 'ayan', { op: 'invite', mode: 'sync', minutes: 60 }, t + 2); DK.apply(D, 'partner', { op: 'join', sid: D.together && D.together.sid }, t + 3);
  assert.throws(() => DK.apply(D, 'ayan', { op: 'invite', mode: 'quiet' }, t + 4), /studying together now/);
  const html = DK.ui({ me: 'ayan', other: {}, together: { mode: 'sync', by: 'ayan', joined: ['ayan', 'partner'], minutes: '<img src=x onerror=alert(1)>', work: 25, rest: 5, start: t, done: {} } }, { name: 'C', btn: 'b', pri: 'p', small: 's' }, t);
  assert.ok(!html.includes('<img'), 'numbers are numbers');
});

test('the worker refuses large desk bodies, keeps its own rate count, and rolls back a failed save', () => {
  const w = fs.readFileSync(path.join(__dirname, '..', 'worker', 'pavilion-worker.mjs'), 'utf8');
  assert.match(w, /size > 65536/); assert.ok(!/await req\.text\(\)/.test(w.slice(w.indexOf("'/api/desk'"), w.indexOf("'/api/desk'") + 2000)), 'never buffers the whole body first'); assert.match(w, /mid \+ ':desk'/); assert.match(w, /d\.desk = JSON\.parse\(before\)/);
});

test('Gu: one activation per turn across both people, and a new deal of the same match keeps what was used', () => {
  let S = room();
  S = go(S, 'partner', { id: 'p1', type: 'gu.claire.publish', n: 15, equip: [{ id: 'c012', stage: 1 }, { id: 'c032', stage: 1 }] }, 2);
  S = go(S, 'ayan', { id: 'r1', type: 'round.start', game: 'question' }, 10);
  S = go(S, 'ayan', { id: 't1', type: 'round.timer', mins: 2 }, 11);
  S = go(S, 'partner', { id: 'u1', type: 'gu.claire.use', gid: 'c012' }, 12);
  assert.ok(GE.turnUsed(S.round));
  S = go(S, 'ayan', { id: 'rd', type: 'round.redeal' }, 13);
  assert.deepEqual(S.round.cgu.used, ['c012'], 'a redeal does not refresh the match');
  S = go(S, 'ayan', { id: 't2', type: 'round.timer', mins: 2 }, 14);
  assert.throws(() => O.apply(S, 'partner', { id: 'u2', type: 'gu.claire.use', gid: 'c012' }, 15), /Already used|One power per turn/);
});

test('Gu: only a true dice reroll is offered on the rose dice; the refined bonus is kept for where it adds something', () => {
  assert.deepEqual(G.GU.filter(g => g.adapters.includes('dice')).map(g => g.id), ['c001']);
  let S = room();
  S = go(S, 'partner', { id: 'p1', type: 'gu.claire.publish', n: 1, equip: [{ id: 'c001', stage: 3 }] }, 2);
  S = go(S, 'ayan', { id: 'd1', type: 'dice' }, 10);
  S = go(S, 'partner', { id: 'u1', type: 'gu.claire.use', gid: 'c001' }, 12);
  assert.equal(S.round.cguLog[0].bonus, false); assert.ok(!S.round.cgu.bonus);
});

test('Claire: un-ticking undoes an awakening only when nothing depends on it', () => {
  const st = { gu: {}, todos: [], shelf: [] };
  ['c002', 'c003', 'c004', 'c005'].forEach(id => { st.gu[id] = { feed: 0, stage: 1 }; });
  const task = { id: 'k', egg: 'c006', done: true }; C.finishTask(st, task);
  st.shelf = ['c002', 'c003'];
  assert.equal(C.unfinishTask(st, task), false, 'its arrival opened the second compartment, which now holds a Gu');
  st.shelf = ['c006'];
  assert.equal(C.unfinishTask(st, task), false, 'it is on her shelf');
  st.shelf = [];
  assert.equal(C.unfinishTask(st, { id: 'other', egg: 'c006' }), false, 'another task did not awaken it');
  assert.equal(C.unfinishTask(st, task), true);
  assert.match(claire, /if \(t\.done && t\.claimed === undefined\) t\.claimed = true;/, 'older finished tasks count as claimed');
});

test('Claire: automatic re-plans share one history entry, stepping back holds, and unlisted tasks keep due order', () => {
  const st = { todos: [], today: null, planHist: [] };
  C.keep(st, { blocks: [1] }, 'you planned'); C.keep(st, { blocks: [2] }, 'auto', true); C.keep(st, { blocks: [3] }, 'auto', true);
  assert.equal(st.planHist.length, 2, 'every change, automatic ones too, can be stepped back');
  const before = Date.now(); C.revert(st); assert.deepEqual(st.today.blocks, [2]); assert.ok(st.today.at >= before);
  C.revert(st); assert.deepEqual(st.today.blocks, [1]);
  const s2 = { routine: { start: 600, end: 1320 }, todos: [{ id: 'x', t: 'X', size: 1 }, { id: 'y', t: 'Y', size: 1, due: '2026-12-08' }, { id: 'z', t: 'Z', size: 1 }] };
  const p = C.planDay(s2, 600, { order: ['z'], today: '2026-12-07' });
  assert.deepEqual(p.blocks.filter(b => !b.rest).map(b => b.id), ['z', 'y', 'x']);
});

test('Claire: companion proposals are checked field by field and say exactly what will change', () => {
  assert.match(claire, /Number\.isInteger\(size\) && size >= 1 && size <= 5/);
  assert.match(claire, /Object\.prototype\.hasOwnProperty\.call\(KIND, a\.kind\)/);
  assert.match(claire, /text = String\(text\)\.slice\(0, 4000\)/);
  assert.match(claire, /'Change the size of "'/);
  assert.match(claire, /GE\.bracket\(owned\(\)\.length\)/);
});

// ---- doubt cycle 2 (Codex) ----
test('opening Claire\'s desk re-shares her plan without changing her setting', () => {
  assert.match(claire, /beat\(\)\.then\(\(\) => sharePlan\(\)\)/, 'the heartbeat reply is never passed as a setting');
  const D = DK.blank();
  DK.apply(D, 'partner', { op: 'plan', perm: 'edit', blocks: [{ id: 'a', t: 'A', from: 600, to: 625 }] }, t);
  DK.apply(D, 'partner', { op: 'plan', perm: { me: 'partner' }, blocks: [] }, t + 1);
  assert.equal(D.plan.perm, 'none', 'a malformed setting still fails closed on the server');
});

test('Gu: the mode and the loadout are fixed when a game is dealt; a change applies from the next game', () => {
  let S = room();
  S = go(S, 'partner', { id: 'p1', type: 'gu.claire.publish', n: 1, equip: [{ id: 'c012', stage: 1 }] }, 2);
  S = go(S, 'ayan', { id: 'r1', type: 'round.start', game: 'question' }, 10);
  S = go(S, 'partner', { id: 'p2', type: 'gu.claire.publish', n: 30, equip: [{ id: 'c032' }, { id: 'c012' }] }, 11);
  assert.deepEqual(GE.claireList(S, S.round, 'partner', 12).map(x => x.id), ['c012'], 'publishing mid-game changes nothing in it');
  S = go(S, 'ayan', { id: 'm1', type: 'gu.mode', mode: 'classic' }, 13);
  assert.equal(GE.roundMode(S, S.round), 'cultivation', 'the game in progress keeps its mode');
  const v = O.viewFor(S, 'ayan', 14); assert.equal(v.guMode.now, 'cultivation'); assert.equal(v.guMode.next, 'classic');
  S = go(S, 'ayan', { id: 'x1', type: 'round.abandon' }, 15);
  S = go(S, 'ayan', { id: 'r2', type: 'round.start', game: 'question' }, 16);
  assert.equal(GE.roundMode(S, S.round), 'classic');
  assert.throws(() => O.apply(S, 'partner', { id: 'u1', type: 'gu.claire.use', gid: 'c012' }, 17), /Classic/);
});

test('one power per turn: after a power, the next needs a move by the other person, whoever uses it', () => {
  const r = { A: 'ayan', B: 'partner', moves: {} };
  GE.markTurn(r, 'partner'); assert.ok(GE.turnUsed(r));
  r.moves.partner = 5; assert.ok(GE.turnUsed(r), 'her own strokes or guesses do not pass the turn');
  r.moves.ayan = 1; assert.ok(!GE.turnUsed(r), 'Ayan moved');
  GE.markTurn(r, 'ayan'); r.moves.ayan = 2; assert.ok(GE.turnUsed(r));
});

test('desk: "finish together" begins once both have joined; an invitation shows only what it invites to', () => {
  const D = DK.blank();
  DK.apply(D, 'partner', { op: 'invite', mode: 'finish', minutes: 90 }, t);
  assert.throws(() => DK.apply(D, 'partner', { op: 'done', sid: D.together && D.together.sid }, t + 1), /Nothing to finish/);
  assert.deepEqual(DK.view(D, 'ayan', t + 2).together.done, {});
});
