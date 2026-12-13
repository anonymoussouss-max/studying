'use strict';
// Chess in Our Little Universe: the move generator checked against known perft counts, plus the mates the room must see.
const test = require('node:test'), assert = require('node:assert');
const O = require('../universe/core.js');
function fen(f) { const [rows, turn, cast, ep] = f.split(' '); const board = rows.split('/').map(row => { const out = []; for (const ch of row) { if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) out.push(null); else out.push({ t: ch.toLowerCase(), c: ch === ch.toUpperCase() ? 'w' : 'b' }); } return out; });
  const rights = { w: { k: cast.includes('K'), q: cast.includes('Q') }, b: { k: cast.includes('k'), q: cast.includes('q') } }; return { board, turn, opts: { rights, ep: ep === '-' ? null : ep } }; }
const sq = x => 'abcdefgh'[x[1]] + (8 - x[0]);
function perft(board, color, opts, depth) { const legal = O.chessLegal(board, color, opts); if (depth === 1) return legal.reduce((n, m) => n + (board[m.from[0]][m.from[1]].t === 'p' && (m.to[0] === 0 || m.to[0] === 7) ? 4 : 1), 0);
  let n = 0; for (const m of legal) { const promoting = board[m.from[0]][m.from[1]].t === 'p' && (m.to[0] === 0 || m.to[0] === 7); for (const pr of promoting ? ['q', 'r', 'b', 'n'] : [null]) { const res = O.chessMove(board, sq(m.from), sq(m.to), pr, opts); n += perft(res.board, color === 'w' ? 'b' : 'w', { rights: res.rights, ep: res.epNext }, depth - 1); } } return n; }
test('perft from the start position', () => { const p = fen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -'); assert.deepStrictEqual([1, 2, 3].map(d => perft(p.board, p.turn, p.opts, d)), [20, 400, 8902]); });
test('perft on Kiwipete (castling, en passant, pins)', () => { const p = fen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -'); assert.deepStrictEqual([1, 2, 3].map(d => perft(p.board, p.turn, p.opts, d)), [48, 2039, 97862]); });
test('perft on position 3 (en passant and checks along ranks)', () => { const p = fen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -'); assert.deepStrictEqual([1, 2, 3].map(d => perft(p.board, p.turn, p.opts, d)), [14, 191, 2812]); });
test('perft on position 4 (promotions and castling under fire)', () => { const p = fen('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -'); assert.deepStrictEqual([1, 2, 3].map(d => perft(p.board, p.turn, p.opts, d)), [6, 264, 9467]); });
test('no piece may land on its own side', () => { const p = fen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -');
  for (const c of ['w', 'b']) for (const m of O.chessLegal(p.board, c, p.opts)) { const t = p.board[m.to[0]][m.to[1]]; assert.ok(!t || t.c !== c, sq(m.from) + '-' + sq(m.to)); } });
test('scholar’s mate ends the game', () => { let b = O.chessStart(), o = { rights: { w: { k: true, q: true }, b: { k: true, q: true } }, ep: null };
  for (const m of ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7']) { const r = O.chessMove(b, m.slice(0, 2), m.slice(2), null, o); assert.ok(r, m); b = r.board; o = { rights: r.rights, ep: r.epNext }; }
  assert.strictEqual(O.chessStatus(b, 'b', o), 'checkmate'); });
test('fool’s mate and a smothered mate', () => { let p = fen('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq -'); assert.strictEqual(O.chessStatus(p.board, 'w', p.opts), 'checkmate');
  p = fen('6rk/5Npp/8/8/8/8/8/6K1 b - -'); assert.strictEqual(O.chessStatus(p.board, 'b', p.opts), 'checkmate'); });
test('a mate on the board stays on screen until Finish, then counts for the winner', () => {
  let S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan', cup: 'celadon' }, partner: { role: 'partner', name: 'Moon', cup: 'rose' } }; let now = Date.parse('2026-12-04T22:00:00+05:30'), n = 0;
  const act = (m, type, o) => { const r = O.apply(S, m, Object.assign({ id: 'c' + (++n), type }, o), now); S = r.S; return r; };
  O.presence(S, 'ayan', +1, now); O.presence(S, 'partner', +1, now);
  act('ayan', 'round.start', { game: 'chess' }); if (S.round.ask) { act('ayan', 'ask.vote', { v: 'closer' }); act('partner', 'ask.vote', { v: 'closer' }); }
  const r = S.round; act('ayan', 'play', { do: 'helper', who: 'kaguya' }); act('partner', 'play', { do: 'helper', who: 'iroha' });
  ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7'].forEach((m, i) => act(i % 2 ? r.B : r.A, 'play', { do: 'move', from: m.slice(0, 2), to: m.slice(2) }));
  assert.equal(S.round.step, 'done'); assert.equal(S.round.data.result, 'White wins by checkmate'); assert.equal(S.round.data.plies.at(-1).san, 'Qxf7#');
  assert.throws(() => act(r.B, 'play', { do: 'move', from: 'e8', to: 'e7' }));
  act(r.B, 'play', { do: 'end' }); assert.equal(S.round, null); assert.equal(O.viewFor(S, 'ayan', now).rival.chess.w[r.A], 1);
});
