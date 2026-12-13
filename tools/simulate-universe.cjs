'use strict';
// Our Little Universe simulation (12 Dec 2026): two people spend many evenings in the room, through the real rules and the real server.
//   node tools/simulate-universe.cjs [runs=60] [seed=1] [--browser] [--only=game,game] [--from=1]   (--from numbers the runs, to split a sweep into batches)
// Each run is one evening, played three ways:
//   1. rules: every one of the games is played to an ending straight through universe/core.js, with random but legal moves from
//      both people, nonsense taps, retries, refreshes and room actions (chat, notes, petals, keepsakes, the wheel, parking...);
//   2. server: a fresh tools/pavilion-server.cjs on a free port, both people signed in with real invitations and live event
//      streams; a dozen games (three of the nine quick light games every run) are played over HTTP, with taps at the same moment,
//      repeated sends, a refresh and a server restart from its data file;
//   3. --browser: the real universe.html in two headless Chromium pages (Ayan and Claire) against that server, clicking the buttons
//      each person sees and typing into the boxes, until the game ends.
// After every accepted move it checks what each person may see, that the state survives JSON, that scores are numbers and that
// the evening's count only moves once per finished game. Prints how often each game and move ran, and every rule that broke.
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2), flag = k => args.find(a => a.startsWith('--' + k)), pos = args.filter(a => !a.startsWith('--'));
const RUNS = +pos[0] || 60, SEED0 = +pos[1] || 1, BROWSER = !!flag('browser');
const ONLY = (flag('only') || '').split('=')[1]; const only = ONLY ? ONLY.split(',') : null;
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'olu-sim-'));
const FIRST = +((flag('from') || '').split('=')[1]) || 1, PAGE_PORT = 8767 + ((SEED0 + FIRST) % 300); // its own port per seed, so several batches can run side by side
process.env.OLU_DATA = path.join(TMP, 'room.json'); process.env.OLU_ORIGINS = `http://127.0.0.1:${PAGE_PORT},http://localhost:${PAGE_PORT}`;
const O = require('../universe/core.js'), AB = require('../universe/abilities.js');
const { makeServer, invite } = require('./pavilion-server.cjs');

// ---------------- bookkeeping ----------------
let seed = 1; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = a => a[Math.floor(rnd() * a.length)], chance = p => rnd() < p, int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const count = {}, hit = (k, n = 1) => { count[k] = (count[k] || 0) + n; };
const findings = new Map(); let where = '';
const bad = (msg, extra) => { const k = msg.replace(/\d+/g, '#').replace(/mk[a-z0-9]+/g, 'MK'); let f = findings.get(k); if (!f) { f = { n: 0, first: `${where}: ${msg}${extra ? ' · ' + extra : ''}` }; console.error('finding: ' + f.first); } f.n++; findings.set(k, f); };
const MEMBERS = ['ayan', 'partner'], other = m => m === 'ayan' ? 'partner' : 'ayan';
const GAMES = O.GAMES.map(g => g.id).filter(g => !only || only.includes(g)), LIGHT = Object.keys(O.LI.RULES).filter(g => GAMES.includes(g));
const END_DO = new Set(['end', 'resign', 'finish', 'giveup', 'skip', 'away', 'leave', 'pass', 'withdraw', 'restart', 'undo', 'swap', 'switch', 'offerdraw', 'callstalemate']);

// ---------------- what moves exist: read from the rules themselves ----------------
const SRC = ['core', 'close', 'party', 'think', 'light'].map(f => fs.readFileSync(path.join(ROOT, 'universe', f + '.js'), 'utf8')).join('\n');
const DOS = [...new Set([...SRC.matchAll(/\b(?:a|act)\.do\s*[!=]==\s*'([a-z0-9]+)'/g)].map(m => m[1]).concat([...SRC.matchAll(/\[([^\]]*)\]\.includes\((?:a|act)\.do\)/g)].flatMap(m => [...m[1].matchAll(/'([a-z0-9]+)'/g)].map(x => x[1]))))];
const enumOf = {}; // param name -> literal values the rules compare it with
for (const m of SRC.matchAll(/\b(?:a|act)\.([a-zA-Z]+)\s*[!=]==\s*'([^']{1,24})'/g)) (enumOf[m[1]] = enumOf[m[1]] || new Set()).add(m[2]);
for (const m of SRC.matchAll(/\[([^\]]{1,300})\]\.includes\((?:a|act)\.([a-zA-Z]+)\)/g)) for (const x of m[1].matchAll(/'([^']{1,24})'/g)) (enumOf[m[2]] = enumOf[m[2]] || new Set()).add(x[1]);
const CORE = fs.readFileSync(path.join(ROOT, 'universe', 'core.js'), 'utf8');
const ROOM_TYPES = {}; // action type -> the act.* fields its case reads
for (const m of CORE.matchAll(/case '([a-z.]+)':((?:\s*case '[a-z.]+':)*)([^\n]*(?:\n(?!\s*case ')[^\n]*){0,6})/g)) { const types = [m[1]].concat([...m[2].matchAll(/'([a-z.]+)'/g)].map(x => x[1])); const ps = [...new Set([...m[3].matchAll(/\bact\.([a-zA-Z]+)/g)].map(x => x[1]))]; types.forEach(t => { ROOM_TYPES[t] = ps; }); }
const SKIP_TYPES = new Set(['play', 'call.start', 'call.answer', 'call.renego', 'call.screen', 'call.ice', 'call.end', 'gu.publish', 'gu.claire.publish', 'watch.set', 'music.share', 'music.cue', 'ai.consent', 'guest.say', 'page', 'profile']);

// ---------------- making up values ----------------
let mk = 0; const marker = () => 'mk' + (seed % 46656).toString(36) + (++mk).toString(36);
const WORDS = ['moon', 'tea', 'rain', 'blue', 'lantern', 'kettle', 'harbour', 'teapot', 'violin', 'river', 'star', 'paper', 'cat', 'window', 'apple', 'banana', 'cloud'];
const EMO = ['🌙🐇', '🦁👑', '☕🌧️', '🚂✨', '🍜🌃'];
const leaves = (o, out = [], depth = 0) => { if (depth > 6 || o == null) return out; if (typeof o === 'string' || typeof o === 'number') out.push(o); else if (Array.isArray(o)) o.forEach(x => leaves(x, out, depth + 1)); else if (typeof o === 'object') Object.values(o).forEach(x => leaves(x, out, depth + 1)); return out; };
const maxLen = (o, depth = 0) => { if (!o || typeof o !== 'object' || depth > 4) return 0; let n = Array.isArray(o) ? o.length : 0; for (const v of Object.values(o)) n = Math.max(n, maxLen(v, depth + 1)); return n; };
function textFor(S, mid, junk) {
  const r = S.round; const roll = rnd();
  if (junk && roll < 0.3) return pick(['', ' ', null, 12, ['x'], { a: 1 }, 'x'.repeat(5000), '<img src=x onerror=alert(1)>', '‮​']);
  if (r && roll < 0.25) { const pool = leaves(r.secret).concat(leaves(r.priv && r.priv[other(mid)])).filter(x => typeof x === 'string' && x.length < 60); if (pool.length) return pick(pool); } // a lucky (or well-read) guess
  if (r && roll < 0.35 && r.data && r.data.letter) return r.data.letter + pick(WORDS);
  if (r && roll < 0.42) { const pool = leaves(r.data).filter(x => typeof x === 'string' && x.length > 1 && x.length < 40); if (pool.length) return pick(pool); }
  if (roll < 0.5) return pick(EMO);
  if (roll < 0.7) return pick(WORDS);
  return marker() + ' ' + pick(WORDS);
}
const SQ = Array.from({ length: 64 }, (_, i) => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8)));
function valueFor(name, S, mid, junk) {
  const r = S.round, n = Math.max(9, maxLen(r && r.data) + 1);
  if (junk && chance(0.25)) return pick([undefined, null, -1, 1e9, NaN, 'NaN', [], {}, '0', true, 'x'.repeat(300)]);
  if (enumOf[name] && chance(['i', 'v', 'x', 'y', 'n', 'k'].includes(name) ? 0.15 : 0.8)) return pick([...enumOf[name]]);
  switch (name) {
    case 'i': case 'v': case 'x': case 'y': case 'n': case 'k': case 'c': return chance(0.4) ? int(0, 3) : chance(0.85) ? int(0, Math.min(n, 100)) : int(0, 100);
    case 'lo': return int(0, 60); case 'hi': return int(40, 100); case 'age': return int(3, 30); case 'mins': return pick([0, 1, 5, 10, 15, 30, 60]); case 'target': return chance(0.2) ? null : int(1, 12);
    case 'fields': return Array.from({ length: 5 }, (_, j) => j === 0 && r && /emoji/.test(r.game) ? pick(EMO) : textFor(S, mid, junk));
    case 'picks': return shuffle([0, 1, 2, 3, 4, 5]).slice(0, int(1, 3)); case 'days': return pick([1, 7, 30, 365]); case 'early': return chance(0.5);
    case 'pts': return Array.from({ length: int(1, 30) }, () => [int(0, 100), int(0, 100)]);
    case 'from': return pick(SQ); case 'to': return chance(0.5) ? pick(SQ) : int(0, 12); case 'promo': return pick(['q', 'r', 'b', 'n']);
    case 'game': return pick(GAMES); case 'mood': return pick(O.MOODS).id; case 'key': return pick(AB.filter(a => !a.p)).k;
    case 'who': return pick(['kaguya', 'iroha', 'both', 'none']); case 'e': return pick(['❤️', '😂', '🥺', '✨', '👏', '🫶', '💀']);
    case 'op': return pick(['start', 'tea', 'wait', 'end']); case 'st': return pick(['open', 'saved', 'away']); case 'kind': return pick(['note', 'postcard', 'constellation']);
    case 'note': return pick((S.notes || []).map(x => x.id).concat('none')); case 'keep': return pick((S.keeps || []).map(x => x.id).concat('none'));
    case 'mem': return pick((S.mems || []).map(x => x.id).concat('none')); case 'petal': return pick((S.gifts || []).map(x => x.id).concat('none'));
    case 'inv': return chance(0.5) ? pick((S.invites || []).map(x => x.id).concat('none')) : textFor(S, mid, junk);
    case 'rem': return pick((S.reminders || []).map(x => x.id).concat('none')); case 'page': return pick((S.pages || []).map(x => x.id).concat('none'));
    case 'msg': return pick((S.chat || []).map(x => x.id).concat('none')); case 'prompt': return pick((S.prompts || []).map(x => x.id).concat('none'));
    case 'basis': return chance(0.8) ? (S.wheel ? S.wheel.id : null) : 'old'; case 'rev': return chance(0.8) ? undefined : 99;
    case 'mute': case 'chime': case 'extend': case 'remember': case 'on': return chance(0.5);
    default: return textFor(S, mid, junk);
  }
}
const sqName = ([r, c]) => 'abcdefgh'[c] + (8 - r);
function playAct(S, mid, junk, learned, forceDo) {
  const r = S.round, good = learned && learned.size && chance(0.75) ? [...learned] : DOS;
  let d = forceDo || pick(good); const late = r && r.acts > 80; if (!forceDo && END_DO.has(d) && !late && chance(0.85)) d = pick(good);
  if (!forceDo && r && r.step === 'done' && chance(0.6)) d = 'end';
  const a = { do: d };
  for (const p of ['i', 'v', 'w', 'text', 'c', 'cat', 'x', 'y', 'to', 'from', 'fields', 'lo', 'hi', 'age', 'topic', 'q', 'idea', 'name', 'ending', 'changed', 'tone', 'inv', 'who', 'pts', 'words', 'picks', 'days', 'early', 'promo', 'n', 'k', 'which', 'own', 'p', 'alt', 'f', 'e', 'ev', 'charge'])
    if (chance(p === 'i' || p === 'text' ? 0.85 : 0.6)) a[p] = valueFor(p, S, mid, junk);
  if (r && r.game === 'chess' && r.step === 'play' && d === 'move' && !junk) { try { const lg = O.chessLegal(r.data.board, r.data.turnColor, { rights: r.data.rights, ep: r.data.ep }); if (lg && lg.length) { const mv = pick(lg); a.from = sqName(mv.from); a.to = sqName(mv.to); a.promo = pick(['q', 'n']); } } catch (e) {} }
  return a;
}
// what a person's screen offers: try the moves the game has accepted before first, then every other kind, a few ways each
function* candidates(S, mid, learned, deep) {
  const ends = DOS.filter(d => END_DO.has(d)), late = S.round && S.round.acts > 120;
  const order = shuffle([...learned].filter(d => !END_DO.has(d))).concat(shuffle(DOS.filter(d => !learned.has(d) && !END_DO.has(d))));
  if (S.round && S.round.step === 'done') order.unshift('end');
  const all = late || chance(0.06) ? shuffle(ends).concat(order) : order.concat(shuffle(ends));
  for (const d of all) for (let k = 0; k < (deep ? 60 : learned.has(d) ? 12 : 5); k++) yield playAct(S, mid, false, null, d);
}
function roomAct(S, mid, junk) {
  const types = Object.keys(ROOM_TYPES).filter(t => !SKIP_TYPES.has(t)); const type = pick(types); const a = { type };
  for (const p of ROOM_TYPES[type]) if (!['id', 'type'].includes(p)) a[p] = valueFor(p, S, mid, junk);
  return a;
}

// ---------------- what must hold ----------------
const isNum = v => typeof v === 'number' && Number.isFinite(v);
function checkState(S, label) {
  let j; try { j = JSON.stringify(S); } catch (e) { return bad(`${label}: state is not JSON (${e.message})`); }
  if (/NaN|Infinity/.test(JSON.stringify(S, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NaN!' + k : v).match(/"NaN![^"]*"/g) || '')) bad(`${label}: a number in the state is NaN or infinite`, (JSON.stringify(S, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NaN!' + k : v).match(/"NaN![^"]*"/g) || []).join(','));
  const back = JSON.parse(j); if (JSON.stringify(back) !== j) bad(`${label}: state changes when saved and loaded`);
  const r = S.round; if (r) {
    if (!MEMBERS.includes(r.A) || !MEMBERS.includes(r.B) || r.A === r.B) bad(`${r.game}: players are not the two members (${r.A}/${r.B})`);
    if (r.turn != null && !MEMBERS.includes(r.turn)) bad(`${r.game}: turn names someone who isn't a member (${r.turn})`);
    const d = r.data || {};
    for (const k of ['score', 'guessed']) if (d[k] && typeof d[k] === 'object') for (const [m, v] of Object.entries(d[k])) { if (!MEMBERS.includes(m) && !['1', '2'].includes(m)) bad(`${r.game}: ${k} kept for a non-member ${m}`); if (!isNum(v) || v < 0) bad(`${r.game}: ${k} for ${m} is ${v}`); }
    if (d.lives != null && (!isNum(d.lives) || d.lives < 0 || d.lives > 3)) bad(`${r.game}: lives ${d.lives}`);
    if (r.step === 'done' && LIGHT.includes(r.game) && !d.result) bad(`${r.game}: finished with no result line`);
    if (d.winner != null && !MEMBERS.includes(d.winner)) bad(`${r.game}: winner is not a member (${d.winner})`);
  }
}
// what one person sees must not carry what is still hidden from them
function checkView(S, mid, V, label) {
  const r = S.round, v = V.round; if (!r || !v) return;
  if (v.secret !== undefined) bad(`${r.game}: the round's secret reaches ${mid}`);
  if (JSON.stringify(v.priv || {}) !== JSON.stringify(r.priv[mid] || {})) bad(`${r.game}: ${mid}'s private part differs from theirs`);
  const o = other(mid), js = JSON.stringify(v), hidden = [];
  const mine = JSON.stringify([v.priv, v.drafts && v.drafts[mid], (S.priv || {})[mid]]); // what this person typed themselves may of course show to them
  const add = x => leaves(x).forEach(s => { if (typeof s === 'string' && s.length >= 3 && /mk[a-z0-9]+/.test(s) && !mine.includes(s)) hidden.push(s); });
  const d = r.data || {}, sec = r.secret || {};
  if (r.step !== 'done') {
    // markers typed by the sim and held as secrets or in the partner's private part must not show to this person
    add(r.priv[o]); add(sec);
    // the nine light games, rule by rule
    if (r.game === 'meld' && sec.w && sec.w[o]) hidden.push(sec.w[o]);
    if (r.game === 'sprint' && sec.ans && sec.ans[o] && r.step === 'write') sec.ans[o].filter(x => x && x.length >= 3).forEach(x => hidden.push(x));
    if (r.game === 'twenty' && sec.thing && mid !== d.thinker) hidden.push(sec.thing);
    if (r.game === 'emoji' && sec.answer && mid !== d.maker) hidden.push(sec.answer);
    if (r.game === 'scramble' && sec.word && js.includes('"' + sec.word + '"') && !mine.includes(sec.word) && !JSON.stringify(r.talk).includes(sec.word)) bad('scramble: the word shows in the view before it is solved', js.slice(Math.max(0, js.indexOf('"' + sec.word + '"') - 80), js.indexOf('"' + sec.word + '"') + 20));
    if (r.game === 'fib' && r.step === 'judge' && mid !== d.teller && (v.priv.truth || /"truth":"(fact|fib)"/.test(JSON.stringify(Object.assign({}, v.data, { rounds: [] }))))) bad('fib: the judge can see whether the line is a fact');
    if (r.game === 'rising' && sec.hand) { if (JSON.stringify((v.priv || {}).hand) !== JSON.stringify(sec.hand[mid])) bad('rising: a hand shown differs from the real one'); if (sec.hand[o].length && JSON.stringify(v).includes(JSON.stringify(sec.hand[o]))) bad("rising: the partner's hand shows"); }
    if ((r.game === 'thisthat' || r.game === 'wyr') && sec.picks) { const cur = sec.picks[d.i]; if (cur && cur[o] && (v.data.shown || []).length !== d.i) bad(`${r.game}: shown cards out of step`); if (cur && cur[o] && v.priv.mine !== undefined && v.priv.mine !== (cur[mid] || {}).i) bad(`${r.game}: my pick shows as the partner's`); }
    for (const s of new Set(hidden)) if (mine.includes(s)) continue; else if (!/^mk/.test(s) || s.length < 4) { if (s.length >= 4 && js.includes(JSON.stringify(s)) && !publicHas(r, s)) bad(`${r.game}: ${mid} can see a hidden answer in step ${r.step}`, s.slice(0, 30)); }
      else if (js.includes(s) && !publicHas(r, s)) bad(`${r.game}: ${mid} can see a hidden text in step ${r.step}`, s.slice(0, 30));
  }
  // the partner's draft, sealed answers and votes stay theirs
  if (v.drafts && v.drafts[o]) bad(`${r.game}: ${mid} sees the partner's draft`);
  if (v.ask && JSON.stringify(v.ask).match(/closer|lighter/) && !v.ask.mine) bad(`${r.game}: ${mid} sees how the partner voted`);
}
// a text that the rules themselves made public (the shared log, the revealed answers) is fine to show
const publicHas = (r, s) => JSON.stringify(r.data).includes(s) || JSON.stringify(r.open || {}).includes(s) || JSON.stringify(r.talk || []).includes(s);
function checkRoomView(S, mid, V) {
  const o = other(mid);
  for (const n of S.notes) if (n.to === mid && !n.openedAt) { const vn = V.notes.find(x => x.id === n.id); if (!vn) bad('a note to this person is missing from their view'); else if (vn.text !== undefined || JSON.stringify(vn).includes(JSON.stringify(n.text))) bad("a folded note's words show before it is opened"); }
  for (const g of S.gifts || []) if (g.to === mid && g.st !== 'opened' && g.words) { const vg = (V.gifts || []).find(x => x.id === g.id); if (vg && vg.words !== undefined && g.st !== 'opened' && !g.openedAt) bad("a petal's words show before it is opened"); }
  for (const x of S.reminders || []) if (x.to === mid && x.st === 'queued' && V.reminders.some(y => y.id === x.id)) bad('a queued reminder shows to its recipient');
  if (V.priv && S.priv[o] && Object.keys(S.priv[o]).length && JSON.stringify(V.priv) === JSON.stringify(S.priv[o]) && JSON.stringify(S.priv[o]) !== JSON.stringify(S.priv[mid] || {})) bad("the partner's settings and drafts reach this person");
  if (V.parked && (V.parked.secret || V.parked.priv)) bad('a parked round shows its secrets');
}

// ---------------- 1. the rules, straight ----------------
function rulesEvening(run) {
  let S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan', cup: 'celadon' }, partner: { role: 'partner', name: 'Claire', cup: 'rose' } };
  let now = Date.parse('2026-12-14T20:00:00+05:30') + run * 864e5 + int(0, 7200) * 1000, n = 0; const learnedBy = {};
  const apply = (m, a, opts = {}) => { const act = Object.assign({ id: opts.id || `r${run}-${++n}` }, a); const before = JSON.stringify(S);
    try { const out = O.apply(S, m, act, now); if (JSON.stringify(S) !== before) bad(`apply changed the state it was given (${act.type}${act.do ? ' ' + act.do : ''})`); S = out.S; return { ok: true, out, act }; }
    catch (e) { if (JSON.stringify(S) !== before) bad(`a refused action still changed the state (${act.type})`); if (!e.room) { if (!opts.junk) bad(`${act.type}${act.do ? ' ' + act.do : ''}${S.round ? ' in ' + S.round.game : ''}: crashed with ${e.message}`, (e.stack || '').split('\n')[1]); else hit('junk crash'); } return { ok: false, err: e }; } };
  let budget = 0; const dry = (m, a) => { budget++; try { O.apply(S, m, Object.assign({ id: 'dry' + n, type: 'play' }, a), now); return true; } catch (e) { if (!e.room) bad(`play ${a.do}${S.round ? ' in ' + S.round.game : ''}: crashed with ${e.message}`, (e.stack || '').split('\n')[1]); return false; } };
  const after = label => { checkState(S, label); for (const m of MEMBERS) { let V; try { V = O.viewFor(S, m, now); } catch (e) { bad(`viewFor ${m} crashed: ${e.message}`, (e.stack || '').split('\n')[1]); continue; } checkView(S, m, V, label); checkRoomView(S, m, V); } };
  O.presence(S, 'ayan', +1, now); O.presence(S, 'partner', +1, now);
  apply('ayan', { type: 'gu.publish', earned: AB.filter(a => !a.p && chance(0.6)).map(a => ({ k: a.k, stage: 'obtained' })) });
  apply('ayan', { type: 'night.begin', target: chance(0.3) ? null : int(10, 30) });
  if (chance(0.7)) { apply(pick(MEMBERS), { type: 'guests', who: 'both' }); apply('ayan', { type: 'guests.ok' }); apply('partner', { type: 'guests.ok' }); }
  const order = shuffle(GAMES);
  for (const gid of order) {
    where = `run ${run} rules ${gid}`; if (process.env.SIM_TRACE) fs.writeSync(2, where + '\n');
    // a little room life between games
    for (let k = int(0, 3); k > 0; k--) { const m = pick(MEMBERS), a = roomAct(S, m, chance(0.15)); const res = apply(m, a, { junk: true }); if (res.ok) { hit('room ' + a.type); after('room ' + a.type); } now += int(1, 40) * 1000; O.tick(S, now); }
    if (S.round && S.round.status === 'active') apply(pick(MEMBERS), { type: 'round.abandon' });
    if (!O.bothHere(S, now)) { O.presence(S, 'ayan', +1, now); O.presence(S, 'partner', +1, now); }
    const by = pick(MEMBERS), done0 = S.night ? S.night.done : 0;
    let st = apply(by, { type: 'round.start', game: gid, mood: chance(0.3) ? pick(O.MOODS).id : undefined });
    if (!st.ok) { if (gid === 'tribunal' && S.guests !== 'both') { hit('tribunal needs guests'); continue; } bad(`${gid}: could not start (${st.err.message})`); continue; }
    if (S.round && S.round.ask) { apply('ayan', { type: 'ask.vote', v: chance(0.92) ? 'closer' : 'lighter' }); apply('partner', { type: 'ask.vote', v: 'closer' }); }
    after('start ' + gid); hit('game ' + gid);
    const rid = S.round && S.round.id; let moves = 0, fails = 0, naturally = false; const learned = learnedBy[gid] = learnedBy[gid] || new Set(); let lastOk = null;
    budget = 0;
    while (S.round && S.round.id === rid && moves < 400 && fails < 1500 && budget < 25000) {
      now += int(1, 20) * 1000; if (chance(0.1)) O.tick(S, now);
      const m = pick(MEMBERS), junk = chance(0.08);
      // now and then: a refresh, a double tap, a retry of the last send, temporary talk, a draft, a Gu
      const roll = rnd();
      if (roll < 0.02) { O.presence(S, m, -1, now); O.presence(S, m, +1, now + 500); hit('refresh mid-game'); after('refresh'); continue; }
      if (roll < 0.04 && lastOk) { const seq = S.seq, res = apply(lastOk.m, lastOk.act, { id: lastOk.act.id }); if (!res.ok || !res.out.dup || S.seq !== seq) bad('a retried send applied twice'); hit('retry'); continue; }
      if (roll < 0.06) { const res = apply(m, { type: pick(['talk', 'round.draft']), text: textFor(S, m) }); if (res.ok) after('talk'); continue; }
      if (roll < 0.07) { const res = apply(m, { type: 'gu.use', key: valueFor('key', S, m) }); if (res.ok) { hit('gu.use in ' + gid); after('gu.use'); } continue; }
      if (roll < 0.075) { const res = apply(m, { type: 'round.timer', mins: pick([0, 1, 5]) }); if (res.ok) after('timer'); continue; }
      if (roll < 0.085) { // something easier: the round is set aside, then picked up again exactly where it was
        const before = JSON.stringify(S.round.data), res = apply(m, { type: 'easier' }); if (!res.ok) continue; after('easier'); hit('park mid-game');
        if (S.round && S.round.status === 'active') { if (S.round.id === rid) hit('easier kept the round'); continue; }
        if ((!S.parked || S.parked.id !== rid) && O.GAME[gid].vulnerable) { hit('easier closes a tender round'); break; }
        if (!S.parked || S.parked.id !== rid) { if (S.round && S.round.id !== rid) apply(m, { type: 'round.abandon' }); bad(`${gid}: "something easier" lost the round`); break; }
        if (S.round) apply(m, { type: 'round.abandon' }); const back = apply(other(m), { type: 'resume' }); if (!back.ok) { bad(`${gid}: a set-aside round could not be resumed (${back.err.message})`); break; }
        if (!S.round || S.round.id !== rid || JSON.stringify(S.round.data) !== before) bad(`${gid}: a resumed round is not the one set aside`); after('resume'); hit('resume mid-game'); continue; }
      const wasDone = S.round.step === 'done', st0 = S.round.step; let a = null, res = null;
      if (junk) { a = playAct(S, m, true, null); res = apply(m, Object.assign({ type: 'play' }, a), { junk: true }); if (!res.ok) continue; }
      else { for (const mm of chance(0.5) ? [m, other(m)] : [m]) { for (const c of candidates(S, mm, learned)) { if (!dry(mm, c)) continue; a = c; res = apply(mm, Object.assign({ type: 'play' }, c)); break; } if (res) break; } }
      if ((!res || !res.ok) && fails >= 1000) for (const mm of MEMBERS) { if (res && res.ok) break; for (const c of candidates(S, mm, learned, true)) { if (!dry(mm, c)) continue; a = c; res = apply(mm, Object.assign({ type: 'play' }, c)); break; } }
      if (!res || !res.ok) { fails += 250; continue; }
      moves++; fails = 0; learned.add(a.do); hit(`move ${gid}.${a.do}`); lastOk = { m, act: res.act };
      if (S.round && S.round.id === rid && S.round.step === 'done' && !wasDone && !['resign', 'finish', 'giveup', 'skip'].includes(a.do)) naturally = true;
      if (!S.round && !['resign', 'away', 'leave'].includes(a.do) && (a.do !== 'end' || wasDone || !LIGHT.includes(gid))) naturally = true;
      after(`${gid}.${a.do} (${st0})`);
    }
    if (S.round && S.round.id === rid) {
      if (fails >= 1500) bad(`${gid}: stuck in step ${S.round.step}, no move accepted from either person`, JSON.stringify(S.round.data).slice(0, 160));
      else hit((budget >= 25000 ? 'search budget used in ' : 'long game ') + gid);
      // close it like a person would
      let r = apply(pick(MEMBERS), { type: 'play', do: 'resign' }); if (S.round) r = apply(pick(MEMBERS), { type: 'play', do: 'end' }); if (S.round) apply('ayan', { type: 'round.abandon' }); after('close ' + gid);
    } else if (naturally) hit('ending ' + gid);
    const done1 = S.night ? S.night.done : 0; if (S.night && done1 - done0 > 1) bad(`${gid}: one game counted ${done1 - done0} times`);
  }
  where = `run ${run} rules end`; apply('ayan', { type: 'goodnight' }); apply('partner', { type: 'goodnight' }); after('goodnight');
  if (S.night) bad('both said goodnight but the evening is still open');
}

// ---------------- 2. the server, over HTTP with live views ----------------
const httpJson = (port, method, p, token, bodyObj) => new Promise((ok, no) => {
  const data = bodyObj === undefined ? null : typeof bodyObj === 'string' ? bodyObj : JSON.stringify(bodyObj);
  const req = http.request({ host: '127.0.0.1', port, method, path: p, headers: Object.assign({ 'content-type': 'application/json' }, token ? { authorization: 'Bearer ' + token } : {}) }, res => { let b = ''; res.on('data', c => b += c); res.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (e) {} ok({ code: res.statusCode, j }); }); });
  req.on('error', no); if (data) req.write(data); req.end(); });
function stream(port, token, onView) {
  const req = http.get({ host: '127.0.0.1', port, path: '/api/events?t=' + encodeURIComponent(token) }, res => { let buf = ''; res.setEncoding('utf8');
    res.on('data', c => { buf += c; let i; while ((i = buf.indexOf('\n\n')) >= 0) { const chunk = buf.slice(0, i); buf = buf.slice(i + 2); const ev = /^event: (\w+)/m.exec(chunk), dt = /^data: (.*)$/m.exec(chunk); if (ev && ev[1] === 'view' && dt) try { onView(JSON.parse(dt[1])); } catch (e) { bad('server sent a view that is not JSON'); } } }); });
  req.on('error', () => {}); return { close: () => req.destroy() };
}
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
async function serverEvening(run, bp) {
  const dataFile = path.join(TMP, `room-${run}.json`); try { fs.unlinkSync(dataFile); } catch (e) {}
  process.env.OLU_DATA = dataFile; delete require.cache[require.resolve('./pavilion-server.cjs')]; const PS = require('./pavilion-server.cjs');
  let now = Date.parse('2026-12-14T21:00:00+05:30') + run * 864e5; const clock = () => now;
  let server = PS.makeServer({ now: clock, tickMs: 200 }); await new Promise(ok => server.listen(0, '127.0.0.1', ok)); let port = server.address().port;
  where = `run ${run} server setup`;
  // invitations, the way the command line makes them
  const d0 = server.room(), codes = { ayan: PS.invite(d0, 'ayan', now), partner: PS.invite(d0, 'partner', now) }, tok = {};
  for (const m of MEMBERS) { const res = await httpJson(port, 'POST', '/api/claim', null, { code: codes[m] }); if (res.code !== 200) { bad('an invitation could not be claimed: ' + JSON.stringify(res.j)); return; } tok[m] = res.j.token; }
  const reuse = await httpJson(port, 'POST', '/api/claim', null, { code: codes.ayan }); if (reuse.code !== 403) bad('a used invitation worked twice');
  const bogus = await httpJson(port, 'GET', '/api/view', 'not-a-token'); if (bogus.code !== 401) bad('a made-up token was let in');
  if (bp) await bp.setup(port, tok);
  const live = {}, views = { ayan: null, partner: null };
  const open = m => { live[m] = stream(port, tok[m], V => { views[m] = V; hit('server view pushed'); if (V.me !== m) bad(`a view meant for ${V.me} reached ${m}`); const S = server.room().room; if (V.seq === S.seq) checkView(S, m, V, 'sse'); else hit('server view behind'); }); };
  open('ayan'); open('partner'); await sleep(60);
  const waitSeq = async () => { const want = server.room().room.seq; for (let t = 0; t < 60; t++) { if (MEMBERS.every(m => views[m] && views[m].seq >= want)) return; await sleep(10); } bad('a live view did not arrive after a move'); };
  let n = 0; const send = async (m, a, expectOk, idOverride) => { const act = Object.assign({ id: idOverride || `s${run}-${++n}` }, a);
    const res = await httpJson(port, 'POST', '/api/act', tok[m], { act }); hit('server act ' + res.code);
    if (res.code >= 500) bad(`server answered ${res.code} to ${a.type}${a.do ? ' ' + a.do : ''}`, JSON.stringify(res.j));
    if (expectOk && res.code !== 200) bad(`server refused a move the rules accept: ${a.type}${a.do ? ' ' + a.do : ''} (${res.code} ${res.j && res.j.err})`);
    return Object.assign(res, { act }); };
  // dry-run a move against the server's own state, the way a person's screen would only offer what is possible
  let budget = 0; const tryLocal = (m, a) => { budget++; try { O.apply(server.room().room, m, Object.assign({ id: 'dry' }, a), now); return true; } catch (e) { return false; } };
  const plan = shuffle(GAMES.filter(g => !LIGHT.includes(g))).slice(0, 9).concat(LIGHT.filter((g, i) => (i - run * 3 % LIGHT.length + LIGHT.length * 9) % LIGHT.length < 3));
  if (!(await send('ayan', { type: 'night.begin', target: 20 }, true)).j) return;
  await send('ayan', { type: 'guests', who: 'both' }); await send('partner', { type: 'guests.ok' }); await waitSeq();
  const restartAt = int(2, plan.length - 2);
  for (const [gi, gid] of shuffle(plan).entries()) {
    where = `run ${run} server ${gid}`; if (process.env.SIM_TRACE) fs.writeSync(2, where + "\n"); hit('server game ' + gid); if (LIGHT.includes(gid)) hit('server light game');
    if (gi === restartAt) { // the host restarts: everything comes back from the data file, both screens reconnect
      for (const m of MEMBERS) live[m].close(); await sleep(30); const seq = server.room().room.seq; server.closeAll(); await sleep(20);
      server = PS.makeServer({ now: clock, tickMs: 200 }); await new Promise(ok => server.listen(port, '127.0.0.1', ok)); hit('server restart');
      if (server.room().room.seq !== seq) bad('a restart lost moves'); open('ayan'); open('partner'); await sleep(60); }
    now += int(5, 60) * 1000; const by = pick(MEMBERS); let res = await send(by, { type: 'round.start', game: gid });
    if (res.code !== 200) { bad(`${gid}: could not start on the server (${res.j && res.j.err})`); continue; }
    // the other phone tapped the same game a moment later: it must join, not fail
    if (chance(0.3)) { const r2 = await send(other(by), { type: 'round.start', game: gid }); if (r2.code !== 200 || !r2.j.stale) bad(`${gid}: a second tap on the same game failed (${r2.code})`); else hit('server same-game tap'); }
    let S = server.room().room; if (S.round && S.round.ask) { await send('ayan', { type: 'ask.vote', v: 'closer' }); await send('partner', { type: 'ask.vote', v: 'closer' }); }
    await waitSeq(); const rid = server.room().room.round && server.room().room.round.id; const learned = new Set(); let moves = 0, tries = 0;
    if (bp && (LIGHT.includes(gid) || gi === 0)) await bp.play(gid, rid, () => server.room().room, () => now, t => { now += t; });
    let loops = 0; budget = 0;
    while (server.room().room.round && server.room().room.round.id === rid && moves < 250 && tries < 3000 && ++loops < 1500 && budget < 25000) {
      now += int(1, 6) * 1000; S = server.room().room; const m = pick(MEMBERS); let a = null;
      for (const c0 of candidates(S, m, learned)) { tries++; const c = Object.assign({ type: 'play' }, c0); if (tryLocal(m, c)) { a = c; break; } }
      if (!a && tries > 1000) for (const mm of MEMBERS) { for (const c0 of candidates(S, mm, learned, true)) { const c = Object.assign({ type: 'play' }, c0); if (tryLocal(mm, c)) { a = c; break; } } if (a) { if (mm !== m) { const r = await send(mm, a, true); if (r.code === 200) { learned.add(a.do); moves++; tries = 0; } a = null; } break; } }
      if (!a) { tries += 500; continue; }
      const roll = rnd();
      if (roll < 0.15) { // both tap at the same moment
        const m2 = other(m); let b = null; for (const c0 of candidates(S, m2, learned)) { const c = Object.assign({ type: 'play' }, c0); if (tryLocal(m2, c)) { b = c; break; } }
        const [r1, r2] = await Promise.all([send(m, a), b ? send(m2, b) : Promise.resolve(null)]); hit('server simultaneous taps');
        for (const r of [r1, r2]) if (r && r.code >= 500) bad('simultaneous taps broke the server'); if (r1.code === 200) { learned.add(a.do); moves++; }
      } else if (roll < 0.22) { // a flaky connection sends the same move twice
        const r1 = await send(m, a, true); const r2 = await send(m, a, false, r1.act.id); if (r1.code === 200) { learned.add(a.do); moves++; } if (r2.code !== 200 || !r2.j.dup) bad(`a resent move was not recognised as the same one (${r2.code})`); hit('server resend');
      } else if (roll < 0.25) { // a nonsense tap: must be refused politely, never crash
        const j = Object.assign({ type: 'play' }, playAct(S, m, true, null)); const r = await send(m, j); if (r.code >= 500) bad('a nonsense tap crashed the server'); hit('server nonsense tap');
      } else if (roll < 0.27) { // a phone refreshes
        live[m].close(); await sleep(15); open(m); await sleep(30); hit('server refresh');
      } else { const r = await send(m, a, true); if (r.code === 200) { learned.add(a.do); moves++; tries = 0; hit(`server move ${gid}.${a.do}`); } else tries += 100; }
      await waitSeq(); if (bp && chance(0.2)) { await sleep(60); await bp.look(server.room().room); }
      S = server.room().room; checkState(S, 'server'); for (const mm of MEMBERS) if (views[mm] && S.round && views[mm].round && views[mm].seq === S.seq) {
        const want = O.viewFor(S, mm, now).round; if (JSON.stringify(want.data) !== JSON.stringify(views[mm].round.data) && S.round.game !== 'dark') bad(`${S.round.game}: the live view differs from the room's state`); }
    }
    S = server.room().room;
    if (S.round && S.round.id === rid) { if (tries >= 3000 || loops >= 1500) bad(`${gid}: no move found on the server in step ${S.round.step}`); await send(pick(MEMBERS), { type: 'play', do: 'resign' }); if (server.room().room.round) await send(pick(MEMBERS), { type: 'play', do: 'end' }); if (server.room().room.round) await send('ayan', { type: 'round.abandon' }); }
    else hit('server ending ' + gid);
    await waitSeq();
  }
  where = `run ${run} server close`;
  // signing out one device leaves the person present on another
  const extra = (await httpJson(port, 'POST', '/api/device', tok.partner)).j; const code2 = extra && /#join=([^@]+)@/.exec(extra.link); if (!code2) bad('could not make a device link');
  else { const c2 = await httpJson(port, 'POST', '/api/claim', null, { code: code2[1] }); if (c2.code !== 200) bad('a device link did not sign in'); else { await httpJson(port, 'POST', '/api/signout', c2.j.token); const R = server.room().room; if (!O.here(R, 'partner', now)) bad('signing out a second device marked Claire as gone while her first is open'); } }
  for (const m of MEMBERS) live[m].close(); await sleep(30); server.closeAll();
  const saved = JSON.parse(fs.readFileSync(dataFile, 'utf8')); if (JSON.stringify(saved).includes(tok.ayan)) bad('a raw token is stored in the data file');
}

// ---------------- 3. the page, in two browsers ----------------
async function withBrowser(fn) {
  const { chromium } = require('playwright'); const st = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, ''));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': /\.html$/.test(f) ? 'text/html' : /\.js$/.test(f) ? 'text/javascript' : /\.css$/.test(f) ? 'text/css' : /\.webp$/.test(f) ? 'image/webp' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => st.listen(PAGE_PORT, '127.0.0.1', ok)); const browser = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: 'localhost,127.0.0.1' }, args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] });
  try { await fn(browser); } finally { await browser.close(); st.close(); }
}
function browserPlayer(browser) {
  let pages = null, errs = [], playing = false;
  const setup = async (port, tok) => { pages = {}; for (const m of MEMBERS) { const ctx = await browser.newContext({ viewport: { width: 420, height: 860 } }); await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, r => r.abort());
    await ctx.addInitScript(([cfg]) => { localStorage.setItem('kg-universe-v1', cfg); localStorage.setItem('olu-tour-seen', JSON.stringify(Array.from({ length: 60 }, (_, i) => 'x' + i))); }, [JSON.stringify({ server: `http://127.0.0.1:${port}`, token: tok[m], mid: m })]);
    const p = await ctx.newPage(); p.on('pageerror', e => { errs.push(`${m}: ${e.message}`); if (!playing) bad(`page error while the room was ${(where.split(' server ')[1] || where)}`, `${m}: ${e.message}`.slice(0, 160)); }); p.on('dialog', d => d.dismiss().catch(() => {})); await p.goto(`http://127.0.0.1:${PAGE_PORT}/universe.html`); pages[m] = p; } await sleep(800); };
  const close = async () => { if (pages) for (const p of Object.values(pages)) await p.context().close(); pages = null; };
  // one person looks at their table and does one thing: types into a box (if any) and presses a button they're offered
  const turn = async (m, gid, letter) => {
    const p = pages[m]; return p.evaluate(([gid, letter, words, emo, mkr]) => {
      const root = document.querySelector('#table') || document.body; const btns = [...root.querySelectorAll('button[data-do]')].filter(b => !b.disabled && b.offsetParent !== null);
      if (!btns.length) return { did: null };
      const prefer = btns.filter(b => !/resign|end|giveup|skip|finish/.test(b.dataset.do)); const pool = prefer.length && Math.random() < 0.93 ? prefer : btns, b = pool[Math.floor(Math.random() * pool.length)];
      const digits = () => { const d = '0123456789'.split('').sort(() => Math.random() - 0.5); return d.slice(0, 4).join(''); };
      const fill = (inp, k) => { const ph = inp.placeholder || ''; const lt = (root.querySelector('.lg-letters') || {}).textContent || '';
        inp.value = /\d{4}/.test(ph) ? digits() : /\d+ letters/.test(ph) && lt ? lt.toLowerCase().split('').sort(() => Math.random() - 0.5).join('') : /🌙|emoji/i.test(ph) || k === 'cf0' && gid === 'emoji' ? emo[Math.floor(Math.random() * emo.length)] : gid === 'sprint' ? letter + words[Math.floor(Math.random() * words.length)] : Math.random() < 0.5 ? words[Math.floor(Math.random() * words.length)] : mkr + Math.floor(Math.random() * 1e6); inp.dispatchEvent(new Event('input', { bubbles: true })); };
      for (const inp of root.querySelectorAll('input[type=text], input:not([type]), textarea')) if (!inp.value && inp.offsetParent !== null && Math.random() < 0.9) fill(inp, inp.dataset.k || '');
      if (b.dataset.text) { const inp = root.querySelector(`[data-k="${b.dataset.text}"]`) || document.getElementById(b.dataset.text); if (inp) fill(inp, b.dataset.text); }
      if (b.dataset.cfields) for (let j = 0; j < +b.dataset.cfields; j++) { const inp = root.querySelector(`[data-k="cf${j}"]`); if (inp) fill(inp, 'cf' + j); }
      b.click(); return { did: b.dataset.do }; }, [gid, letter, WORDS, EMO, 'mk' + m[0]]);
  };
  async function play(gid, rid, room, getNow, adv) {
    if (!pages) return; hit('browser game ' + gid); let moves = 0, idle = 0; playing = true;
    for (let k = 0; k < 160; k++) { const R = room(); if (!R.round || R.round.id !== rid) break; const m = pick(MEMBERS); errs = []; const seq = R.seq;
      let r; try { r = await turn(m, gid, (R.round.data && R.round.data.letter) || 'a'); } catch (e) { bad('the page could not be driven: ' + e.message.split('\n')[0]); r = { did: null }; } adv(1500); for (let t = 0; t < 40 && room().seq === seq; t++) await sleep(10); await sleep(40);
      for (const e of errs) bad(`page error while playing ${gid}`, e.slice(0, 160));
      if (r.did) { hit(`browser click ${gid}.${r.did}`); if (room().seq !== seq) { moves++; idle = 0; } else idle++; } else idle++;
      if (idle > 30) { bad(`${gid}: in the page, neither person had a button that moved the game on (step ${R.round.step})`); break; }
      // what the page shows must match the room: the person's own secret shows to them, never to the other
      const S = room(); if (S.round && S.round.id === rid) { const o = other(m), sec = S.round.secret || {};
        const txt = await pages[o].evaluate(() => (document.querySelector('#table') || document.body).innerText);
        const hide = [S.round.game === 'twenty' && S.round.data.thinker !== o && sec.thing, S.round.game === 'emoji' && S.round.data.maker !== o && sec.answer, S.round.game === 'scramble' && sec.word, S.round.game === 'meld' && sec.w && sec.w[m]].filter(x => x && x.length > 3);
        const bare = O.GAMES.reduce((t, g) => t.split(g.title.toLowerCase()).join(' '), txt.toLowerCase()); // a game's own name (Emoji Riddle) is not the word
        for (const h of hide) if (S.round.step !== 'done' && new RegExp('\\b' + h.toLowerCase().replace(/[^a-z0-9 ]/g, '.') + '\\b').test(bare)) bad(`${gid}: the page shows ${o} a hidden answer`, h); }
    }
    playing = false; if (room().round && room().round.id === rid) hit('browser unfinished ' + gid); else hit('browser ending ' + gid);
    return moves;
  }
  // between moves: neither page may show a typed text that is still hidden from that person
  async function look(S) { if (!pages || !S.round || S.round.step === 'done') return; const r = S.round;
    for (const m of MEMBERS) { const o = other(m), own = JSON.stringify([r.priv[m], r.drafts[m], S.priv[m]]);
      const hid = [...new Set(leaves([r.secret, r.priv[o]]).filter(x => typeof x === 'string' && /mk[a-z0-9]{3,}/.test(x)))].filter(x => !own.includes(x) && !publicHas(r, x) && !JSON.stringify(S.chat).includes(x));
      if (!hid.length) continue; hit('page secrecy look'); let txt = ''; try { txt = await pages[m].evaluate(() => document.body.innerText); } catch (e) { continue; }
      for (const h of hid) if (txt.includes(h.match(/mk[a-z0-9]+/)[0])) bad(`${r.game}: the page shows ${m} a hidden text in step ${r.step}`, h.slice(0, 30)); } }
  return { setup, close, play, look };
}

// ---------------- run ----------------
(async () => {
  const t0 = Date.now();
  const loop = async bp => { for (let run = FIRST; run < FIRST + RUNS; run++) { seed = SEED0 * 7919 + run; rulesEvening(run); hit('rules evening');
    await serverEvening(run, bp); if (bp) await bp.close(); hit('server evening');
    if (run % 5 === 0) console.error(`… ${run} runs, ${findings.size} kinds of finding, ${Math.round((Date.now() - t0) / 1000)} s`); } };
  if (BROWSER) await withBrowser(browser => loop(browserPlayer(browser))); else await loop(null);
  const keys = Object.keys(count).sort();
  console.log(`\n${RUNS} evenings (runs ${FIRST}–${FIRST + RUNS - 1}, seed ${SEED0}) in ${Math.round((Date.now() - t0) / 1000)} s\n`);
  const sect = (title, re) => { const ks = keys.filter(k => re.test(k)); if (!ks.length) return; console.log(title); console.log('  ' + ks.map(k => `${k.replace(re, '')} ${count[k]}`).join(' · ')); };
  sect('Games started (rules):', /^game /); sect('Natural endings (rules):', /^ending /); sect('Games on the server:', /^server game /); sect('Server endings:', /^server ending /);
  sect('Played in the page:', /^browser game /); sect('Page endings:', /^browser ending /); sect('Room actions:', /^room /);
  console.log('Other: ' + keys.filter(k => !/^(game|ending|server game|server ending|browser game|browser ending|room|move|server move|browser click) /.test(k)).map(k => `${k} ${count[k]}`).join(' · '));
  const moveKinds = keys.filter(k => /^move /.test(k)).length; console.log(`Distinct moves accepted: ${moveKinds} (rules), ${keys.filter(k => /^server move /.test(k)).length} (server), ${keys.filter(k => /^browser click /.test(k)).length} (page)`);
  console.log(`\nFindings: ${findings.size}`); for (const [k, f] of [...findings.entries()].sort((a, b) => b[1].n - a[1].n)) console.log(`  ×${f.n}  ${f.first}`);
  fs.rmSync(TMP, { recursive: true, force: true });
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
