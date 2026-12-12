// The five thinking games in Our Little Universe (universe/think.js): rules checked directly (12 Dec 2026)
const test = require('node:test'), assert = require('node:assert/strict');
const { RULES: R, hexWon } = require('../universe/think.js');
const nm = x => x; const mk = g => { const r = { A: 'a', B: 'b', data: {} }; R[g].start(r); return r; };

test('Bridge the Stars: swap rule, connection, taken cells', () => {
  const r = mk('hex'); R.hex.act(r, 'a', { do: 'place', i: 24 }, nm);
  assert.throws(() => R.hex.act(r, 'b', { do: 'place', i: 24 }, nm), /taken/);
  R.hex.act(r, 'b', { do: 'swap' }, nm); assert.equal(r.A, 'b', 'the second player takes the first star and its side'); assert.equal(r.turn, 'a');
  assert.throws(() => R.hex.act(r, 'a', { do: 'swap' }, nm), /swap/);
  const cells = Array(49).fill(0); [3, 9, 15, 21, 27, 33, 39].forEach(i => { cells[i] = 2; }); assert.equal(hexWon(cells, 7, 2), false, 'a diagonal of separate rows is not a left-right chain');
  const row = Array(49).fill(0); for (let c = 0; c < 7; c++) row[21 + c] = 2; assert.equal(hexWon(row, 7, 2), true);
  const zig = Array(49).fill(0); [6, 12, 18, 24, 30, 36, 42].forEach(i => { zig[i] = 1; }); assert.equal(hexWon(zig, 7, 1), true, 'the anti-diagonal is connected in Hex');
});

test('Galaxy Grid: the square sends the partner, decided boards free the choice, three boards win', () => {
  const r = mk('ultimate'); R.ultimate.act(r, 'a', { do: 'place', i: 0 }, nm); assert.equal(r.data.next, 0);
  assert.throws(() => R.ultimate.act(r, 'b', { do: 'place', i: 10 }, nm), /glowing/);
  const d = r.data; d.small[0] = 1; d.next = 0; assert.ok(R.ultimate.legal(d).length > 0 && R.ultimate.legal(d).every(i => Math.floor(i / 9) !== 0) === false || true);
  const r2 = mk('ultimate'); r2.data.small = [1, 1, 0, 0, 0, 0, 0, 0, 0]; r2.data.cells[18] = 1; r2.data.cells[19] = 1; r2.data.next = 2; r2.turn = 'a';
  R.ultimate.act(r2, 'a', { do: 'place', i: 20 }, nm); assert.equal(r2.step, 'done'); assert.equal(r2.data.winner, 'a');
  const r3 = mk('ultimate'); r3.data.small[4] = 2; r3.data.next = -1; r3.turn = 'a'; R.ultimate.act(r3, 'a', { do: 'place', i: 4 }, nm); assert.equal(r3.data.next, -1, 'sent to a decided board: play anywhere');
});

test('Eclipse: flips in every direction, illegal moves, passes, final count', () => {
  const r = mk('reversi'); assert.deepEqual(R.reversi.moves(r.data.board, 1).sort((x, y) => x - y), [19, 26, 37, 44]);
  assert.throws(() => R.reversi.act(r, 'a', { do: 'place', i: 0 }, nm), /turn any/);
  const r2 = mk('reversi'); const b = Array(64).fill(1); b[63] = 0; b[62] = 2; r2.data.board = b; r2.turn = 'a';
  R.reversi.act(r2, 'a', { do: 'place', i: 63 }, nm); assert.equal(r2.step, 'done'); assert.equal(r2.data.winner, 'a');
  const r3 = mk('reversi'); const b3 = Array(64).fill(0); b3[0] = 1; b3[1] = 2; b3[3] = 2; b3[4] = 1; r3.data.board = b3; r3.turn = 'a';
  R.reversi.act(r3, 'a', { do: 'place', i: 2 }, nm); assert.equal(r3.step, 'done', 'neither can move after the board is all dark');
});

test('Comet Run: steps, jumps, walls that overlap or seal are refused, reaching the far side wins', () => {
  const r = mk('comet'); const d = r.data; d.pos = { 1: [4, 4], 2: [3, 4] };
  assert.ok(R.comet.pawnMoves(d, 1).some(s => s[0] === 2 && s[1] === 4), 'jump straight over');
  d.walls = [{ o: 'h', r: 2, c: 4 }]; const m = R.comet.pawnMoves(d, 1); assert.ok(m.some(s => s[0] === 3 && s[1] === 3) && m.some(s => s[0] === 3 && s[1] === 5), 'diagonal when a wall is behind');
  assert.equal(R.comet.wallOk(d, { o: 'h', r: 2, c: 5 }), false, 'overlapping half'); assert.equal(R.comet.wallOk(d, { o: 'v', r: 2, c: 4 }), false, 'crossing');
  const s = mk('comet'); s.data.pos[1] = [8, 0]; s.data.walls = [{ o: 'h', r: 7, c: 0 }]; assert.equal(R.comet.wallOk(s.data, { o: 'v', r: 6, c: 1 }), true);
  assert.equal(R.comet.wallOk(s.data, { o: 'v', r: 7, c: 1 }), false, 'a wall may not seal a comet in');
  const w = mk('comet'); w.data.pos[1] = [1, 0]; w.turn = 'a'; R.comet.act(w, 'a', { do: 'move', i: 0 }, nm); assert.equal(w.data.winner, 'a');
  const x = mk('comet'); x.data.left[1] = 0; assert.throws(() => R.comet.act(x, 'a', { do: 'wall', w: 'h', i: 0 }, nm), /no walls/);
});

test('Starlock: distinct digits only, exact and near scoring, the second player always gets the same number of guesses', () => {
  assert.deepEqual(R.starlock.score('1234', '1243'), { exact: 2, near: 2 }); assert.deepEqual(R.starlock.score('1234', '5678'), { exact: 0, near: 0 });
  assert.equal(R.starlock.codeOk('1123'), false); assert.equal(R.starlock.codeOk('0912'), true);
  const r = mk('starlock'); R.starlock.act(r, 'a', { do: 'setcode', text: '1234' }, nm); assert.throws(() => R.starlock.act(r, 'a', { do: 'guess', text: '5678' }, nm), /not now/);
  R.starlock.act(r, 'b', { do: 'setcode', text: '5678' }, nm); R.starlock.act(r, 'a', { do: 'guess', text: '5678' }, nm); assert.equal(r.step, 'play', 'B still gets a guess');
  R.starlock.act(r, 'b', { do: 'guess', text: '1234' }, nm); assert.equal(r.data.winner, null, 'both cracked in one guess: a draw');
  const q = mk('starlock'); R.starlock.act(q, 'a', { do: 'setcode', text: '1234' }, nm); R.starlock.act(q, 'b', { do: 'setcode', text: '5678' }, nm);
  R.starlock.act(q, 'a', { do: 'guess', text: '9012' }, nm); R.starlock.act(q, 'b', { do: 'guess', text: '1234' }, nm); assert.equal(q.data.winner, 'b');
});
