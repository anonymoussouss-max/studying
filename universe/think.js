/* Our Little Universe: five thinking games for two (12 Dec 2026). Pure rules over plain JSON, shared by the server and the page.
   Bridge the Stars (Hex, with the swap rule), Galaxy Grid (ultimate tic-tac-toe), Eclipse (Reversi), Comet Run (a wall-maze race)
   and Starlock (a code-cracking duel). r.A moves first; each act returns true only when the round is finished. */
(function (g) {
  'use strict';
  const E = m => { const e = new Error(m); e.room = 1; throw e; };
  const T_ = (r, m) => { if (r.turn !== m) E('not your turn'); };
  const other = (r, m) => m === r.A ? r.B : r.A;
  const cell = (i, n) => { const k = Math.round(+i); if (!Number.isInteger(k) || k < 0 || k >= n) E('pick a square on the board'); return k; };
  const finish = (r, winner, text) => { r.data.winner = winner || null; r.data.result = text; r.step = 'done'; r.turn = null; };
  const resign = (r, m, nm) => finish(r, other(r, m), nm(m) + ' resigns. ' + nm(other(r, m)) + ' wins.');

  // ---------- Bridge the Stars (Hex). A joins top and bottom; B joins left and right. Hex can never end in a draw. ----------
  const HEX_N = 7;
  function hexNb(i, n) { const r = Math.floor(i / n), c = i % n, o = [];
    for (const [dr, dc] of [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0]]) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < n && cc >= 0 && cc < n) o.push(rr * n + cc); } return o; }
  function hexWon(cells, n, who) { // who 1: top to bottom; 2: left to right
    const start = [], seen = new Set(); for (let k = 0; k < n; k++) { const i = who === 1 ? k : k * n; if (cells[i] === who) { start.push(i); seen.add(i); } }
    while (start.length) { const i = start.pop(), r = Math.floor(i / n), c = i % n; if (who === 1 ? r === n - 1 : c === n - 1) return true;
      for (const j of hexNb(i, n)) if (cells[j] === who && !seen.has(j)) { seen.add(j); start.push(j); } }
    return false; }
  const hex = {
    start(r) { r.data = { n: HEX_N, cells: Array(HEX_N * HEX_N).fill(0), moves: 0, last: null, swapped: false }; r.step = 'play'; r.turn = r.A; },
    act(r, m, a, nm) { const d = r.data;
      if (a.do === 'resign' && r.step === 'play') { resign(r, m, nm); return; }
      if (a.do === 'end' && r.step === 'done') return true;
      if (r.step !== 'play') E('not now'); T_(r, m);
      // the swap rule: after the first stone, the second player may take it over instead of placing one, so an opening that is too strong is not worth playing
      if (a.do === 'swap') { if (d.moves !== 1 || d.swapped) E('you can only swap right after the first stone'); const t = r.A; r.A = r.B; r.B = t; d.swapped = true; d.moves++; r.turn = r.B; return; }
      if (a.do !== 'place') E('not now'); const i = cell(a.i, d.n * d.n); if (d.cells[i]) E('that star is taken');
      const who = m === r.A ? 1 : 2; d.cells[i] = who; d.moves++; d.last = i;
      if (hexWon(d.cells, d.n, who)) { finish(r, m, nm(m) + (who === 1 ? ' bridged top to bottom' : ' bridged left to right') + ' and wins.'); return; }
      r.turn = other(r, m); }
  };

  // ---------- Galaxy Grid (ultimate tic-tac-toe). Cell i = board*9 + square. Where you play sends your partner to that board. ----------
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const line3 = (a, who) => LINES.some(l => l.every(k => a[k] === who));
  const ultimate = {
    start(r) { r.data = { cells: Array(81).fill(0), small: Array(9).fill(0), next: -1, last: null }; r.step = 'play'; r.turn = r.A; },
    // small[b]: 0 open, 1 or 2 won, 3 full with no winner
    legal(d) { const o = []; for (let i = 0; i < 81; i++) { const b = Math.floor(i / 9); if (!d.cells[i] && !d.small[b] && (d.next < 0 || d.next === b)) o.push(i); } return o; },
    act(r, m, a, nm) { const d = r.data;
      if (a.do === 'resign' && r.step === 'play') { resign(r, m, nm); return; }
      if (a.do === 'end' && r.step === 'done') return true;
      if (r.step !== 'play' || a.do !== 'place') E('not now'); T_(r, m);
      const i = cell(a.i, 81), b = Math.floor(i / 9), s = i % 9; if (!ultimate.legal(d).includes(i)) E(d.next >= 0 && b !== d.next ? 'play in the glowing board' : 'that square is not open');
      const who = m === r.A ? 1 : 2; d.cells[i] = who; d.last = i;
      const sub = d.cells.slice(b * 9, b * 9 + 9); if (line3(sub, who)) d.small[b] = who; else if (sub.every(x => x)) d.small[b] = 3;
      if (line3(d.small, who)) { finish(r, m, nm(m) + ' wins three boards in a row.'); return; }
      if (d.small.every(x => x)) { const ca = d.small.filter(x => x === 1).length, cb = d.small.filter(x => x === 2).length;
        finish(r, ca === cb ? null : ca > cb ? r.A : r.B, ca === cb ? 'Every board is decided: a draw.' : 'Every board is decided. ' + nm(ca > cb ? r.A : r.B) + ' holds more boards and wins.'); return; }
      d.next = d.small[s] ? -1 : s; r.turn = other(r, m); }
  };

  // ---------- Eclipse (Reversi). A plays dark (1) and moves first; a player with no move passes; full stop when neither can move. ----------
  const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  function flips(b, i, who) { if (b[i]) return []; const r0 = Math.floor(i / 8), c0 = i % 8, foe = 3 - who, out = [];
    for (const [dr, dc] of DIRS) { const run = []; let r = r0 + dr, c = c0 + dc; while (r >= 0 && r < 8 && c >= 0 && c < 8 && b[r * 8 + c] === foe) { run.push(r * 8 + c); r += dr; c += dc; }
      if (run.length && r >= 0 && r < 8 && c >= 0 && c < 8 && b[r * 8 + c] === who) out.push(...run); } return out; }
  const rvMoves = (b, who) => { const o = []; for (let i = 0; i < 64; i++) if (flips(b, i, who).length) o.push(i); return o; };
  const reversi = {
    start(r) { const b = Array(64).fill(0); b[27] = 2; b[36] = 2; b[28] = 1; b[35] = 1; r.data = { board: b, last: null, passed: null }; r.step = 'play'; r.turn = r.A; },
    moves: rvMoves, flips,
    act(r, m, a, nm) { const d = r.data;
      if (a.do === 'resign' && r.step === 'play') { resign(r, m, nm); return; }
      if (a.do === 'end' && r.step === 'done') return true;
      if (r.step !== 'play' || a.do !== 'place') E('not now'); T_(r, m);
      const who = m === r.A ? 1 : 2, i = cell(a.i, 64), f = flips(d.board, i, who); if (!f.length) E('that disc would not turn any over');
      d.board[i] = who; f.forEach(k => { d.board[k] = who; }); d.last = i; d.passed = null;
      const foe = 3 - who;
      if (rvMoves(d.board, foe).length) { r.turn = other(r, m); return; }
      if (rvMoves(d.board, who).length) { d.passed = other(r, m); return; } // the other side has no move and passes
      const ca = d.board.filter(x => x === 1).length, cb = d.board.filter(x => x === 2).length;
      finish(r, ca === cb ? null : ca > cb ? r.A : r.B, `Neither side can move. Dark ${ca}, light ${cb}: ` + (ca === cb ? 'a draw.' : nm(ca > cb ? r.A : r.B) + ' wins.')); }
  };

  // ---------- Comet Run: race your comet across a 9×9 field; or spend one of 10 walls to slow the other. A wall may never seal anyone in. ----------
  // walls: 'h' at (r,c) blocks between rows r and r+1 for columns c and c+1; 'v' at (r,c) blocks between columns c and c+1 for rows r and r+1 (r, c in 0..7)
  const N9 = 9;
  function blocked(walls, r, c, r2, c2) {
    if (r2 === r) { const cc = Math.min(c, c2); return walls.some(w => w.o === 'v' && w.c === cc && (w.r === r || w.r === r - 1)); }
    const rr = Math.min(r, r2); return walls.some(w => w.o === 'h' && w.r === rr && (w.c === c || w.c === c - 1)); }
  const inB = (r, c) => r >= 0 && r < N9 && c >= 0 && c < N9;
  function steps(walls, p) { const o = []; for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const r = p[0] + dr, c = p[1] + dc; if (inB(r, c) && !blocked(walls, p[0], p[1], r, c)) o.push([r, c]); } return o; }
  function pathTo(walls, from, goalRow) { const seen = new Set([from[0] * N9 + from[1]]), q = [from];
    while (q.length) { const p = q.shift(); if (p[0] === goalRow) return true; for (const s of steps(walls, p)) { const k = s[0] * N9 + s[1]; if (!seen.has(k)) { seen.add(k); q.push(s); } } } return false; }
  // pawn moves: a step; or a jump straight over the other comet; or, if a wall or the edge is behind it, a step diagonally beside it
  function pawnMoves(d, who) { const me = d.pos[who], op = d.pos[3 - who], o = [];
    for (const s of steps(d.walls, me)) {
      if (s[0] !== op[0] || s[1] !== op[1]) { o.push(s); continue; }
      const dr = op[0] - me[0], dc = op[1] - me[1], j = [op[0] + dr, op[1] + dc];
      if (inB(j[0], j[1]) && !blocked(d.walls, op[0], op[1], j[0], j[1])) o.push(j);
      else for (const t of steps(d.walls, op)) if (!(t[0] === me[0] && t[1] === me[1])) o.push(t); }
    return o; }
  function wallOk(d, w) { if (!(w.r >= 0 && w.r < 8 && w.c >= 0 && w.c < 8)) return false;
    for (const x of d.walls) { if (x.r === w.r && x.c === w.c) return false; // the same spot, or crossing at the middle
      if (x.o === w.o && (w.o === 'h' ? x.r === w.r && Math.abs(x.c - w.c) === 1 : x.c === w.c && Math.abs(x.r - w.r) === 1)) return false; } // overlapping half
    const walls = d.walls.concat([w]); return pathTo(walls, d.pos[1], 0) && pathTo(walls, d.pos[2], 8); }
  const comet = {
    start(r) { r.data = { pos: { 1: [8, 4], 2: [0, 4] }, walls: [], left: { 1: 10, 2: 10 }, last: null }; r.step = 'play'; r.turn = r.A; },
    pawnMoves, wallOk,
    act(r, m, a, nm) { const d = r.data;
      if (a.do === 'resign' && r.step === 'play') { resign(r, m, nm); return; }
      if (a.do === 'end' && r.step === 'done') return true;
      if (r.step !== 'play') E('not now'); T_(r, m); const who = m === r.A ? 1 : 2;
      if (a.do === 'move') { const i = cell(a.i, 81), t = [Math.floor(i / 9), i % 9]; if (!pawnMoves(d, who).some(s => s[0] === t[0] && s[1] === t[1])) E('your comet cannot reach that square');
        d.pos[who] = t; d.last = { k: 'move', who };
        if (t[0] === (who === 1 ? 0 : 8)) { finish(r, m, nm(m) + ' reaches the far side and wins.'); return; } r.turn = other(r, m); return; }
      if (a.do === 'wall') { if (d.left[who] < 1) E('you have no walls left'); const i = cell(a.i, 81), w = { o: a.w === 'v' ? 'v' : 'h', r: Math.floor(i / 9), c: i % 9, by: who };
        if (!wallOk(d, w)) E('a wall cannot go there: it overlaps another, leaves the field, or seals someone in'); d.walls.push(w); d.left[who]--; d.last = { k: 'wall', who }; r.turn = other(r, m); return; }
      E('not now'); }
  };

  // ---------- Starlock: each sets a secret code of four different digits; take turns guessing. Exact = right digit, right place; near = right digit, wrong place. ----------
  const codeOk = s => /^\d{4}$/.test(s) && new Set(s).size === 4;
  const score = (secret, guess) => { let exact = 0, near = 0; for (let k = 0; k < 4; k++) { if (guess[k] === secret[k]) exact++; else if (secret.includes(guess[k])) near++; } return { exact, near }; };
  const starlock = {
    start(r) { r.data = { guesses: [], ready: {}, solved: {} }; r.secret = {}; r.step = 'set'; r.turn = r.A; },
    score, codeOk,
    act(r, m, a, nm) { const d = r.data;
      if (a.do === 'resign' && (r.step === 'play' || r.step === 'set')) { resign(r, m, nm); return; }
      if (a.do === 'end' && r.step === 'done') return true;
      if (a.do === 'setcode' && r.step === 'set') { const s = String(a.text || '').trim(); if (!codeOk(s)) E('use four different digits, like 4071'); if (d.ready[m]) E('your code is already locked');
        r.secret[m] = s; if (r.priv && r.priv[m]) r.priv[m].code = s; d.ready[m] = true; if (d.ready[r.A] && d.ready[r.B]) { r.step = 'play'; r.turn = r.A; } return; }
      if (a.do !== 'guess' || r.step !== 'play') E('not now'); T_(r, m);
      const s = String(a.text || '').trim(); if (!codeOk(s)) E('guess four different digits'); const res = score(r.secret[other(r, m)], s);
      d.guesses.push({ by: m, g: s, exact: res.exact, near: res.near }); if (res.exact === 4) d.solved[m] = d.guesses.filter(x => x.by === m).length;
      // A guesses first, so when A cracks it B still gets the same number of guesses: a fair finish
      if (m === r.A) { if (d.solved[r.A]) { r.turn = r.B; d.lastChance = true; return; } r.turn = r.B; return; }
      if (d.solved[r.B] || d.lastChance) { const a1 = !!d.solved[r.A], b1 = !!d.solved[r.B]; d.reveal = { [r.A]: r.secret[r.A], [r.B]: r.secret[r.B] };
        finish(r, a1 && b1 ? null : a1 ? r.A : r.B, a1 && b1 ? 'Both of you cracked it in the same number of guesses: a draw.' : nm(a1 ? r.A : r.B) + ' cracks the code first and wins.'); return; }
      r.turn = r.A; }
  };

  const RULES = { hex, ultimate, reversi, comet, starlock };
  const API = { RULES, hexNb, hexWon };
  if (typeof module === 'object' && module.exports) module.exports = API; else g.OLU_THINK = API;
})(typeof self !== 'undefined' ? self : this);
