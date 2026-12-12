/* Our Little Universe: light board-style games for two (12 Dec 2026). Pure rules over plain JSON, shared by the server and the page.
   Drop Four, Box Claim (dots and boxes), Letter Gallows, Twin Memory and Hidden Fleet. Hidden things (the memory deck, the gallows word,
   each fleet) live in r.secret or the owner's r.priv, never in what the other person is sent. r.A moves first. */
(function (g) {
  'use strict';
  const E = m => { const e = new Error(m); e.room = 1; throw e; };
  const T_ = (r, m) => { if (r.turn !== m) E('not your turn'); };
  const other = (r, m) => m === r.A ? r.B : r.A;
  const cell = (i, n) => { const k = Math.round(+i); if (!Number.isInteger(k) || k < 0 || k >= n) E('pick a square on the board'); return k; };
  const finish = (r, w, text) => { r.data.winner = w || null; r.data.result = text; r.step = 'done'; r.turn = null; };
  const common = (r, m, a, nm) => { if (a.do === 'resign' && r.step !== 'done') { finish(r, other(r, m), nm(m) + ' resigns. ' + nm(other(r, m)) + ' wins.'); return 1; } if (a.do === 'end' && r.step === 'done') return 2; return 0; };
  const shuffle = (rnd, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- Drop Four: 7 columns × 6 rows; four in a row in any direction ----------
  const four = (b, i, who) => { const r0 = Math.floor(i / 7), c0 = i % 7;
    return [[0, 1], [1, 0], [1, 1], [1, -1]].some(([dr, dc]) => { let n = 1; for (const s of [1, -1]) { let r = r0 + dr * s, c = c0 + dc * s; while (r >= 0 && r < 6 && c >= 0 && c < 7 && b[r * 7 + c] === who) { n++; r += dr * s; c += dc * s; } } return n >= 4; }); };
  const drop4 = {
    start(r) { r.data = { b: Array(42).fill(0), last: null }; r.step = 'play'; r.turn = r.A; },
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; if (r.step !== 'play' || a.do !== 'drop') E('not now'); T_(r, m); const d = r.data, c = cell(a.i, 7);
      let i = -1; for (let row = 5; row >= 0; row--) if (!d.b[row * 7 + c]) { i = row * 7 + c; break; } if (i < 0) E('that column is full');
      const who = m === r.A ? 1 : 2; d.b[i] = who; d.last = i;
      if (four(d.b, i, who)) return void finish(r, m, nm(m) + ' connects four and wins.'); if (d.b.every(Boolean)) return void finish(r, null, 'The board is full: a draw.'); r.turn = other(r, m); }
  };

  // ---------- Box Claim: 5×5 dots. Edges 0–19 across (row*4+col), 20–39 down (20+row*5+col). Closing a box scores it and moves again. ----------
  const boxEdges = (br, bc) => [br * 4 + bc, (br + 1) * 4 + bc, 20 + br * 5 + bc, 20 + br * 5 + bc + 1];
  const boxes = {
    start(r) { r.data = { e: Array(40).fill(0), box: Array(16).fill(0), score: { 1: 0, 2: 0 }, last: null }; r.step = 'play'; r.turn = r.A; }, boxEdges,
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; if (r.step !== 'play' || a.do !== 'line') E('not now'); T_(r, m); const d = r.data, i = cell(a.i, 40); if (d.e[i]) E('that line is drawn');
      const who = m === r.A ? 1 : 2; d.e[i] = who; d.last = i; let got = 0;
      for (let b = 0; b < 16; b++) if (!d.box[b] && boxEdges(Math.floor(b / 4), b % 4).every(x => d.e[x])) { d.box[b] = who; d.score[who]++; got++; }
      if (d.box.every(Boolean)) { const s1 = d.score[1], s2 = d.score[2]; return void finish(r, s1 === s2 ? null : s1 > s2 ? r.A : r.B, `All boxes claimed, ${s1} to ${s2}: ` + (s1 === s2 ? 'a draw.' : nm(s1 > s2 ? r.A : r.B) + ' wins.')); }
      if (!got) r.turn = other(r, m); }
  };

  // ---------- Letter Gallows: one sets a secret word, the other guesses letters; seven misses allowed ----------
  const gallows = {
    start(r) { r.secret = {}; r.data = { len: 0, shown: [], tried: [], miss: 0, max: 7, setter: r.A }; r.step = 'set'; r.turn = r.A; },
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; const d = r.data;
      if (a.do === 'setword' && r.step === 'set') { T_(r, m); const w = String(a.text || '').trim().toLowerCase(); if (!/^[a-z]{3,14}$/.test(w)) E('one word, 3 to 14 letters, a to z');
        r.secret.word = w; if (r.priv && r.priv[m]) r.priv[m].word = w; d.len = w.length; d.shown = Array(w.length).fill(''); r.step = 'play'; r.turn = other(r, m); return; }
      if (a.do !== 'letter' || r.step !== 'play') E('not now'); T_(r, m); const L = String(a.c || '').toLowerCase(); if (!/^[a-z]$/.test(L)) E('one letter'); if (d.tried.includes(L)) E('already tried');
      d.tried.push(L); const w = r.secret.word; let hit = false; for (let j = 0; j < w.length; j++) if (w[j] === L) { d.shown[j] = L; hit = true; } if (!hit) d.miss++;
      if (d.shown.every(Boolean)) return void finish(r, m, nm(m) + ' solves “' + w + '” with ' + (d.max - d.miss) + ' miss' + (d.max - d.miss === 1 ? '' : 'es') + ' to spare.');
      if (d.miss >= d.max) { d.shown = w.split(''); return void finish(r, d.setter, 'Out of misses. The word was “' + w + '”. ' + nm(d.setter) + ' wins.'); } }
  };

  // ---------- Twin Memory: sixteen face-down cards, eight pairs; a match scores and goes again ----------
  const FACES = ['🌙', '⭐', '🌸', '🍵', '🦊', '🎐', '🍓', '🪐', '🐚', '🌊', '🍀', '🎈'];
  const memory = {
    start(r, rnd) { const f = shuffle(rnd, FACES).slice(0, 8); r.secret = { deck: shuffle(rnd, f.concat(f)) }; r.data = { face: Array(16).fill(''), up: [], score: { 1: 0, 2: 0 }, by: Array(16).fill(0) }; r.step = 'play'; r.turn = r.A; },
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; if (r.step !== 'play' || a.do !== 'flip') E('not now'); T_(r, m); const d = r.data, i = cell(a.i, 16), who = m === r.A ? 1 : 2;
      if (d.up.length === 2) { d.up.forEach(j => { if (!d.by[j]) d.face[j] = ''; }); d.up = []; } // the last pair that did not match turns back over
      if (d.face[i]) E('that card is already face up'); d.face[i] = r.secret.deck[i]; d.up.push(i); if (d.up.length < 2) return;
      const [x, y] = d.up; if (d.face[x] === d.face[y]) { d.by[x] = d.by[y] = who; d.score[who]++; d.up = [];
        if (d.by.every(Boolean)) { const s1 = d.score[1], s2 = d.score[2]; finish(r, s1 === s2 ? null : s1 > s2 ? r.A : r.B, `All pairs found, ${s1} to ${s2}: ` + (s1 === s2 ? 'a draw.' : nm(s1 > s2 ? r.A : r.B) + ' wins.')); } return; }
      r.turn = other(r, m); }
  };

  // ---------- Hidden Fleet: a 6×6 sea each, three ships (3, 2, 2) placed at random; take turns firing; sink them all to win ----------
  function placeFleet(rnd) { const taken = new Set(), ships = [];
    for (const len of [3, 2, 2]) for (let t = 0; t < 200; t++) { const h = rnd() < 0.5, r0 = Math.floor(rnd() * (h ? 6 : 7 - len)), c0 = Math.floor(rnd() * (h ? 7 - len : 6)), cells = [];
      for (let k = 0; k < len; k++) cells.push((r0 + (h ? 0 : k)) * 6 + c0 + (h ? k : 0)); if (cells.every(x => !taken.has(x))) { cells.forEach(x => taken.add(x)); ships.push(cells); break; } }
    return ships; }
  const fleet = {
    start(r, rnd) { r.secret = { fleet: { [r.A]: placeFleet(rnd), [r.B]: placeFleet(rnd) } }; [r.A, r.B].forEach(m => { if (r.priv && r.priv[m]) r.priv[m].fleet = r.secret.fleet[m]; });
      r.data = { shots: { [r.A]: {}, [r.B]: {} }, sunk: { [r.A]: 0, [r.B]: 0 } }; r.step = 'play'; r.turn = r.A; }, placeFleet,
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; if (r.step !== 'play' || a.do !== 'fire') E('not now'); T_(r, m); const d = r.data, i = cell(a.i, 36), mine = d.shots[m];
      if (mine[i]) E('you already fired there'); const ships = r.secret.fleet[other(r, m)], ship = ships.find(s => s.includes(i)); mine[i] = ship ? 'hit' : 'miss';
      if (ship && ship.every(x => mine[x])) { d.sunk[m]++; mine[i] = 'sunk'; ship.forEach(x => { mine[x] = 'sunk'; }); }
      if (d.sunk[m] === ships.length) return void finish(r, m, nm(m) + ' sinks the whole fleet and wins.'); r.turn = other(r, m); }
  };

  const RULES = { drop4, boxes, gallows, memory, fleet };
  const API = { RULES, FACES };
  if (typeof module === 'object' && module.exports) module.exports = API; else g.OLU_PARTY = API;
})(typeof self !== 'undefined' ? self : this);
