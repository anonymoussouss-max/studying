#!/usr/bin/env node
'use strict';
// Our Little Universe, the 13 Dec 2026 room ideas, run many times on a synthetic room (never the live one):
//   #72 rivalry · #71 question of the day · #73 Gu banner · #68 break game (offer.mins + desk link) · #70 your-move notes · #74 offline queue
// Each run is seeded. Rules runs go straight through universe/core.js and universe/desk.js; the your-move note logic runs from universe.html
// in a vm with a fake page. Every invariant that breaks is printed with its run and seed.
//   node tools/simulate-room-new.cjs [runs=100] [seed=1]
const O = require('../universe/core.js'), DK = require('../universe/desk.js'), AB = require('../universe/abilities.js');
const fs = require('fs'), path = require('path'), vm = require('vm');
const RUNS = +process.argv[2] || 100, SEED0 = +process.argv[3] || 1;
const H = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8');
const NOTE_SRC = H.slice(H.indexOf('  const turnNoteOn = '), H.indexOf("  document.addEventListener('visibilitychange', () => { if (!document.hidden) { document.title = baseTitle;"));
const fails = [], hits = {}; let run = 0, seed = 0;
const hit = k => { hits[k] = (hits[k] || 0) + 1; };
const bad = (what, extra) => fails.push(`run ${run} (seed ${seed}): ${what}${extra ? ' · ' + JSON.stringify(extra).slice(0, 200) : ''}`);
const ok = (c, what, extra) => { if (!c) bad(what, extra); return !!c; };
function rng(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function room(T0) {
  let S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan', cup: 'celadon' }, partner: { role: 'partner', name: 'Claire', cup: 'rose' } };
  let now = T0, n = 0; O.presence(S, 'ayan', +1, now); O.presence(S, 'partner', +1, now);
  return { get S() { return S; }, get now() { return now; }, tick(ms) { now += ms; O.presence(S, 'ayan', +1, now); O.presence(S, 'partner', +1, now); O.tick(S, now); },
    act(m, type, o) { const r = O.apply(S, m, Object.assign({ id: 's' + seed + '-' + (++n), type }, o), now); S = r.S; return r; },
    try(m, type, o) { try { this.act(m, type, o); return true; } catch (e) { return false; } }, view(m) { return O.viewFor(S, m, now); } };
}
const other = m => m === 'ayan' ? 'partner' : 'ayan';

function rivalry(R, rnd) { // random Drop Four and Box Claim games to the end, some abandoned; the table must match what happened
  const want = {};
  const games = 2 + Math.floor(rnd() * 4);
  for (let g = 0; g < games; g++) {
    const game = rnd() < .6 ? 'drop4' : 'boxes', by = rnd() < .5 ? 'ayan' : 'partner';
    if (!R.try(by, 'offer', { game })) { bad('offer refused with an empty table'); continue; } R.act(other(by), 'offer.accept', {});
    const r = R.S.round; if (!ok(r && r.game === game && r.status === 'active', 'offer.accept did not start the game')) continue;
    const quit = rnd() < .15, resign = !quit && rnd() < .15; let guard = 0;
    while (R.S.round && R.S.round.step !== 'done' && guard++ < 200) {
      if (quit && guard > 4) { R.act('ayan', 'round.abandon', {}); break; }
      const cur = R.S.round, t = cur.turn;
      if (resign && guard > 3) { R.act(t, 'play', { do: 'resign' }); continue; }
      const n = game === 'drop4' ? 7 : 40, free = [];
      for (let i = 0; i < n; i++) if (game === 'drop4' ? !cur.data.b[i] : !cur.data.e[i]) free.push(i);
      R.act(t, 'play', { do: game === 'drop4' ? 'drop' : 'line', i: free[Math.floor(rnd() * free.length)] });
    }
    hit(game + (quit ? ' abandoned' : resign ? ' resigned' : ' played'));
    if (!quit) { const fin = R.S.round; if (!ok(fin && fin.step === 'done', 'game never reached its end', { game, guard })) { R.try('ayan', 'round.abandon', {}); continue; }
      const w = want[game] = want[game] || { w: {}, d: 0 }; if (fin.data.winner) w.w[fin.data.winner] = (w.w[fin.data.winner] || 0) + 1; else w.d++;
      R.act(rnd() < .5 ? 'ayan' : 'partner', 'play', { do: 'end' }); ok(!R.S.round || R.S.round.status !== 'active', 'ended game still on the table'); }
    if (R.S.round && R.S.round.status === 'active') R.try('ayan', 'round.abandon', {});
  }
  const va = R.view('ayan').rival, vp = R.view('partner').rival;
  ok(JSON.stringify(va) === JSON.stringify(vp), 'rivalry differs between the two views');
  for (const [g, w] of Object.entries(want)) { const got = va[g] || { w: {}, d: 0 };
    ok((got.d || 0) === w.d && ['ayan', 'partner'].every(m => (got.w[m] || 0) === (w.w[m] || 0)), 'rivalry table does not match the games', { g, want: w, got }); }
  hit('rivalry checked');
}

function qod(R, rnd) { // several days; random who answers, edits, order; sealed until both; past days keep only both-answered
  const days = 2 + Math.floor(rnd() * 5); let both = 0;
  for (let d = 0; d < days; d++) {
    const who = rnd() < .2 ? [] : rnd() < .3 ? [rnd() < .5 ? 'ayan' : 'partner'] : rnd() < .5 ? ['ayan', 'partner'] : ['partner', 'ayan'];
    const said = {};
    for (const m of who) { const t = `answer ${m} ${run}-${d}-${Math.floor(rnd() * 1e6)}`; R.act(m, 'qod.answer', { text: t }); said[m] = t; hit('qod answer');
      if (rnd() < .3 && !said[other(m)]) { const t2 = t + ' (edited)'; R.act(m, 'qod.answer', { text: t2 }); said[m] = t2; hit('qod edit'); }
      if (!said[other(m)]) ok(!JSON.stringify(R.view(other(m))).includes(said[m]), 'qod answer visible to the other before both answered'); }
    const v = R.view('ayan').qod;
    if (who.length === 2) { both++; ok(v.both && v.both.ayan === said.ayan && v.both.partner === said.partner, 'qod not opened after both answered', v.both);
      ok(!R.try('ayan', 'qod.answer', { text: 'late change' }), 'qod changed after being sealed'); }
    else ok(v.both === null, 'qod opened with one answer');
    ok(!R.try('ayan', 'qod.answer', { text: '   ' }), 'blank qod answer accepted');
    R.tick(864e5);
  }
  const v = R.view('partner').qod; ok(v.past.length === Math.min(both, 30), 'qod past count off', { past: v.past.length, both });
  ok(v.past.every(p => p.ans && p.ans.ayan && p.ans.partner), 'a half-answered day reached the past list');
  hit('qod checked');
}

function guBanner(R, rnd) { // random publishes with the banner on/off; Claire sees only growth, only name+stage, never on Ayan's side
  const pool = AB.filter(x => !x.p), stages = ['obtained', 'learning', 'proof', 'proven'], RANK = { obtained: 1, learning: 2, proof: 3, proven: 4 };
  ok(!R.try('partner', 'gu.banner', { on: true }), 'Claire could switch the Gu banner');
  let prev = {}, on = false, seen = true;
  for (let i = 0; i < 6; i++) {
    if (rnd() < .3) { on = !on; R.act('ayan', 'gu.banner', { on }); hit('gu banner ' + (on ? 'on' : 'off')); }
    const cur = {}; for (const a of pool.slice(0, 1 + Math.floor(rnd() * 4))) if (rnd() < .8) cur[a.k] = stages[Math.floor(rnd() * 4)];
    const pub = R.S.gu && R.S.gu.at; R.act('ayan', 'gu.publish', { earned: Object.entries(cur).map(([k, stage]) => ({ k, stage })) }); hit('gu publish');
    const grew = Object.keys(cur).filter(k => !prev[k] || RANK[cur[k]] > RANK[prev[k]]);
    const g = R.view('partner').guGrow;
    ok(R.view('ayan').guGrow == null, 'Ayan sees his own Gu banner');
    if (!on) ok(g == null, 'Gu banner shown while off');
    else if (pub && grew.length) { if (ok(g && g.items.length === grew.length, 'Gu growth not shown', { grew, g })) {
      ok(g.items.every(x => Object.keys(x).sort().join() === 'k,n,stage'), 'Gu banner carries more than name and stage', g.items[0]);
      if (rnd() < .5) { R.act('partner', 'gu.grow.seen', { grow: g.id }); ok(R.view('partner').guGrow == null, 'Gu banner stays after seen'); } } }
    prev = cur; R.tick(3600e3);
  }
  hit('gu checked');
}

function breakGame(R, rnd) { // offer.mins sets the round timer; bad lengths refused; desk link only in a rest block with 2+ min left
  const mins = [0, 1, 2, 2, 5, 10, 11, -1, 99, 'x'][Math.floor(rnd() * 10)], game = rnd() < .5 ? 'thisthat' : 'wyr';
  const okLen = Number.isInteger(mins) && mins >= 0 && mins <= 10;
  const sent = R.try('ayan', 'offer', { game, mins }); ok(sent === okLen, 'offer length accepted/refused wrongly', { mins, sent });
  if (sent) { R.act('partner', 'offer.accept', {}); const r = R.S.round; hit('break offer ' + (mins ? 'timed' : 'plain'));
    ok(mins ? r.timer && r.timer.until === R.now + mins * 60000 : !r.timer, 'break game timer wrong', { mins, timer: r.timer });
    ok(JSON.stringify(R.view('partner').round.timer || null) === JSON.stringify(r.timer || null), 'timer differs on Claire\'s screen');
    R.act('ayan', 'round.abandon', {}); }
  const T = { mode: 'sync', start: R.now, minutes: [30, 60, 90, 120][Math.floor(rnd() * 4)], work: 10 + Math.floor(rnd() * 50), rest: Math.floor(rnd() * 15) };
  for (let i = 0; i < 40; i++) { const t = R.now + Math.floor(rnd() * (T.minutes + 5) * 60000), p = DK.phase(T, t), want = !!(p && !p.over && !p.work && p.left >= 120000);
    ok(DK.breakOk(p) === want, 'break link shown at the wrong time', { T, t: t - R.now });
    const v = { me: 'ayan', other: { here: true }, together: Object.assign({ sid: 1, by: 'ayan', joined: ['ayan', 'partner'], done: {}, ended: 0 }, T) };
    const h = DK.ui(v, { name: 'Claire', btn: 'b', pri: 'p', small: 's' }, t); ok(h.includes(want ? '<p data-dk-break>' : '<p data-dk-break hidden>'), 'desk card break link state wrong');
    ok(!/subj|chapter/i.test(h.match(/href="[^"]*break=1"/)[0]), 'break link carries study details'); if (want) hit('break link shown'); }
}

function turnNotes(rnd) { // the your-move note in a fake page: one note per return of the move while hidden, outside 1:30-7 AM, opted in
  const notes = [], ls = { 'K-turnnote': rnd() < .8 ? '1' : '0' }, hour = Math.floor(rnd() * 24), min = Math.floor(rnd() * 60);
  const quiet = hour * 60 + min >= 90 && hour * 60 + min < 420;
  const ctx = { K: 'K', V: null, ME: () => 'ayan', nm: m => m === 'ayan' ? 'Ayan' : 'Claire', GT: g => g, localStorage: { getItem: k => ls[k] ?? null },
    document: { title: 'Room', hidden: false }, focus() {}, Notification: Object.assign(function (t, o) { notes.push(o.body); }, { permission: 'granted' }),
    Date: class extends Date { constructor() { super(2026, 11, 13, hour, min); } } };
  vm.createContext(ctx); vm.runInContext(NOTE_SRC + ';this.turnNote = turnNote;', ctx);
  let want = 0, turn = 'partner', offerN = 0;
  ctx.V = { round: { id: 'r', status: 'active', game: 'drop4', turn, step: 'play', data: {} }, offer: null }; ctx.turnNote();
  for (let i = 0; i < 30; i++) {
    const hidden = rnd() < .6; ctx.document.hidden = hidden; const x = rnd();
    if (x < .7) { const nt = rnd() < .5 ? 'ayan' : 'partner'; const back = nt === 'ayan' && turn !== 'ayan'; turn = nt;
      ctx.V = { round: { id: 'r', status: 'active', game: 'drop4', turn, step: 'play', data: {} }, offer: null };
      if (back && hidden) want++; }
    else if (x < .85) { ctx.V = { round: null, offer: { id: 'o' + (++offerN), by: 'partner', game: 'chess' } }; if (hidden) want++; turn = null; }
    else { ctx.V = { round: null, offer: { id: 'o' + (++offerN), by: 'ayan', game: 'chess' } }; turn = null; }
    if (!hidden) { /* looking at the room: what is waiting now counts as seen */ }
    ctx.turnNote();
  }
  const expect = ls['K-turnnote'] === '1' && !quiet ? want : 0;
  ok(notes.length === expect, 'your-move notes count off', { notes: notes.length, expect, hour, min, opt: ls['K-turnnote'] });
  ok(notes.every(n => /^(Your move in drop4|Claire would like to play chess)$/.test(n)), 'a note says more than the game name', notes[0]);
  hit('turn notes ' + (expect ? 'sent' : quiet ? 'quiet hours' : 'opted out'));
}

const t0 = Date.now();
for (run = 1; run <= RUNS; run++) {
  seed = SEED0 * 7919 + run; const rnd = rng(seed);
  const R = room(Date.parse('2026-12-04T18:00:00+05:30') + Math.floor(rnd() * 30) * 864e5);
  for (const f of [rivalry, qod, guBanner, breakGame].sort(() => rnd() - .5)) try { f(R, rnd); } catch (e) { bad('threw in ' + f.name + ': ' + e.message); }
  try { turnNotes(rnd); } catch (e) { bad('threw in turnNotes: ' + e.message); }
}
console.log(`${RUNS} runs (seed ${SEED0}) in ${Math.round((Date.now() - t0) / 1000)} s`);
for (const [k, n] of Object.entries(hits).sort()) console.log(`  ${String(n).padStart(5)} × ${k}`);
console.log(fails.length ? `\n${fails.length} FAILED:\n` + fails.slice(0, 40).join('\n') : '\nall invariants held');
process.exit(fails.length ? 1 : 0);
