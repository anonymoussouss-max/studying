/* Our Little Universe: the shared room's rules. The server runs apply() for every action and sends each member viewFor().
   Pure functions over plain JSON, so the same file runs in Node (server, tests) and the browser (labels, helpers).
   Privacy: private clues, sealed answers, drafts, notes and temporary round talk leave the server only for the member entitled to them.
   Nothing here touches study records: the room never awards or changes academic progress. */
(function (g) {
  'use strict';
  const CT = typeof module === 'object' && module.exports ? require('./content.js') : g.OLU_CONTENT;
  const AB = typeof module === 'object' && module.exports ? require('./abilities.js') : g.OLU_ABILITIES;
  const GE = typeof module === 'object' && module.exports ? require('./gu-effects.js') : g.OLU_GU;
  const CL = typeof module === 'object' && module.exports ? require('./close.js') : g.OLU_CLOSE;
  const LI = typeof module === 'object' && module.exports ? require('./light.js') : g.OLU_LIGHT;
  const PA = typeof module === 'object' && module.exports ? require('./party.js') : g.OLU_PARTY;
  const TH = typeof module === 'object' && module.exports ? require('./think.js') : g.OLU_THINK;
  const WE = typeof module === 'object' && module.exports ? require('./wheel-engine.js') : g.OLU_WHEEL_ENGINE;
  const { MOODS, CONCRETE, C, FERRY_RULES, GUEST } = CT;
  const GRACE = 60e3, CHAT_KEEP = 2000, APPLIED_KEEP = 4000;
  const E = m => { const e = new Error(m); e.room = 1; throw e; };
  const clone = o => JSON.parse(JSON.stringify(o));
  const imgId = x => typeof x === 'string' && /^[\w-]{16,40}$/.test(x);
  const txt = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n || 500);

  // ---------------- games ----------------
  // kind: play (playful), deep (deeper conversation). solo: may begin or continue with one person present.
  const GAMES = [
    ['wavelength', 'Same Wavelength', 'play', ['us', 'chaos', 'her']], ['dark', 'Draw in the Dark', 'play', ['chaos', 'sleepy']], ['alibi', 'The Alibi', 'play', ['chaos']],
    ['date', 'Build a Date', 'play', ['us', 'stars', 'her']], ['question', 'One Little Question', 'play', ['sleepy', 'us', 'deep', 'her', 'chaos', 'stars']],
    ['constellation', 'Finish the Constellation', 'play', ['stars', 'sleepy']], ['twowin', 'Two Windows, One Sky', 'play', ['stars']], ['radio', 'Midnight Radio', 'play', ['chaos', 'sleepy']],
    ['ferry', 'The Last Ferry', 'play', ['stars', 'chaos']], ['museum', 'Museum of Us', 'play', ['us', 'chaos']], ['halfway', 'Meet Me Halfway', 'play', ['us', 'sleepy', 'her']],
    ['counterfeit', 'The Counterfeit Memory', 'play', ['us', 'chaos']], ['directions', 'Draw From My Directions', 'play', ['chaos', 'stars']], ['postcard', 'Tomorrow’s Postcard', 'play', ['us', 'stars', 'sleepy'], 1],
    ['tribunal', 'The Pavilion Tribunal', 'play', ['chaos']], ['putme', 'Put Me There', 'deep', ['us', 'her']], ['samememory', 'Same Memory, Two Sides', 'deep', ['us', 'deep']],
    ['kci', 'Keep, Change, Invent', 'deep', ['us', 'deep']], ['qtoo', 'A Question I’d Answer Too', 'deep', ['deep', 'her']], ['earlier', 'The Earlier You', 'deep', ['her', 'deep', 'sleepy']],
    ['tuesday', 'An Ordinary Tuesday', 'deep', ['us', 'stars', 'sleepy']], ['bykm', 'Before You Knew Me', 'deep', ['deep', 'her'], 0, 1],
    ['hex', 'Bridge the Stars', 'play', ['stars', 'us', 'deep']], ['ultimate', 'Galaxy Grid', 'play', ['chaos', 'us', 'stars']], ['reversi', 'Eclipse', 'play', ['sleepy', 'us', 'deep']],
    ['comet', 'Comet Run', 'play', ['chaos', 'stars']], ['starlock', 'Starlock', 'play', ['us', 'chaos', 'deep']],
    // quick light games (universe/light.js)
    ['thisthat', 'This or That', 'play', ['chaos', 'us']], ['wyr', 'Would You Rather', 'play', ['chaos', 'us']], ['meld', 'Mind Meld', 'play', ['chaos', 'stars']], ['sprint', 'Category Sprint', 'play', ['chaos']], ['twenty', 'Twenty Questions', 'play', ['sleepy', 'us']], ['rising', 'Rising Numbers', 'play', ['stars', 'sleepy']], ['fib', 'Fib or Fact', 'play', ['chaos', 'us']], ['emoji', 'Emoji Riddle', 'play', ['chaos', 'us']], ['scramble', 'Word of the Day', 'play', ['sleepy', 'stars']],
    // light board games (universe/party.js)
    ['drop4', 'Drop Four', 'play', ['chaos', 'us']], ['boxes', 'Box Claim', 'play', ['chaos', 'sleepy']], ['gallows', 'Letter Gallows', 'play', ['chaos', 'us']], ['memory', 'Twin Memory', 'play', ['sleepy', 'us']], ['fleet', 'Hidden Fleet', 'play', ['chaos', 'stars']],
    // growing closer (universe/close.js)
    ['tides', 'Three Tides', 'deep', ['deep', 'us', 'sleepy'], 0, 1], ['mirror', 'Mind Mirror', 'deep', ['us', 'her', 'chaos']], ['goodnews', 'Good News Relay', 'deep', ['us', 'stars']],
    ['jar', 'Thank-You Jar', 'deep', ['sleepy', 'us', 'her']], ['rtb', 'Rose, Thorn, Bud', 'deep', ['sleepy', 'deep'], 0, 1], ['wish', 'Two Truths and a Wish', 'deep', ['chaos', 'us']],
    ['capsule', 'Time Capsule', 'deep', ['stars', 'deep', 'her']], ['mixtape', 'Mixtape Swap', 'deep', ['us', 'sleepy', 'chaos']], ['values', 'Values Sort', 'deep', ['deep', 'us']],
    ['bingo', 'Bid Bingo', 'deep', ['us', 'her']], ['daily', 'Today’s Little Question', 'deep', ['sleepy', 'us']], ['dream', 'Dream Map', 'deep', ['stars', 'us']],
    ['kind', 'Kind Mirror', 'deep', ['her', 'us', 'deep']], ['lore', 'Universe Rules', 'deep', ['chaos', 'stars']], ['adventure', 'Seven-Minute Adventure', 'deep', ['chaos', 'us']], ['chess', 'Chess', 'play', ['us', 'chaos', 'deep']]
  ].map(([id, title, kind, moods, solo, vulnerable]) => ({ id, title, kind, moods, solo: !!solo, vulnerable: !!vulnerable }));
  const GAME = Object.fromEntries(GAMES.map(x => [x.id, x]));
  GAME.wheelcard = { id: 'wheelcard', title: 'Wheel Game', kind: 'play', moods: ['us', 'chaos', 'deep', 'sleepy', 'stars', 'her'], solo: true, vulnerable: false };
  const rTitle = r => (r && r.wcard && r.wcard.title) || (GAME[r && r.game] && GAME[r.game].title) || 'Wheel Game';
  const rVuln = r => (r && r.wcard) ? r.wcard.content_flag === 'vulnerable' : !!(GAME[r && r.game] && GAME[r.game].vulnerable);
  const ABIL_BY_KEY = Object.fromEntries(AB.map(a => [a.k, a]));
  const SIGNATURE = { 'm11:Sets': 'venn', analyze: 'lynx', 'bayesian-statistics': 'cuttle', 'space-mission-design-and-operations': 'tern', 'approximation-methods': 'moth', 'm11:Basic Mathematics': 'serpent' };

  // ---------------- state ----------------
  function blank() {
    return { v: 1, seq: 0, members: {}, applied: {}, pres: {}, visit: { shared: 0, both: false },
      night: null, prefTarget: null, wheel: null, round: null, parked: null, offer: null, guests: 'none', guestAsk: null, easier: {},
      notes: [], gifts: [], invites: [], sit: null, mems: [], wedges: [], chat: [], chatN: 0, read: {}, priv: {}, keeps: [], reminders: [], lantern: {}, objects: {},
      gu: { earned: [], at: 0 }, claireGu: { n: 0, equip: [], at: 0 }, guMode: {}, tour: null, tourGate: { ready: {}, later: null, open: false }, tourDone: false, days: [], tz: null, watch: null, call: null, aiOk: {}, explained: {}, pages: [], welcomed: {}, comp: {}, ribbons: [], prompts: [], favs: {}, recent: [], carry: null, log: [], music: null, stickers: {}, openWhen: [], meet: { date: null, by: null, at: 0, list: [] }, tzs: {}, songs: [], nightMood: null };
  }
  // music: only a provider name and a validated playlist id ever enter the room; the page builds the player address itself
  const MUSIC_ID = { youtube: /^[A-Za-z0-9_-]{12,64}$/ };
  const musicOk = (p, l) => typeof l === 'string' && !!MUSIC_ID[p] && MUSIC_ID[p].test(l);
  const MUSIC_LEAD = 4000;
  const REACTS = ['❤️', '😂', '🥺', '✨', '👏', '🫶'];
  // "Open when…" letters: sealed until the person they are for decides they need one
  const OPEN_WHEN = ['you’re sad', 'you can’t sleep', 'you miss me', 'you need a laugh', 'you’re stressed', 'you’re proud of yourself', 'it’s raining', 'you’re upset with me', 'you’ve had a long day', 'you need a hug'];
  const ZONE = /^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+){0,2}$|^UTC$/;
  const others = (S, mid) => Object.keys(S.members).filter(m => m !== mid);
  const partnerOf = (S, mid) => others(S, mid)[0] || null;
  const nameOf = (S, mid) => (S.members[mid] && S.members[mid].name) || 'Someone';
  const here = (S, mid, now) => { const p = S.pres[mid]; return !!p && !p.gone && (p.on > 0 || now - (p.last || 0) < GRACE); };
  const bothHere = (S, now) => { const ms = Object.keys(S.members); return ms.length === 2 && ms.every(m => here(S, m, now)); };
  // ----- first shared visit: a ready gate and a six-stop guided tour with practice content only -----
  // Who tries each stop's sample: a role, null (either of you), or 'each' (on your own device, nothing shared).
  const TOUR_WHO = ['partner', 'ayan', null, 'each', 'partner', 'each'], TOUR_N = TOUR_WHO.length;
  const roleMid = (S, role) => Object.keys(S.members).find(m => S.members[m].role === role) || null;
  // a ready signal counts only for this shared visit and while that person is still here (two devices of one person are one identity)
  const readyNow = (S, m, now) => !!S.tourGate && S.tourGate.ready[m] === S.visit.shared && here(S, m, now);
  // ----- days together: a calendar day (in Ayan's time zone) on which you were both in the room at once -----
  const dayOf = (S, now) => new Date(now + (S.tz || 0) * 60000).toISOString().slice(0, 10);
  const dnum = d => Math.round(Date.parse(d + 'T00:00:00Z') / 864e5);
  function markDay(S, now) { if (!S.days) S.days = []; const d = dayOf(S, now); if (S.days[S.days.length - 1] === d || S.days.includes(d)) return false; S.days.push(d); S.days.sort(); if (S.days.length > 800) S.days.splice(0, S.days.length - 800); return true; }
  // a streak forgives one rest day between evenings together; two missed days in a row start a new one
  function together(S, now) { const ds = (S.days || []).map(dnum), today = dnum(dayOf(S, now)); let best = 0, run = 0, prev = null;
    ds.forEach(d => { run = prev != null && d - prev <= 2 ? run + 1 : 1; prev = d; if (run > best) best = run; });
    const last = ds[ds.length - 1], alive = last != null && today - last <= 2;
    return { streak: alive ? run : 0, best, total: ds.length, today: last === today, lastAgo: last == null ? null : today - last }; }
  // AI guests: Kaguya and Iroha may read the chat only while invited AND after every member has agreed; either can withdraw at once
  const aiReads = S => S.guests !== 'none' && Object.keys(S.members || {}).length > 0 && Object.keys(S.members).every(m => S.aiOk && S.aiOk[m]);
  const seated = (S, who) => S.guests === 'both' || S.guests === who;
  const YT_ID = /^[A-Za-z0-9_-]{11}$/;
  const sdpOk = s => typeof s === 'string' && s.length > 20 && s.length < 24000 && /^v=0/.test(s);
  const say = (S, t, now) => { S.log.push({ at: now, t }); if (S.log.length > 40) S.log.splice(0, S.log.length - 40); };

  // presence is driven by the server's live connections; a refresh or a short drop keeps the seat for GRACE
  function presence(S, mid, delta, now, gone) {
    const p = S.pres[mid] = S.pres[mid] || { on: 0, last: 0, gone: null };
    if (delta > 0) { if (p.gone || !here(S, mid, now)) p.since = now; p.gone = null; }
    p.on = Math.max(0, (p.on || 0) + delta); p.last = now; if (gone) { p.gone = p.gone === 'goodnight' ? 'goodnight' : gone; p.on = 0; }
    return tick(S, now);
  }
  // a new shared visit begins when both become present; queued reminders for that visit are delivered once
  function tick(S, now) {
    const b = bothHere(S, now); let changed = false;
    if (b && !S.visit.both) { S.visit.shared++; changed = true;
      S.reminders.forEach(r => { if (r.st === 'queued' && S.visit.shared >= r.visit) { r.st = 'delivered'; r.deliveredAt = now; } });
      (S.gifts || []).forEach(g => { if (g.st === 'queued' && S.visit.shared >= g.visit) { g.st = 'delivered'; g.deliveredAt = now; } }); }
    if (b !== S.visit.both) { S.visit.both = b; changed = true; }
    if (b && markDay(S, now)) changed = true;
    if (!b && S.call && S.call.st !== 'ended') { S.call = { id: S.call.id, by: S.call.by, kind: S.call.kind, st: 'ended', at: S.call.at, endedAt: now, why: 'left' }; changed = true; }
    Object.entries(S.lantern).forEach(([m, l]) => { if (l && l.until <= now) { delete S.lantern[m]; changed = true; } });
    return changed;
  }

  // ---------------- night ----------------
  function countRound(S, r, now) {
    if (!r || r.counted || r.status !== 'done' || (r.solo && !bothHere(S, now))) return;
    r.counted = true; if (!S.night) S.night = { id: 'n' + now, start: now, target: null, done: 0, closing: false, stay: false };
    S.night.done++; S.night.games = (S.night.games || []).concat(rTitle(r)).slice(-30); if (S.night.done === 1) S.evenings = (S.evenings || 0) + 1;
    if (S.night.target && S.night.done >= S.night.target) S.night.closing = true;
    // (13 Dec 2026, idea #72) the rivalry page: a game that names a winner (or ends level) adds to its head-to-head; games without one add nothing
    if (r.data && (Object.prototype.hasOwnProperty.call(r.data, 'winner') || /\bdraw\b/i.test(String(r.data.result || '')))) { const rk = r.wcard ? 'wc:' + r.wcard.id : r.game, R = S.rival = S.rival || {}, g = R[rk] = R[rk] || { w: {}, d: 0, title: rTitle(r) }, w = r.data.winner;
      if (w && S.members[w]) g.w[w] = (g.w[w] || 0) + 1; else g.d = (g.d || 0) + 1; g.last = { at: now, w: w && S.members[w] ? w : null }; }
  }
  // (13 Dec 2026, idea #71) the question of the day: one question per day (from the daily deck), answered on your own time; each answer stays
  // sealed until both of you have answered, then both show. A day only one of you answered is never opened.
  function qodToday(S, now) { const d = dayOf(S, now), a = (CL && CL.P && CL.P.daily) || ['What made you smile today?']; return { d, q: a[(dnum(d) + 7) % a.length] }; }
  const qodBoth = (S, Q) => { const ms = Object.keys(S.members); return ms.length === 2 && ms.every(m => Q && Q.ans && Q.ans[m]); };
  // (13 Dec 2026, idea #73) the Gu banner: stages in the room's order; a Gu "grows" when it is new or its stage moves up
  const GU_RANK = { obtained: 1, learning: 2, proof: 3, proven: 4 };

  // when an evening ends, keep a small summary of it for the 'tonight we…' card
  function closeNight(S, now) { const N = S.night; if (N && N.games && N.games.length) S.lastNight = { id: N.id, start: N.start, end: now, games: N.games.slice(), n: S.evenings || 1 }; }

  // ---------------- rounds ----------------
  function seed(str) { let h = 1779033703; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = h << 13 | h >>> 19; return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
  const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];
  // a game never repeats a prompt until it has shown every one in its list (kept per room, across nights)
  const keyOf = x => typeof x === 'string' ? x : JSON.stringify(x).slice(0, 80);
  // with tonight's tone set to Sweet, games that have a softer list draw from it instead
  function fresh(S, rnd, list) { const sw = S && S.tone === 'sweet' && C.sweet && C.sweet[list], a = sw || C[list], key = sw ? 'sweet.' + list : list; if (!S) return pick(rnd, a); S.seen = S.seen || {}; let used = (S.seen[key] || []).filter(k => a.some(x => keyOf(x) === k));
    if (used.length >= a.length) used = []; const free = a.filter(x => !used.includes(keyOf(x))); const it = pick(rnd, free); S.seen[key] = used.concat(keyOf(it)); return it; }
  const pickN = (rnd, a, n) => { const b = a.slice(), o = []; while (b.length && o.length < n) o.push(b.splice(Math.floor(rnd() * b.length), 1)[0]); return o; };
  function newRound(S, gid, by, now, id, mood) {
    const gm = GAME[gid]; if (!gm) E('unknown game');
    const ms = Object.keys(S.members); const a = by, b = partnerOf(S, by);
    const r = { id, game: gid, mood: mood || gm.moods[0], by, at: now, status: 'active', step: 'play', A: a, B: b, turn: a, data: {}, priv: {}, seal: {}, open: {}, gu: {}, talk: [], drafts: {}, n: 0, counted: false,
      cload: JSON.parse(JSON.stringify({ n: (S.claireGu || {}).n || 0, equip: (S.claireGu || {}).equip || [] })), gmode: GE.mode(S) };
    ms.forEach(m => { r.priv[m] = {}; r.drafts[m] = null; });
    const rnd = seed(id);
    START[gid](r, rnd, S);
    if (!TURNS.has(gid)) r.turn = null; // only games that alternate turns name whose turn it is; the others show who is awaited
    if (MOODS.find(x => x.id === r.mood && x.deep) || gm.id === 'bykm') { r.ask = { votes: {} }; }
    return r;
  }
  const swap = r => { const t = r.A; r.A = r.B; r.B = t; r.turn = r.turn ? r.A : null; };
  // a replacement deal of the same match (redeal, something lighter, a rerolled die) keeps what was already used and the loadout
  const keepGu = (nr, r) => { ['cgu', 'cguLog', 'guUsed', 'guLast', 'moves', 'cload', 'gmode'].forEach(k => { if (r[k] !== undefined) nr[k] = r[k]; }); return nr; };
  const TURNS = new Set(['date', 'constellation', 'tuesday', 'chess', 'twenty', 'fib', 'emoji', 'drop4', 'boxes', 'gallows', 'memory', 'fleet', 'hex', 'ultimate', 'reversi', 'comet', 'starlock']);
  // board games that may be left half-played across visits: "leave your move", answered when the other one is back
  const SLOWTURN = new Set(['chess', 'twenty', 'fib', 'emoji', 'drop4', 'boxes', 'gallows', 'memory', 'fleet', 'hex', 'ultimate', 'reversi', 'comet', 'starlock']);
  // tonight's "quiet evening": the gentle, slow games the wheel chooses from when the room is tired
  const QUIET = new Set(['question', 'constellation', 'twowin', 'radio', 'postcard', 'putme', 'tuesday', 'earlier', 'qtoo', 'reversi', 'memory', 'scramble', 'twenty', 'thisthat', 'wyr', 'meld', 'tides', 'goodnews', 'jar', 'rtb', 'capsule', 'mixtape', 'daily', 'dream', 'kind', 'bykm', 'date', 'halfway', 'samememory', 'kci', 'museum', 'wavelength']);
  const sealPut = (r, key, mid, v) => { (r.seal[key] = r.seal[key] || {})[mid] = v; const ks = Object.keys(r.seal[key]); if (ks.length >= 2) { r.open[key] = r.seal[key]; delete r.seal[key]; return true; } return false; };
  const sealDone = (r, key) => !!r.open[key];

  const START = {
    // the thinking games (universe/think.js): whoever starts plays first; a rematch from the other side gives the first move back
    tides(r, rnd) { CL.start(r, rnd, 'tides', r.at); }, mirror(r, rnd) { CL.start(r, rnd, 'mirror', r.at); }, goodnews(r, rnd) { CL.start(r, rnd, 'goodnews', r.at); }, jar(r, rnd) { CL.start(r, rnd, 'jar', r.at); }, rtb(r, rnd) { CL.start(r, rnd, 'rtb', r.at); }, wish(r, rnd) { CL.start(r, rnd, 'wish', r.at); }, capsule(r, rnd) { CL.start(r, rnd, 'capsule', r.at); }, mixtape(r, rnd) { CL.start(r, rnd, 'mixtape', r.at); }, values(r, rnd) { CL.start(r, rnd, 'values', r.at); }, bingo(r, rnd) { CL.start(r, rnd, 'bingo', r.at); }, daily(r, rnd) { CL.start(r, rnd, 'daily', r.at); }, dream(r, rnd) { CL.start(r, rnd, 'dream', r.at); }, kind(r, rnd) { CL.start(r, rnd, 'kind', r.at); }, lore(r, rnd) { CL.start(r, rnd, 'lore', r.at); }, adventure(r, rnd) { CL.start(r, rnd, 'adventure', r.at); },
    thisthat(r, rnd) { LI.RULES.thisthat.start(r, rnd); }, wyr(r, rnd) { LI.RULES.wyr.start(r, rnd); }, meld(r, rnd) { LI.RULES.meld.start(r, rnd); }, sprint(r, rnd) { LI.RULES.sprint.start(r, rnd); }, twenty(r, rnd) { LI.RULES.twenty.start(r, rnd); }, rising(r, rnd) { LI.RULES.rising.start(r, rnd); }, fib(r, rnd) { LI.RULES.fib.start(r, rnd); }, emoji(r, rnd) { LI.RULES.emoji.start(r, rnd); }, scramble(r, rnd) { LI.RULES.scramble.start(r, rnd); },
    drop4(r, rnd) { PA.RULES.drop4.start(r, rnd); }, boxes(r, rnd) { PA.RULES.boxes.start(r, rnd); }, gallows(r, rnd) { PA.RULES.gallows.start(r, rnd); }, memory(r, rnd) { PA.RULES.memory.start(r, rnd); }, fleet(r, rnd) { PA.RULES.fleet.start(r, rnd); },
    hex(r) { TH.RULES.hex.start(r); }, ultimate(r) { TH.RULES.ultimate.start(r); }, reversi(r) { TH.RULES.reversi.start(r); }, comet(r) { TH.RULES.comet.start(r); }, starlock(r) { TH.RULES.starlock.start(r); },
    wavelength(r, rnd, S) { r.data.scale = fresh(S, rnd, 'scales'); r.priv[r.A].target = Math.round(5 + rnd() * 90); r.step = 'clue'; },
    dark(r, rnd, S) { r.priv[r.A].subject = fresh(S, rnd, 'dark'); r.data.strokes = []; r.data.guesses = []; r.step = 'draw'; },
    alibi(r, rnd, S) { const a = fresh(S, rnd, 'alibi'); r.data.charge = a.charge; r.data.ev = a.ev; r.step = 'plant'; },
    date(r, rnd, S) { r.data.parts = {}; r.data.order = ['place', 'activity', 'treat', 'twist']; r.data.opts = { place: pickN(rnd, C.date.place, 3), activity: pickN(rnd, C.date.activity, 3), treat: pickN(rnd, C.date.treat, 3), twist: pickN(rnd, C.date.twist, 1) };
      if (S.carry && S.carry.cat && GE.mode(S) !== 'classic') { r.data.parts[S.carry.cat] = S.carry.val + ' (carried by Waystation Tern)'; S.carry = null; } },
    question(r, rnd, S) { const m = MOODS.find(x => x.id === r.mood) || MOODS[0]; const own = S.prompts.filter(p => p.mood === m.id).map(p => p.text);
      r.data.q = pick(rnd, m.qs.concat(own)); r.data.alt = CONCRETE[r.data.q] || null; r.data.useAlt = false; r.data.asked = []; },
    constellation(r, rnd, S) { r.data.stars = []; r.data.limit = 8; },
    twowin(r, rnd, S) { const st = []; for (let i = 0; i < 12; i++) st.push([Math.round(8 + rnd() * 84), Math.round(10 + rnd() * 70)]); r.data.n = 12;
      const path = pickN(rnd, [...Array(12).keys()], 6); const shownA = new Set(path.slice(0, 4)), shownB = new Set(path.slice(2));
      [...Array(12).keys()].forEach(i => { if (rnd() < .45) shownA.add(i); if (rnd() < .45) shownB.add(i); });
      r.priv[r.A].sky = { stars: [...shownA].map(i => [i, ...st[i]]), lines: [[path[0], path[1]], [path[1], path[2]], [path[2], path[3]]] };
      r.priv[r.B].lake = { stars: [...shownB].map(i => [i, st[i][0], 100 - st[i][1]]), lines: [[path[2], path[3]], [path[3], path[4]], [path[4], path[5]]] };
      r.data.trace = []; r.secret = { path, st }; },
    radio(r, rnd, S) { const f = pick(rnd, C.radioFormats); r.priv[r.A].words = pickN(rnd, C.radioWords, 3); r.priv[r.A].used = []; r.data.format = f.id; r.data.problem = pick(rnd, f.premises); r.data.own = false; r.step = 'call'; },
    ferry(r, rnd, S) { const p = fresh(S, rnd, 'ferry'), k = C.ferry.indexOf(p); r.data.k = k; r.data.name = p.name; r.data.route = [0]; r.data.rescued = false;
      r.priv[r.A].map = { nodes: p.nodes, edges: p.edges, max: p.max }; r.priv[r.B].pax = { nodes: p.nodes, pax: p.pax, forgot: p.forgot }; },
    museum(r, rnd, S) { r.data.prompt = fresh(S, rnd, 'museum'); r.step = 'object'; },
    halfway(r, rnd, S) { r.data.pair = fresh(S, rnd, 'halfway'); r.data.trail = []; },
    counterfeit(r, rnd, S) { r.data.prompt = fresh(S, rnd, 'counterfeit'); r.data.qs = []; r.step = 'tell'; },
    directions(r, rnd, S) { r.priv[r.A].ref = fresh(S, rnd, 'creatures'); r.data.strokes = []; r.step = 'draw'; },
    postcard(r, rnd, S) { r.data.front = ''; r.data.back = ''; r.step = 'front'; },
    tribunal(r, rnd, S) { const c = fresh(S, rnd, 'tribunalCases'); r.data.case = c.charge; r.data.fact = c.fact; r.data.twist = null; r.secret = { twist: c.twist }; r.data.sides = { [r.A]: 'For', [r.B]: 'Against' }; r.data.args = []; r.data.verdict = ''; r.data.half = false; r.data.ok = {}; r.step = 'open'; },
    putme(r, rnd, S) { r.data.prompt = C.putMeThere; r.data.clues = []; r.data.guesses = []; r.step = 'clues'; },
    samememory(r, rnd, S) { r.data.prompt = fresh(S, rnd, 'sameMemory'); },
    kci(r, rnd, S) { r.step = 'pick'; r.data.guess = {}; r.data.keep = {}; },
    qtoo(r, rnd, S) { r.step = 'write'; r.data.choice = {}; },
    earlier(r, rnd, S) { r.data.age = fresh(S, rnd, 'earlierAges'); r.data.asked = []; },
    tuesday(r, rnd, S) { r.data.details = []; r.step = 'add'; },
    bykm(r, rnd, S) { r.data.cards = pickN(rnd, C.bykmOpen, 3); r.data.card = null; r.data.tone = null; r.data.inv = null; r.step = 'choose'; },
    wheelcard(r, rnd, S) { const c = r.wcard || WE.pickSeeded(rnd, r.wmode || 'playful', { vibe: r.wvibe || 'all', exclude: (S && S.wheelRecent) || [], safeOnly: !!(S && S.nightMood && S.nightMood.mood === 'quiet') }); WE.start(r, rnd, c); },
    chess(r, rnd, S) { r.data.board = chessStart(); r.data.turnColor = 'w'; r.data.helpers = {}; r.data.plies = []; r.data.log = []; r.data.moveNo = 1; r.data.stalemateCalls = {}; r.data.rights = chessRights(); r.data.ep = null; r.data.halfmoves = 0; r.data.positions = [chessKey(chessStart(), 'w', { rights: chessRights(), ep: null })]; r.step = 'choose'; r.turn = r.A; }
  };

  // each handler validates who may act; returns true when the round reached its natural end
  function A_(r, mid) { if (r.A !== mid) E('not your part of this round'); }
  function B_(r, mid) { if (r.B !== mid) E('not your part of this round'); }
  function T_(r, mid) { if (r.turn !== mid) E('not your turn'); }
  const ACT = {
    wheelcard(r, m, a, S) { return WE.act(r, m, a, S, seed); },
    wavelength(r, m, a, S) {
      if (a.do === 'clue' && r.step === 'clue') { A_(r, m); r.data.clue = txt(a.text, 80); r.step = 'place'; return; }
      if (a.do === 'place' && r.step === 'place') { B_(r, m); r.data.marker = clamp(a.v); r.data.target = r.priv[r.A].target; r.step = 'reveal'; return; }
      if (a.do === 'range' && r.step === 'reveal' && r.gu.venn) { const lo = clamp(Math.min(a.lo, a.hi)), hi = clamp(Math.max(a.lo, a.hi)); if (sealPut(r, 'range', m, [lo, hi])) { const [x, y] = [r.open.range[r.A], r.open.range[r.B]]; const o = [Math.max(x[0], y[0]), Math.min(x[1], y[1])]; r.data.overlap = o[0] <= o[1] ? o : null; r.data.pearl = o[0] <= o[1] ? null : Math.round((Math.min(x[1], y[1]) + Math.max(x[0], y[0])) / 2); } return; }
      if (a.do === 'swap' && r.step === 'reveal') { r.n++; swap(r); r.priv[r.A].target = Math.round(5 + seed(r.id + r.n)() * 90); r.priv[r.B] = {}; r.data = { scale: fresh(S, seed(r.id + 's' + r.n), 'scales') }; r.step = 'clue'; delete r.open.range; delete r.gu.venn; return; }
      if (a.do === 'end' && r.step === 'reveal') return true; E('not now'); },
    dark(r, m, a, S) {
      if (a.do === 'stroke' && r.step === 'draw') { A_(r, m); addStroke(r, a); return; }
      if (a.do === 'undo' && r.step === 'draw') { A_(r, m); r.data.strokes.pop(); return; }
      if (a.do === 'guess' && r.step === 'draw') { B_(r, m); r.data.guesses.push(txt(a.text, 60)); r.data.guesses = r.data.guesses.slice(-12); return; }
      if (a.do === 'reveal' && r.step === 'draw') { r.data.subject = r.priv[r.A].subject; r.step = 'reveal'; return; }
      if (a.do === 'swap' && r.step === 'reveal') { r.n++; swap(r); r.priv[r.A] = { subject: fresh(S, seed(r.id + r.n), 'dark') }; r.priv[r.B] = {}; r.data = { strokes: [], guesses: [] }; r.step = 'draw'; delete r.data.peekUntil; return; }
      if (a.do === 'end' && r.step === 'reveal') return true; E('not now'); },
    alibi(r, m, a) {
      if (a.do === 'plant' && r.step === 'plant') { A_(r, m); const i = int(a.i, 0, r.data.ev.length - 1); r.priv[r.A].planted = i; r.step = 'question'; return; }
      if (a.do === 'certify' && r.step === 'question' && r.gu.cuttle && r.data.certified == null) { A_(r, m); const i = int(a.i, 0, r.data.ev.length - 1); if (i === r.priv[r.A].planted) E('a planted card cannot be certified true'); r.data.certified = i; return; }
      if (a.do === 'guess' && r.step === 'question') { B_(r, m); r.data.guess = int(a.i, 0, r.data.ev.length - 1); r.data.planted = r.priv[r.A].planted; r.step = 'reveal'; return; }
      if (a.do === 'end' && r.step === 'reveal') return true; E('not now'); },
    date(r, m, a, S) {
      const next = r.data.order.find(k => !r.data.parts[k]);
      if (a.do === 'choose' && next) { if (next !== 'twist') T_(r, m); r.data.parts[next] = txt(a.text, 120) || (r.data.opts[next] || [])[0]; r.turn = partnerOf(S, m) || m; return; }
      if (a.do === 'carry' && !next && r.gu.tern && a.cat && r.data.parts[a.cat]) { S.carry = { cat: a.cat, val: r.data.parts[a.cat].replace(/ \(carried by Waystation Tern\)$/, '') }; r.data.carried = a.cat; return; }
      if (a.do === 'end' && !next) return true; E('not now'); },
    question(r, m, a) {
      if (a.do === 'wording' && r.gu.moth && r.data.alt) { r.data.useAlt = !!a.alt; return; }
      if (a.do === 'followup') { r.data.asked.push(txt(a.text, 200) || 'Tell me more?'); return; }
      if (a.do === 'swap') { swap(r); return; }
      if (a.do === 'leave') { r.data.left = true; return true; }
      if (a.do === 'end') return true; E('not now'); },
    constellation(r, m, a) {
      if (a.do === 'star' && r.data.stars.length < r.data.limit) { T_(r, m); const s = { x: clamp(a.x), y: clamp(a.y), text: txt(a.text, 200), by: m }; if (!s.text) E('add a sentence with your star'); r.data.stars.push(s); r.turn = r.turn === r.A ? r.B : r.A; if (r.data.stars.length === r.data.limit) r.step = 'name'; return; }
      if (a.do === 'recall' && r.gu.serpent) { r.data.recall = int(a.i, 0, r.data.stars.length - 1); return; }
      if (a.do === 'name' && r.step === 'name') { r.data.ending = txt(a.ending, 300); r.data.name = txt(a.name, 60); if (!r.data.name) E('give it a name'); r.step = 'done'; return true; }
      if (a.do === 'end') return true; E('not now'); },
    twowin(r, m, a) {
      if (a.do === 'tap') { const i = int(a.i, 0, r.data.n - 1); const t = r.data.trace; if (t[t.length - 1] === i) return; t.push(i); if (t.length > 10) t.shift();
        const p = r.secret.path, s = t.slice(-p.length).join(','); if (s === p.join(',') || s === p.slice().reverse().join(',')) { r.data.solved = true; r.data.path = p; r.step = 'done'; } return; }
      if (a.do === 'clear') { r.data.trace = []; return; }
      if (a.do === 'light' && r.gu.lynx && !r.data.lit) { const p = r.secret.path, shown = new Set(((r.priv[m].sky || r.priv[m].lake).stars).map(x => x[0])); const miss = p.find(i => !shown.has(i));
        if (miss == null) E('your chart already shows every star of it'); const st = r.secret.st[miss]; (r.priv[m].sky || r.priv[m].lake).stars.push([miss, st[0], r.priv[m].lake ? 100 - st[1] : st[1]]); r.data.lit = m; return; }
      if (a.do === 'end') return true; E('not now'); },
    radio(r, m, a, S) {
      const fmt = id => C.radioFormats.find(x => x.id === id) || C.radioFormats[0];
      if (a.do === 'format' && r.step === 'call') { const f = fmt(a.f); if (f.id === r.data.format) return; r.data.format = f.id; r.data.fn = (r.data.fn || 0) + 1; if (!r.data.own) r.data.problem = pick(seed(r.id + f.id + r.data.fn), f.premises); return; }
      if (a.do === 'premise' && r.step === 'call') { const f = fmt(r.data.format); r.data.fn = (r.data.fn || 0) + 1; r.data.problem = pick(seed(r.id + 'q' + r.data.fn), f.premises.filter(p => p !== r.data.problem)); r.data.own = false; return; }
      if (a.do === 'problem' && r.step === 'call') { B_(r, m); const t = txt(a.text, 200); if (t) { r.data.problem = t; r.data.own = true; } return; }
      if (a.do === 'used' && r.step === 'call') { A_(r, m); const w = txt(a.w, 30), u = r.priv[r.A].used = r.priv[r.A].used || []; if (r.priv[r.A].words.includes(w)) { const i = u.indexOf(w); if (i < 0) u.push(w); else u.splice(i, 1); } return; }
      if (a.do === 'guess' && r.step === 'call') { B_(r, m); r.data.guess = (Array.isArray(a.words) ? a.words : []).slice(0, 3).map(w => txt(w, 30).toLowerCase()); r.data.words = r.priv[r.A].words; r.data.used = (r.priv[r.A].used || []).slice(); r.data.hits = r.data.words.filter(w => r.data.guess.includes(w)).length; r.step = 'reveal'; return; }
      if (a.do === 'swap' && r.step === 'reveal') { r.n++; swap(r); const f = fmt(r.data.format); r.priv[r.A] = { words: pickN(seed(r.id + r.n), C.radioWords, 3), used: [] }; r.priv[r.B] = {}; r.data = { format: f.id, problem: pick(seed(r.id + 'p' + r.n), f.premises), own: false }; r.step = 'call'; return; }
      if (a.do === 'end' && r.step === 'reveal') return true; E('not now'); },
    ferry(r, m, a) {
      const p = C.ferry[r.data.k];
      if (a.do === 'go') { const to = int(a.to, 0, p.nodes.length - 1), from = r.data.route[r.data.route.length - 1]; if (r.data.route.length > p.max + 1) E('out of fuel; undo or restart');
        if (!p.edges.some(([x, y]) => x === from && y === to)) E('the current does not run that way'); r.data.route.push(to); const v = ferryCheck(r.data.k, r.data.route, r.data.rescued); r.data.ok = v.ok; if (v.ok) r.step = 'done'; return; }
      if (a.do === 'undo') { if (r.data.route.length > 1) r.data.route.pop(); r.data.ok = false; r.step = 'play'; return; }
      if (a.do === 'restart') { r.data.route = [0]; r.data.ok = false; r.step = 'play'; return; }
      if (a.do === 'rescue' && r.gu.tern) { r.data.rescued = true; const v = ferryCheck(r.data.k, r.data.route, true); r.data.ok = v.ok; if (v.ok) r.step = 'done'; return; }
      if (a.do === 'end') return true; E('not now'); },
    museum(r, m, a) {
      if (a.do === 'object' && r.step === 'object') { if (sealPut(r, 'object', m, txt(a.text, 80))) r.step = 'label'; return; }
      if (a.do === 'label' && r.step === 'label') { if (sealPut(r, 'label', m, txt(a.text, 400))) r.step = 'hall'; return; }
      if (a.do === 'end' && r.step === 'hall') return true; E('not now'); },
    halfway(r, m, a) {
      if (a.do === 'word') { const k = 'w' + r.data.trail.length; if (sealPut(r, k, m, txt(a.text, 30).toLowerCase())) { const w = r.open[k], x = w[r.A], y = w[r.B]; r.data.trail.push({ pair: r.data.pair, a: x, b: y }); delete r.open[k]; if (x && x === y) { r.data.match = x; r.step = 'done'; return true; } r.data.pair = [x, y]; } return; }
      if (a.do === 'end') return true; E('not now'); },
    counterfeit(r, m, a) {
      if (a.do === 'tell' && r.step === 'tell') { A_(r, m); r.data.story = txt(a.text, 1500); r.priv[r.A].changed = txt(a.changed, 200); if (!r.priv[r.A].changed) E('note which detail you changed'); r.step = 'ask'; return; }
      if (a.do === 'certify' && r.step === 'ask' && r.gu.cuttle && !r.data.certified) { A_(r, m); r.data.certified = txt(a.text, 200); return; }
      if (a.do === 'ask' && r.step === 'ask') { B_(r, m); if (r.data.qs.length >= 2) E('two questions only'); r.data.qs.push({ q: txt(a.text, 200), ans: '' }); return; }
      if (a.do === 'answer' && r.step === 'ask') { A_(r, m); const q = r.data.qs[int(a.i, 0, 1)]; if (q) q.ans = txt(a.text, 300); return; }
      if (a.do === 'guess' && r.step === 'ask') { B_(r, m); r.data.guess = txt(a.text, 200); r.data.changed = r.priv[r.A].changed; r.step = 'reveal'; return; }
      if (a.do === 'end' && r.step === 'reveal') return true; E('not now'); },
    directions(r, m, a, S) {
      if (a.do === 'stroke' && r.step === 'draw') { B_(r, m); addStroke(r, a); return; }
      if (a.do === 'undo' && r.step === 'draw') { B_(r, m); r.data.strokes.pop(); return; }
      if (a.do === 'reveal' && r.step === 'draw') { r.data.ref = r.priv[r.A].ref; r.step = 'reveal'; return; }
      if (a.do === 'name' && r.step === 'reveal') { r.data.named = txt(a.text, 60); return; }
      if (a.do === 'swap' && r.step === 'reveal') { r.n++; swap(r); r.priv[r.A] = { ref: fresh(S, seed(r.id + r.n), 'creatures') }; r.priv[r.B] = {}; r.data = { strokes: [] }; r.step = 'draw'; return; }
      if (a.do === 'end' && r.step === 'reveal') return true; E('not now'); },
    postcard(r, m, a) {
      if (a.do === 'front' && r.step === 'front') { r.data.front = txt(a.text, 300); r.data.frontBy = m; r.step = 'back'; return; }
      if (a.do === 'back' && r.step === 'back') { if (m === r.data.frontBy) E('the other half is for your partner'); r.data.back = txt(a.text, 300); r.data.backBy = m; r.step = 'turn'; return; }
      if (a.do === 'turn' && r.step === 'turn') { r.step = 'done'; return true; }
      if (a.do === 'end') return true; E('not now'); },
    tribunal(r, m, a, S) {
      if (S.guests !== 'both') E('the Tribunal needs Kaguya and Iroha on their cushions');
      if (a.do === 'argue') { const t = txt(a.text, 300); if (!t) E('say something first'); r.data.args.push({ by: m, side: r.data.sides[m], text: t, half: !!r.data.half }); if (r.step === 'open') r.step = 'argue'; return; }
      if ((a.do === 'twist' || a.do === 'switch') && r.data.half) return; // a second tap, or both at once
      if (a.do === 'twist' || a.do === 'switch') { r.data.half = true; r.data.twist = (r.secret && r.secret.twist) || null; const s = r.data.sides; r.data.sides = { [r.A]: s[r.B], [r.B]: s[r.A] }; r.step = 'closing'; return; }
      if (a.do === 'verdict') { if (!r.data.half) E('hear Exhibit B first'); r.step = 'verdict'; r.data.verdict = txt(a.text, 400); r.data.ok = {}; return; }
      if (a.do === 'agree' && r.data.verdict) { r.data.ok[m] = true; if (Object.keys(r.data.ok).length >= 2) { r.step = 'done'; return true; } return; }
      if (a.do === 'end') return true; E('not now'); },
    putme(r, m, a) {
      if (a.do === 'clue' && r.step === 'clues') { A_(r, m); if (r.data.clues.length >= 3) E('three clues'); r.data.clues.push(txt(a.text, 160)); if (r.data.clues.length === 3) r.step = 'guess'; return; }
      if (a.do === 'guess' && (r.step === 'guess' || r.step === 'clues')) { B_(r, m); r.data.guesses.push(txt(a.text, 160)); return; }
      if (a.do === 'why') { A_(r, m); r.data.why = txt(a.text, 800); r.step = 'told'; return; }
      if (a.do === 'swap') { swap(r); r.data.clues = []; r.data.guesses = []; delete r.data.why; r.step = 'clues'; return; }
      if (a.do === 'end') return true; E('not now'); },
    samememory(r, m, a) {
      if (a.do === 'answer') { sealPut(r, 'memory', m, txt(a.text, 800)); return; }
      if (a.do === 'end') return true; E('not now'); },
    kci(r, m, a) {
      if (a.do === 'pick' && r.step === 'pick') { const cat = ['keep', 'change', 'invent'].includes(a.cat) ? a.cat : E('keep, change or invent'); if (sealPut(r, 'pick', m, { cat, idea: txt(a.idea, 300) })) r.step = 'guess'; return; }
      if (a.do === 'guess' && r.step === 'guess') { r.data.guess[m] = ['keep', 'change', 'invent'].includes(a.cat) ? a.cat : null; if (Object.keys(r.data.guess).length >= 2) r.step = 'reveal'; return; }
      if (a.do === 'keep' && r.step === 'reveal') { r.data.keep[m] = a.which; return; }
      if (a.do === 'end') return true; E('not now'); },
    qtoo(r, m, a) {
      if (a.do === 'write' && r.step === 'write') { if (sealPut(r, 'q', m, { topic: txt(a.topic, 60), q: txt(a.q, 300) })) r.step = 'topics'; return; }
      if (a.do === 'choose' && r.step === 'topics') { const c = ['open', 'trade', 'pass'].includes(a.c) ? a.c : E('open, trade or pass'); r.data.choice[m] = c; return; }
      if (a.do === 'end') return true; E('not now'); },
    earlier(r, m, a) {
      if (a.do === 'age') { A_(r, m); r.data.age = int(a.age, 3, 25); return; }
      if (a.do === 'ask') { B_(r, m); r.data.asked.push(txt(a.text, 200)); return; }
      if (a.do === 'swap') { swap(r); r.data.asked = []; return; }
      if (a.do === 'end') return true; E('not now'); },
    tuesday(r, m, a) {
      if (a.do === 'detail' && r.step === 'add') { T_(r, m); r.data.details.push({ by: m, text: txt(a.text, 200) }); r.turn = r.turn === r.A ? r.B : r.A; return; }
      if (a.do === 'finish' && r.step === 'add') { if (r.data.details.length < 2) E('add a few details first'); r.step = 'guess'; return; }
      if (a.do === 'guess' && r.step === 'guess') { if (sealPut(r, 'want', m, int(a.i, 0, r.data.details.length - 1))) r.step = 'reveal'; return; }
      if (a.do === 'end') return true; E('not now'); },
    tides(r, m, a, S, now) { return CL.act('tides', r, m, a, S, now); },
    mirror(r, m, a, S, now) { return CL.act('mirror', r, m, a, S, now); },
    goodnews(r, m, a, S, now) { return CL.act('goodnews', r, m, a, S, now); },
    jar(r, m, a, S, now) { return CL.act('jar', r, m, a, S, now); },
    rtb(r, m, a, S, now) { return CL.act('rtb', r, m, a, S, now); },
    wish(r, m, a, S, now) { return CL.act('wish', r, m, a, S, now); },
    capsule(r, m, a, S, now) { return CL.act('capsule', r, m, a, S, now); },
    mixtape(r, m, a, S, now) { return CL.act('mixtape', r, m, a, S, now); },
    values(r, m, a, S, now) { return CL.act('values', r, m, a, S, now); },
    bingo(r, m, a, S, now) { return CL.act('bingo', r, m, a, S, now); },
    daily(r, m, a, S, now) { return CL.act('daily', r, m, a, S, now); },
    dream(r, m, a, S, now) { return CL.act('dream', r, m, a, S, now); },
    kind(r, m, a, S, now) { return CL.act('kind', r, m, a, S, now); },
    lore(r, m, a, S, now) { return CL.act('lore', r, m, a, S, now); },
    adventure(r, m, a, S, now) { return CL.act('adventure', r, m, a, S, now); },
    thisthat(r, m, a, S) { return LI.RULES.thisthat.act(r, m, a, x => nameOf(S, x)); },
    wyr(r, m, a, S) { return LI.RULES.wyr.act(r, m, a, x => nameOf(S, x)); },
    meld(r, m, a, S) { return LI.RULES.meld.act(r, m, a, x => nameOf(S, x)); },
    sprint(r, m, a, S) { return LI.RULES.sprint.act(r, m, a, x => nameOf(S, x)); },
    twenty(r, m, a, S) { return LI.RULES.twenty.act(r, m, a, x => nameOf(S, x)); },
    rising(r, m, a, S) { return LI.RULES.rising.act(r, m, a, x => nameOf(S, x)); },
    fib(r, m, a, S) { return LI.RULES.fib.act(r, m, a, x => nameOf(S, x)); },
    emoji(r, m, a, S) { return LI.RULES.emoji.act(r, m, a, x => nameOf(S, x)); },
    scramble(r, m, a, S) { return LI.RULES.scramble.act(r, m, a, x => nameOf(S, x)); },
    drop4(r, m, a, S) { return PA.RULES.drop4.act(r, m, a, x => nameOf(S, x)); },
    boxes(r, m, a, S) { return PA.RULES.boxes.act(r, m, a, x => nameOf(S, x)); },
    gallows(r, m, a, S) { return PA.RULES.gallows.act(r, m, a, x => nameOf(S, x)); },
    memory(r, m, a, S) { return PA.RULES.memory.act(r, m, a, x => nameOf(S, x)); },
    fleet(r, m, a, S) { return PA.RULES.fleet.act(r, m, a, x => nameOf(S, x)); },
    hex(r, m, a, S) { return TH.RULES.hex.act(r, m, a, x => nameOf(S, x)); }, ultimate(r, m, a, S) { return TH.RULES.ultimate.act(r, m, a, x => nameOf(S, x)); },
    reversi(r, m, a, S) { return TH.RULES.reversi.act(r, m, a, x => nameOf(S, x)); }, comet(r, m, a, S) { return TH.RULES.comet.act(r, m, a, x => nameOf(S, x)); },
    starlock(r, m, a, S) { return TH.RULES.starlock.act(r, m, a, x => nameOf(S, x)); },
    chess(r, m, a, S) {
      if (a.do === 'helper' && r.step === 'choose') { if (a.who !== 'kaguya' && a.who !== 'iroha') E('pick Kaguya or Iroha'); r.data.helpers[m] = a.who; if (Object.keys(r.data.helpers).length >= Object.keys(S.members).length) { r.step = 'play'; r.data.log.push({ n: 1, text: 'White to move. Helpers: ' + nameOf(S, r.A) + ' with ' + (r.data.helpers[r.A] === 'iroha' ? 'Iroha' : 'Kaguya') + ', ' + nameOf(S, r.B) + ' with ' + (r.data.helpers[r.B] === 'iroha' ? 'Iroha' : 'Kaguya') + '.' }); } return; }
      if (a.do === 'move' && r.step === 'play') { T_(r, m); const from = String(a.from || '').toLowerCase(), to = String(a.to || '').toLowerCase(); if (!/^[a-h][1-8]$/.test(from) || !/^[a-h][1-8]$/.test(to)) E('bad square'); const opts = { rights: r.data.rights, ep: r.data.ep }; const res = chessMove(r.data.board, from, to, a.promo, opts); if (res === null) E('that move does not work'); const plyNo = r.data.moveNo; r.data.board = res.board; r.data.rights = res.rights; r.data.ep = res.epNext; r.data.halfmoves = res.piece === 'p' || res.captured ? 0 : (r.data.halfmoves || 0) + 1; if (r.data.turnColor === 'w') r.data.moveNo++; const opp = r.data.turnColor === 'w' ? 'b' : 'w'; r.data.turnColor = opp; r.turn = (m === r.A ? r.B : r.A); const nOpts = { rights: r.data.rights, ep: r.data.ep }; const st = chessStatus(r.data.board, opp, nOpts); const key = chessKey(r.data.board, opp, nOpts); r.data.positions = (r.data.positions || []).concat(key).slice(-120); const rep = r.data.positions.filter(k => k === key).length; const san = chessSan(from, to, res, st === 'checkmate' ? '#' : st === 'check' ? '+' : ''); r.data.plies.push({ ply: r.data.plies.length + 1, by: m, color: res.color, from: from, to: to, san: san, promo: a.promo || null, castle: res.castle || null, ep: res.ep, captured: res.captured || null }); r.data.log.push({ n: plyNo, text: san + (res.captured ? ' (captured)' : '') + (st === 'check' ? ' - check' : '') }); if (st === 'checkmate') { r.data.result = (opp === 'w' ? 'Black wins by checkmate' : 'White wins by checkmate'); r.data.winner = (opp === 'w' ? r.B : r.A); r.data.log[r.data.log.length - 1].text = san + ' - checkmate. ' + r.data.result + '.'; r.step = 'done'; r.turn = null; return; } const draw = st === 'stalemate' ? 'Draw by stalemate' : r.data.halfmoves >= 100 ? 'Draw by the fifty-move rule' : rep >= 3 ? 'Draw by repetition' : chessBare(r.data.board) ? 'Draw: not enough pieces to mate' : null; if (draw) { r.data.result = draw; r.data.log.push({ n: plyNo, text: draw + '.' }); r.step = 'done'; r.turn = null; return; } return; }
      if (a.do === 'resign' && r.step === 'play') { r.data.result = nameOf(S, m) + ' resigns'; r.data.winner = (m === r.A ? r.B : r.A); r.data.log.push({ n: r.data.moveNo, text: nameOf(S, m) + ' resigns. ' + nameOf(S, r.data.winner) + ' wins.' }); r.step = 'done'; return true; }
      if (a.do === 'offerdraw' && r.step === 'play') { r.data.drawOffer = m; return; }
      if (a.do === 'acceptdraw' && r.step === 'play' && r.data.drawOffer && r.data.drawOffer !== m) { r.data.result = 'Draw by agreement'; r.data.log.push({ n: r.data.moveNo, text: nameOf(S, m) + ' accepts the draw.' }); r.step = 'done'; return true; }
      if (a.do === 'declinedraw' && r.step === 'play') { delete r.data.drawOffer; return; }
      if (a.do === 'callstalemate' && r.step === 'play') { const opp = r.data.turnColor === 'w' ? 'b' : 'w'; if (chessStatus(r.data.board, opp, { rights: r.data.rights, ep: r.data.ep }) === 'stalemate') { r.data.result = 'Draw by stalemate'; r.data.log.push({ n: r.data.moveNo, text: nameOf(S, m) + ' calls stalemate. Draw.' }); r.step = 'done'; r.turn = null; return; } E('not stalemate - the game goes on'); }
      if (a.do === 'end' && r.step === 'done') return true; E('not now'); },
    bykm(r, m, a, S, now) {
      if (a.do === 'card' && r.step === 'choose') { r.teller = m; r.data.card = a.own ? txt(a.own, 300) : r.data.cards[int(a.i, 0, r.data.cards.length - 1)]; r.data.tone = C.bykmTone.includes(a.tone) ? a.tone : null; r.data.inv = C.bykmInvite.includes(a.inv) ? a.inv : null; r.step = 'story'; return; }
      if (a.do === 'invite' && r.step === 'story') { if (m !== r.teller) E('the storyteller chooses'); r.data.inv = C.bykmInvite.includes(a.inv) ? a.inv : null; return; }
      if (a.do === 'told' && r.step === 'story') { if (m !== r.teller) E('the storyteller says when they are done'); r.step = 'heard'; return; }
      if (a.do === 'reply' && (r.step === 'story' || r.step === 'heard')) { if (m === r.teller) E('the listener replies'); r.data.reply = C.bykmReply[int(a.i, 0, C.bykmReply.length - 1)]; return; }
      // pass: nothing has been shared; a fresh set of cards, anyone may tell. switch: the other person tells next.
      if ((a.do === 'pass' && (r.step === 'choose' || r.step === 'story')) || (a.do === 'switch' && r.step === 'heard')) { r.n++; const prev = r.teller; r.data = { cards: pickN(seed(r.id + 'c' + r.n), C.bykmOpen, 3), card: null, tone: null, inv: null, next: a.do === 'switch' ? partnerOf(S, prev) : null }; r.teller = null; r.step = 'choose'; return; }
      if (a.do === 'sit' && r.gu.serpent) { r.data.sit = { by: m, at: now }; return; }
      if (a.do === 'hold' && r.gu.tern) { if (m !== r.teller) E('only the speaker can hold their question'); S.priv[m] = Object.assign({}, S.priv[m], { held: r.data.card }); return; }
      if (a.do === 'end' || a.do === 'away') return true; E('not now'); }
  };
  const clamp = v => Math.max(0, Math.min(100, Math.round(+v || 0)));
  const int = (v, lo, hi) => { const n = Math.round(+v); if (!Number.isFinite(n) || n < lo || n > hi) E('out of range'); return n; };
  function addStroke(r, a) { const pts = (Array.isArray(a.pts) ? a.pts : []).slice(0, 400).map(p => [clamp(p[0]), clamp(p[1])]); if (pts.length < 1) return; r.data.strokes.push({ c: /^#[0-9a-f]{6}$/i.test(a.c || '') ? a.c : '#3b2a20', w: Math.max(1, Math.min(8, +a.w || 2)), pts }); if (r.data.strokes.length > 400) r.data.strokes.shift(); }

  // ===== Chess =====
  // Full rules: castling, en passant, promotion, and the draw rules (stalemate, fifty moves, repetition, bare kings).
  const CHESS_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const CHESS_NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
  function chessStart() { const b = Array.from({ length: 8 }, () => Array(8).fill(null)); const back = ['r','n','b','q','k','b','n','r']; for (let i = 0; i < 8; i++) { b[0][i] = { t: back[i], c: 'b' }; b[1][i] = { t: 'p', c: 'b' }; b[6][i] = { t: 'p', c: 'w' }; b[7][i] = { t: back[i], c: 'w' }; } return b; }
  function chessSq(s) { return [8 - parseInt(s[1], 10), s.charCodeAt(0) - 97]; }
  function chessName(x) { return String.fromCharCode(97 + x[1]) + (8 - x[0]); }
  function chessRights() { return { w: { k: true, q: true }, b: { k: true, q: true } }; }
  function chessMovesFrom(board, r, c, forAttack) {
    const p = board[r][c]; if (!p) return []; const out = [];
    const add = (rr, cc) => { if (rr < 0 || rr > 7 || cc < 0 || cc > 7) return false; const q = board[rr][cc]; if (!q) { out.push([rr, cc]); return true; } if (q.c !== p.c) out.push([rr, cc]); return false; }; // a knight or king never lands on its own side
    if (p.t === 'p') { const dir = p.c === 'w' ? -1 : 1; const startRow = p.c === 'w' ? 6 : 1;
      if (!forAttack) { const r1 = r + dir; if (r1 >= 0 && r1 <= 7 && !board[r1][c]) { out.push([r1, c]); const r2 = r + 2 * dir; if (r === startRow && !board[r2][c]) out.push([r2, c]); } for (const dc of [-1, 1]) { const rr = r + dir, cc = c + dc; if (rr >= 0 && rr <= 7 && cc >= 0 && cc <= 7 && board[rr][cc] && board[rr][cc].c !== p.c) out.push([rr, cc]); } }
      else { for (const dc of [-1, 1]) { const rr = r + dir, cc = c + dc; if (rr >= 0 && rr <= 7 && cc >= 0 && cc <= 7) out.push([rr, cc]); } }
      return out; }
    if (p.t === 'n') { for (const d of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) add(r + d[0], c + d[1]); return out; }
    if (p.t === 'k') { for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (dr || dc) add(r + dr, c + dc); } return out; }
    const dirs = []; if (p.t === 'b' || p.t === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]); if (p.t === 'r' || p.t === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
    for (const d of dirs) { let rr = r + d[0], cc = c + d[1]; while (rr >= 0 && rr <= 7 && cc >= 0 && cc <= 7) { const q = board[rr][cc]; if (!q) out.push([rr, cc]); else { if (q.c !== p.c) out.push([rr, cc]); break; } rr += d[0]; cc += d[1]; } }
    return out; }
  function chessFindKing(board, color) { for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = board[r][c]; if (p && p.t === 'k' && p.c === color) return [r, c]; } return null; }
  function chessAttacked(board, r, c, byColor) { for (let rr = 0; rr < 8; rr++) for (let cc = 0; cc < 8; cc++) { const p = board[rr][cc]; if (p && p.c === byColor && chessMovesFrom(board, rr, cc, true).some(x => x[0] === r && x[1] === c)) return true; } return false; }
  function chessInCheck(board, color) { const k = chessFindKing(board, color); return k ? chessAttacked(board, k[0], k[1], color === 'w' ? 'b' : 'w') : false; }
  function chessSame(m, r, c) { return m.from[0] === r[0] && m.from[1] === r[1] && m.to[0] === c[0] && m.to[1] === c[1]; }
  // Every legal move as { from: [r,c], to: [r,c], castle: 'k'|'q'|null, ep: bool }. Takes the rights and en passant square from the round.
  function chessLegal(board, color, opts) {
    opts = opts || {}; const rights = opts.rights || { w: {}, b: {} };
    const ep = opts.ep ? (typeof opts.ep === 'string' ? chessSq(opts.ep) : opts.ep) : null;
    const other = color === 'w' ? 'b' : 'w', moves = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = board[r][c]; if (!p || p.c !== color) continue;
      for (const t of chessMovesFrom(board, r, c, false)) {
        const cap = board[t[0]][t[1]]; if (cap && cap.t === 'k') continue;
        const nb = board.map(row => row.slice()); nb[t[0]][t[1]] = p; nb[r][c] = null;
        if (chessInCheck(nb, color)) continue;
        moves.push({ from: [r, c], to: t, castle: null, ep: false });
      }
    }
    const home = color === 'w' ? 7 : 0, rk = rights[color] || {};
    if (board[home][4] && board[home][4].t === 'k' && board[home][4].c === color && !chessInCheck(board, color)) {
      const rookAt = cc => { const q = board[home][cc]; return !!(q && q.t === 'r' && q.c === color); };
      if (rk.k && rookAt(7) && !board[home][5] && !board[home][6] && !chessAttacked(board, home, 5, other) && !chessAttacked(board, home, 6, other)) moves.push({ from: [home, 4], to: [home, 6], castle: 'k', ep: false });
      if (rk.q && rookAt(0) && !board[home][1] && !board[home][2] && !board[home][3] && !chessAttacked(board, home, 3, other) && !chessAttacked(board, home, 2, other)) moves.push({ from: [home, 4], to: [home, 2], castle: 'q', ep: false });
    }
    if (ep) { const pr = ep[0] + (color === 'w' ? 1 : -1);
      for (const dc of [-1, 1]) { const cc = ep[1] + dc; if (cc < 0 || cc > 7 || pr < 0 || pr > 7) continue;
        const q = board[pr][cc]; if (!q || q.t !== 'p' || q.c !== color) continue;
        const victim = board[pr][ep[1]]; if (!victim || victim.t !== 'p' || victim.c === color) continue;
        const nb = board.map(row => row.slice()); nb[pr][cc] = null; nb[pr][ep[1]] = null; nb[ep[0]][ep[1]] = q;
        if (!chessInCheck(nb, color)) moves.push({ from: [pr, cc], to: ep, castle: null, ep: true });
      } }
    return moves;
  }
  function chessApply(board, move, promo) {
    const nb = board.map(row => row.slice()); const [fr, fc] = move.from, [tr, tc] = move.to;
    const piece = nb[fr][fc]; let captured = nb[tr][tc];
    nb[tr][tc] = piece; nb[fr][fc] = null;
    if (move.castle) { const home = fr, from = move.castle === 'k' ? 7 : 0, to = move.castle === 'k' ? 5 : 3; nb[home][to] = nb[home][from]; nb[home][from] = null; captured = null; }
    if (move.ep) { captured = nb[fr][tc]; nb[fr][tc] = null; }
    let pUsed = null;
    if (piece.t === 'p' && (tr === 0 || tr === 7)) { pUsed = ['q','r','b','n'].includes(promo) ? promo : 'q'; nb[tr][tc] = { t: pUsed, c: piece.c }; }
    return { board: nb, piece: piece.t, color: piece.c, captured: captured ? captured.t : null, promo: pUsed, castle: move.castle || null, ep: !!move.ep };
  }
  // The castling rights after a move: a king or rook that moves loses its side; a rook taken on its home square loses the other side.
  function chessNextRights(board, move, rights) {
    const out = { w: { k: !!(rights.w || {}).k, q: !!(rights.w || {}).q }, b: { k: !!(rights.b || {}).k, q: !!(rights.b || {}).q } };
    const [fr, fc] = move.from, [tr, tc] = move.to, p = board[fr][fc]; if (!p) return out;
    if (p.t === 'k') { out[p.c] = { k: false, q: false }; }
    if (p.t === 'r') { const home = p.c === 'w' ? 7 : 0; if (fr === home && fc === 0) out[p.c].q = false; if (fr === home && fc === 7) out[p.c].k = false; }
    const cap = board[tr][tc];
    if (cap && cap.t === 'r') { const home = cap.c === 'w' ? 7 : 0; if (tr === home && tc === 0) out[cap.c].q = false; if (tr === home && tc === 7) out[cap.c].k = false; }
    return out;
  }
  function chessMove(board, from, to, promo, opts) {
    const fr = chessSq(from), tc2 = chessSq(to); const piece = board[fr[0]][fr[1]];
    if (!piece) return null;
    const move = chessLegal(board, piece.c, opts).find(m => chessSame(m, fr, tc2));
    if (!move) return null;
    const res = chessApply(board, move, promo);
    res.move = move;
    res.rights = chessNextRights(board, move, (opts || {}).rights || chessRights());
    res.epNext = piece.t === 'p' && Math.abs(move.from[0] - move.to[0]) === 2 ? chessName([(move.from[0] + move.to[0]) / 2, move.from[1]]) : null;
    return res;
  }
  function chessStatus(board, color, opts) { const n = chessLegal(board, color, opts).length; const chk = chessInCheck(board, color); if (!n) return chk ? 'checkmate' : 'stalemate'; return chk ? 'check' : 'normal'; }
  // Bare kings, one minor piece, or two bishops on the same colour: nobody can mate.
  function chessBare(board) {
    const rest = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = board[r][c]; if (p && p.t !== 'k') rest.push({ p, r, c }); }
    if (!rest.length) return true;
    if (rest.length === 1 && (rest[0].p.t === 'b' || rest[0].p.t === 'n')) return true;
    if (rest.length === 2 && rest[0].p.t === 'b' && rest[1].p.t === 'b' && rest[0].p.c !== rest[1].p.c) return (rest[0].r + rest[0].c) % 2 === (rest[1].r + rest[1].c) % 2;
    return false;
  }
  // A position key for threefold repetition: pieces, side to move, castling rights, en passant square.
  function chessKey(board, turn, opts) {
    opts = opts || {}; const rights = opts.rights || { w: {}, b: {} };
    const rows = board.map(row => row.map(p => p ? (p.c === 'w' ? p.t.toUpperCase() : p.t) : '.').join('')).join('/');
    const flags = ['w','b'].map(c => ((rights[c] || {}).k ? 'K' : '') + ((rights[c] || {}).q ? 'Q' : '')).join('');
    return rows + ' ' + turn + ' ' + flags + ' ' + (opts.ep || '-');
  }
  function chessSan(from, to, res, suffix) {
    let s;
    if (res.castle) s = res.castle === 'k' ? 'O-O' : 'O-O-O';
    else if (res.piece === 'p') s = (from[0] !== to[0] ? from[0] + 'x' : '') + to + (res.promo ? '=' + res.promo.toUpperCase() : '');
    else { const names = { n: 'N', b: 'B', r: 'R', q: 'Q', k: 'K' }; s = (names[res.piece] || 'P') + (res.captured ? 'x' : '') + to; }
    return s + (suffix || '');
  }
  // A helper's advice. It speaks clearly when something matters: check, a free big piece, or mate.
  // On other turns it only sometimes names a move, and it never promises the move is safe.
  function chessTip(board, color, who, opts) {
    const helper = who === 'iroha' ? 'iroha' : 'kaguya', name = helper === 'iroha' ? 'Iroha' : 'Kaguya';
    const legal = chessLegal(board, color, opts), other = color === 'w' ? 'b' : 'w';
    if (!legal.length) return { who: helper, name, text: name + ': “The board has no legal move left. We are done here.”', from: null, to: null };
    const after = mv => chessApply(board, mv, 'q').board;
    const mate = legal.find(mv => { const nb = after(mv); return chessInCheck(nb, other) && !chessLegal(nb, other).length; });
    const gain = mv => { const t = board[mv.to[0]][mv.to[1]]; if (!t) return mv.ep ? 1 : 0; return t.c === color ? 0 : CHESS_VALUE[t.t]; };
    const grab = legal.slice().sort((x, y) => gain(y) - gain(x))[0];
    const chk = legal.find(mv => chessInCheck(after(mv), other));
    const inChk = chessInCheck(board, color), big = gain(grab) >= 5;
    const key = chessKey(board, color, opts);
    let seed = 0; for (let i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
    const speaks = !!(mate || inChk || big) || seed % 3 === 0;
    if (!speaks) {
      const quiet = helper === 'iroha'
        ? ['Iroha studies the pieces. “Make the move you can explain afterwards.”', 'Iroha: “No hurry. Pick a piece you trust and look at where it can go.”', 'Iroha: “I have an opinion. Earn it yourself this time.”']
        : ['Kaguya sips her tea. “I could tell you. But where is the fun in that?”', 'Kaguya taps a square and says nothing, smiling.', '“Figure this one out,” Kaguya says. “I believe in you. Mostly.”'];
      return { who: helper, name, text: quiet[seed % quiet.length], from: null, to: null };
    }
    // When it does speak, it picks a sensible move: captures, checks, castling, and quiet development.
    const score = mv => { const t = board[mv.from[0]][mv.from[1]]; let n = gain(mv) * 4;
      if (chessInCheck(after(mv), other)) n += 3;
      if (mv.castle) n += 2;
      if ((t.t === 'n' || t.t === 'b') && mv.from[0] === (t.c === 'w' ? 7 : 0)) n += 2;
      if (t.t === 'p' && (mv.to[1] === 3 || mv.to[1] === 4)) n += 1.5;
      if (t.t === 'p' && (mv.from[1] === 0 || mv.from[1] === 7)) n -= 1;
      if (t.t === 'r' || t.t === 'k') n -= 1;
      n += (3.5 - Math.abs(mv.to[1] - 3.5)) * 0.3;
      const pr = mv.to[0] + (t.c === 'w' ? -1 : 1);
      if (pr >= 0 && pr <= 7) for (const dc of [-1, 1]) { const c2 = mv.to[1] + dc; const q = c2 >= 0 && c2 <= 7 ? board[pr][c2] : null; if (q && q.t === 'p' && q.c === other) n -= 1.2; }
      return n; };
    const pick = mate || legal.slice().sort((x, y) => score(y) - score(x))[0];
    const from = chessName(pick.from), to = chessName(pick.to), took = board[pick.to[0]][pick.to[1]];
    const givesChk = chessInCheck(after(pick), other);
    let text;
    if (inChk) text = helper === 'iroha' ? 'Your king is in check. ' + from + '-' + to + ' gets it out.' : 'Careful, your king is in check. ' + from + '-' + to + ' gets you out.';
    else if (mate) text = helper === 'iroha' ? 'There it is: ' + from + '-' + to + ' is checkmate.' : 'Ooh, ' + from + '-' + to + ' finishes it. Checkmate.';
    else if (gain(pick) >= 3 && took && took.c !== color) text = helper === 'iroha' ? 'That ' + CHESS_NAME[took.t] + ' on ' + to + ' is free. Take it: ' + from + '-' + to + '.' : 'Look, a ' + CHESS_NAME[took.t] + ' sitting on ' + to + '! Grab it: ' + from + '-' + to + '.';
    else if (givesChk) text = helper === 'iroha' ? 'One idea: ' + from + '-' + to + '. It gives check.' : 'Try ' + from + '-' + to + '. It puts them in check.';
    else text = helper === 'iroha' ? 'One idea, if you like it: ' + from + '-' + to + '. Check it before you play.' : 'Maybe ' + from + '-' + to + '? Look before you leap.';
    return { who: helper, name, text, from, to };
  }
  // The Last Ferry: a route is valid when it follows the currents, every passenger rides from their stop to their destination,
  // every passenger's need holds, and the forgotten object is collected (unless Waystation Tern rescued it).
  function ferryCheck(k, route, rescued) {
    const p = C.ferry[k], rules = FERRY_RULES[k], why = [];
    for (let i = 1; i < route.length; i++) if (!p.edges.some(([x, y]) => x === route[i - 1] && y === route[i])) return { ok: false, why: ['against the current'] };
    if (route.length - 1 > p.max) why.push('out of fuel');
    const pickAt = p.pax.map(x => route.indexOf(x.from)), dropAt = p.pax.map((x, j) => pickAt[j] < 0 ? -1 : route.indexOf(x.to, pickAt[j] + 1));
    const visits = (node, lo, hi) => route.slice(lo, hi).filter(n => n === node).length;
    rules.forEach(r => { const pi = pickAt[r.p], di = dropAt[r.p];
      if (r.t === 'deliver' && (pi < 0 || di < 0)) why.push(p.pax[r.p].who + ' is not delivered');
      if (r.t === 'maxVisits' && di >= 0 && visits(r.node, 0, di + 1) > r.n) why.push(p.pax[r.untilDrop].who + ': too late');
      if (r.t === 'noRevisit' && pickAt[r.afterPick] >= 0) { const d = dropAt[r.afterPick] < 0 ? route.length : dropAt[r.afterPick]; if (visits(r.node, pickAt[r.afterPick] + 1, d) > 0) why.push(p.pax[r.afterPick].who + ' refuses'); }
      if (r.t === 'dropBefore' && di >= 0) { const f = route.indexOf(r.node); if (f >= 0 && f < di) why.push(p.pax[r.p].who + ' needed to be dropped first'); }
      if (r.t === 'avoidWhileAboard' && pi >= 0) { const d = di < 0 ? route.length : di; if (visits(r.node, pi + 1, d) > 0) why.push(p.pax[r.p].who + ' passed a stop they could not'); }
      if (r.t === 'visitBeforeDrop' && pi >= 0 && di >= 0 && visits(r.node, pi + 1, di) === 0) why.push(p.pax[r.p].who + ' missed a stop');
      if (r.t === 'dropBeforeSecond' && di >= 0) { const f = route.indexOf(r.node), s = f < 0 ? -1 : route.indexOf(r.node, f + 1); if (s >= 0 && s < di) why.push(p.pax[r.p].who + ' was too late'); } });
    if (!rescued && route.indexOf(p.forgot.at) < 0) why.push(p.forgot.item + ' is still at ' + p.nodes[p.forgot.at]);
    return { ok: !why.length, why };
  }

  // ---------------- Gu ----------------
  const earnedKeys = S => new Set((S.gu.earned || []).map(x => x.k));
  function guUsable(S, key, gid) { const a = ABIL_BY_KEY[key]; if (!a || a.p) return null; if (!earnedKeys(S).has(key)) return null; return gid ? (a.w.includes(GAME[gid] ? GAME[gid].title : gid) ? a : null) : a; }

  // ---------------- apply ----------------
  // act = { id, type, ... }. Each id applies at most once: a retry, a double tap or a second tab returns the first result.
  function apply(S0, mid, act, now) {
    if (!act || typeof act.id !== 'string' || act.id.length > 80) E('action needs an id');
    if (!S0.members[mid]) E('not a member of this room');
    if (S0.applied[act.id]) return { S: S0, dup: true };
    const S = clone(S0), r = S.round, P = partnerOf(S, mid), me = nameOf(S, mid); if (!S.tourGate) S.tourGate = { ready: {}, later: null, open: false }; if (!S.days) S.days = []; if (!S.gifts) S.gifts = []; if (!S.invites) S.invites = []; if (!S.mems) S.mems = [];
    const T = act.type;
    const need = (c, m) => { if (!c) E(m); };
    switch (T) {
      case 'profile': { const p = S.members[mid]; if (act.name != null) p.name = txt(act.name, 30) || p.name; if (act.cup != null) p.cup = txt(act.cup, 20);
        if (act.avatar != null) p.avatar = txt(act.avatar, 8); if ('photo' in act) { if (act.photo === null || act.photo === '') p.photo = null; else { need(typeof act.photo === 'string' && /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(act.photo) && act.photo.length <= 60000, 'that picture couldn’t be used'); p.photo = act.photo; } } if (act.color != null) p.color = /^#[0-9a-f]{6}$/i.test(act.color) ? act.color : p.color; if (act.bio != null) p.bio = txt(act.bio, 160);
        if (act.pronouns != null) p.pronouns = txt(act.pronouns, 24);
        if ('status' in act) p.status = act.status && (act.status.text || act.status.e) ? { e: txt(act.status.e, 8), text: txt(act.status.text, 60), at: now } : null;
        if (act.tz != null && p.role === 'ayan') { const z = int(act.tz, -720, 840); if (z !== S.tz) S.tz = z; } break; }
      // ----- watch together: one YouTube video, play/pause/seek kept in step for both -----
      case 'watch.set': { const v = String(act.v || ''); need(YT_ID.test(v), 'that isn’t a YouTube video the pavilion can play'); S.watch = { id: act.id, by: mid, v, playing: false, pos: 0, at: now, rate: 1 }; break; }
      case 'watch.play': case 'watch.pause': case 'watch.seek': { const w = S.watch; need(w, 'nothing is on'); const pos = Math.max(0, Math.min(86400, +act.pos || 0));
        w.pos = pos; w.at = now; w.by = mid; if (T === 'watch.play') w.playing = true; else if (T === 'watch.pause') w.playing = false; w.seq = (w.seq || 0) + 1; break; }
      case 'watch.end': { if (!S.watch) return { S: S0, stale: true }; S.watch = null; break; }
      // ----- calls: the room only carries the two connection descriptions; audio, video and screens go directly between your devices -----
      case 'call.start': { need(P && here(S, P, now), (nameOf(S, P) || 'Your partner') + ' isn’t here right now'); need(sdpOk(act.sdp), 'could not start the call');
        if (S.call && S.call.st !== 'ended') { if (S.call.by === mid) return { S: S0, stale: true }; E('a call is already ringing'); }
        S.call = { id: act.id, by: mid, kind: act.kind === 'video' ? 'video' : 'voice', st: 'ring', at: now, rev: 1, offer: { rev: 1, from: mid, sdp: act.sdp }, answer: null, screen: null }; break; }
      case 'call.answer': { const c = S.call; need(c && c.id === act.call && c.st !== 'ended', 'that call has ended'); need(c.offer && c.offer.from !== mid, 'not yours to answer');
        if (act.rev !== c.rev || (c.answer && c.answer.rev === c.rev)) return { S: S0, stale: true }; need(sdpOk(act.sdp), 'could not connect');
        c.answer = { rev: c.rev, from: mid, sdp: act.sdp }; if (c.st === 'ring') { c.st = 'live'; c.liveAt = now; } break; }
      case 'call.renego': { const c = S.call; need(c && c.id === act.call && c.st === 'live', 'no call'); need(sdpOk(act.sdp), 'could not update the call');
        c.rev++; c.offer = { rev: c.rev, from: mid, sdp: act.sdp }; c.answer = null; break; }
      case 'call.screen': { const c = S.call; need(c && c.id === act.call && c.st === 'live', 'no call'); if (act.on) { need(!c.screen || c.screen === mid, (nameOf(S, c.screen)) + ' is sharing right now'); c.screen = mid; } else if (c.screen === mid) c.screen = null; break; }
      case 'call.end': { const c = S.call; if (!c || c.st === 'ended' || c.id !== act.call) return { S: S0, stale: true };
        S.call = { id: c.id, by: c.by, kind: c.kind, st: 'ended', at: c.at, liveAt: c.liveAt || null, endedAt: now, why: ['declined', 'missed', 'no-mic', 'failed'].includes(act.why) ? act.why : 'hung up', endedBy: mid }; break; }
      case 'settings': { S.priv[mid] = Object.assign({}, S.priv[mid], { mute: !!act.mute, chime: !!act.chime }); break; }
      case 'draft': { S.priv[mid] = Object.assign({}, S.priv[mid], { draft: txt(act.text, 2000) }); break; }
      // ----- night -----
      case 'night.begin': { closeNight(S, now); S.night = { id: act.id, start: now, target: act.target == null ? null : int(act.target, 1, 30), done: 0, closing: false, stay: false }; if (act.remember) S.prefTarget = S.night.target; S.recent = []; say(S, me + ' began the evening', now); break; }
      case 'night.target': { need(S.night, 'no evening yet'); if (!bothHere(S, now)) { S.night.target = act.target == null ? null : int(act.target, 1, 30); S.night.closing = !!S.night.target && S.night.done >= S.night.target; break; }
        S.night.ask = { by: mid, target: act.target == null ? null : int(act.target, 1, 30) }; break; }
      case 'night.agree': { need(S.night && S.night.ask && S.night.ask.by !== mid, 'nothing to agree to'); S.night.target = S.night.ask.target; delete S.night.ask; S.night.closing = !!S.night.target && S.night.done >= S.night.target; break; }
      case 'night.more': { need(S.night && S.night.closing, 'not yet'); S.night.target = (S.night.target || S.night.done) + 1; S.night.closing = false; S.night.stay = false; break; }
      case 'night.stay': { need(S.night, 'no evening yet'); S.night.stay = true; break; }
      case 'goodnight': { S.pres[mid] = Object.assign({ on: 0, last: now }, S.pres[mid], { gone: 'goodnight', on: 0, last: now });
        if (S.night) { S.night.gn = Object.assign({}, S.night.gn, { [mid]: true }); if (Object.keys(S.members).every(m => S.night.gn[m])) { closeNight(S, now); S.night = null; } } tick(S, now); break; } // the evening ends when both have said goodnight; midnight never ends it
      // ----- wheel -----
      case 'spin': { need(!r || r.status !== 'active', 'finish or set aside the current game first'); if (act.basis !== undefined && (S.wheel ? S.wheel.id : null) !== act.basis) return { S: S0, stale: true };
        const quiet = act.mood === 'quiet' || (!act.mood && S.nightMood && S.nightMood.mood === 'quiet');
        const rnd = seed(act.id), mood = !quiet && act.mood && MOODS.find(x => x.id === act.mood) ? act.mood : pick(rnd, MOODS).id;
        const wedge = bothHere(S, now) ? S.wedges.find(w => !w.used) : null;
        const fits = m => GAMES.filter(x => (quiet ? QUIET.has(x.id) : x.moods.includes(m)) && x.id !== 'tribunal');
        let item; if (wedge) { wedge.used = now; item = { game: wedge.game || 'question', q: wedge.text || null, wedge: { from: wedge.from, name: nameOf(S, wedge.from) }, mood: wedge.mood || mood }; }
        else { const pool = fits(mood).filter(x => !(S.recent || []).includes(x.id)); const gm = pick(rnd, pool.length ? pool : fits(mood).length ? fits(mood) : GAMES.filter(x => x.moods.includes(mood))); item = { game: gm.id, mood, quiet: quiet || undefined }; }
        S.wheel = Object.assign({ id: act.id, by: mid, at: now, angle: Math.floor(rnd() * 360) }, item); break; }
      // ----- rounds -----
      // rose dice: one roll per request. The server picks from the games that fit right now and starts it, so both screens reveal the same game.
      // A second click (or the partner clicking at the same moment) while that roll is still fresh just joins it.
      case 'wheel.roll': {
        if (S.dice && now - S.dice.at < 8000 && r && r.status === 'active' && r.id === S.dice.id) return { S: S0, stale: true };
        need(!r || r.status !== 'active', 'a game is already on the table');
        const both = !!(P && here(S, P, now));
        const wmode = ['deep', 'in_between', 'casual', 'playful', 'sweet'].includes(act.mode) ? act.mode : 'playful';
        const wvibe = txt(act.vibe, 32) || 'all';
        const safe = !!(S.nightMood && S.nightMood.mood === 'quiet');
        const explicit = act.cardId ? WE.byId(act.cardId) : null;
        const card = (explicit && (!safe || explicit.content_flag !== 'vulnerable')) ? explicit : WE.pickSeeded(seed(act.id), wmode, { vibe: wvibe, exclude: (S.wheelRecent || []).slice(-25), safeOnly: safe });
        need(card, 'no game fits right now');
        S.wheelRecent = (S.wheelRecent || []).filter(x => x !== card.id).concat(card.id).slice(-80);
        S.dice = { id: act.id, game: 'wheelcard', cardId: card.id, title: card.title, by: mid, at: now };
        const nr = newRound(S, 'wheelcard', mid, now, act.id, wmode === 'deep' ? 'deep' : 'us');
        nr.wmode = wmode; nr.wvibe = wvibe; nr.solo = !both; delete nr.ask;
        WE.start(nr, seed(act.id), card);
        S.round = nr; S.wheel = null; S.easier = {}; if (S.night) { S.night.stay = false; }
        break; }
      case 'dice': { if (S.dice && now - S.dice.at < 8000 && r && r.status === 'active' && r.id === S.dice.id) return { S: S0, stale: true };
        need(!r || r.status !== 'active', 'a game is already on the table');
        const both = P && here(S, P, now); let fit = GAMES.filter(g => (both || g.solo) && (g.id !== 'tribunal' || S.guests === 'both'));
        if (S.nightMood && S.nightMood.mood === 'quiet') { const q = fit.filter(g => QUIET.has(g.id)); if (q.length) fit = q; }
        need(fit.length, 'no game fits right now; the dice will be ready when someone joins');
        const fresh = fit.filter(g => !(S.recent || []).includes(g.id)), gm = pick(seed(act.id), fresh.length ? fresh : fit);
        S.dice = { id: act.id, game: gm.id, title: gm.title, by: mid, at: now }; act = Object.assign({}, act, { game: gm.id, mood: null }); }
      // falls through: the rolled game starts exactly as if it had been picked
      case 'round.start': {
        const gid = act.game, gm = GAME[gid]; need(gm, 'unknown game'); if (T === 'round.start' && r && r.status === 'active' && r.game === gid && now - r.at < 8000) return { S: S0, stale: true }; need(!r || r.status !== 'active', 'a game is already on the table');
        const slow = !!act.slow && SLOWTURN.has(gid);
        if (!gm.solo && !slow) need(P && here(S, P, now), 'this game needs both of you here; leave it on the wheel for later instead');
        if (gid === 'tribunal') need(S.guests === 'both', 'invite both Kaguya and Iroha first');
        const nr = newRound(S, gid, mid, now, act.id, act.mood || (S.wheel && S.wheel.game === gid ? S.wheel.mood : null));
        if (slow) { nr.slow = true; if (nr.step === 'choose' && nr.game === 'chess') { const h = act.helper === 'iroha' ? 'iroha' : 'kaguya'; nr.data.helpers = { [nr.A]: h, [nr.B]: h }; nr.step = 'play'; nr.data.log.push({ n: 1, text: 'White to move. Helpers: ' + nameOf(S, nr.A) + ' with ' + (h === 'iroha' ? 'Iroha' : 'Kaguya') + ', ' + nameOf(S, nr.B) + ' with ' + (h === 'iroha' ? 'Iroha' : 'Kaguya') + '.' }); } }
        if (S.wheel && S.wheel.q && S.wheel.game === gid && gid === 'question') { nr.data.q = S.wheel.q; nr.data.alt = CONCRETE[nr.data.q] || null; }
        if (S.wheel && S.wheel.wedge && S.wheel.game === gid) nr.wedge = S.wheel.wedge;
        S.round = nr; S.wheel = null; S.easier = {}; if (S.night) { S.night.stay = false; } S.recent = (S.recent || []).concat(gid).slice(-6); break; }
      case 'ask.vote': { need(r && r.ask, 'nothing to answer'); const v = act.v === 'closer' ? 'closer' : 'lighter'; r.ask.votes[mid] = v;
        if (v === 'lighter') { const nr = keepGu(newRound(S, 'question', r.by, now, r.id + 'L', 'sleepy'), r); delete nr.ask; nr.step = 'play'; nr.quiet = 'Something lighter, then.'; S.round = nr; break; }
        if (Object.keys(r.ask.votes).length >= Object.keys(S.members).length) delete r.ask; break; }
      case 'play': { need(r && r.status === 'active', 'no game on the table'); need(!r.ask, 'waiting for both to choose'); need(Object.keys(S.members).includes(mid), 'not a player');
        if (!GAME[r.game].solo && !(r.slow && SLOWTURN.has(r.game)) && !(P && here(S, P, now)) && !['end', 'away'].includes(act.do)) E('your partner stepped away; the round is saved for when you are both here');
        const fin = ACT[r.game](r, mid, act, S, now); r.acts = (r.acts || 0) + 1; r.moves = Object.assign({}, r.moves, { [mid]: ((r.moves || {})[mid] || 0) + 1 }); r.drafts[mid] = null; if (fin) { r.status = 'done'; r.doneAt = now; countRound(S, r, now); S.lastRound = summary(r); S.round = null; } break; }
      case 'round.redeal': { need(r && r.status === 'active', 'no game'); need(!r.acts, 'this round has started; end it to deal a new one'); need((r.deals || 0) < 20, 'that is plenty of deals');
        const nid = r.id.split('~')[0] + '~' + ((r.deals || 0) + 1);
        const nr = keepGu(newRound(S, r.game, r.by, now, nid, r.mood), r);
        if (r.game === 'wheelcard') {
          nr.wmode = r.wmode || 'playful'; nr.wvibe = r.wvibe || 'all';
          const safe = !!(S.nightMood && S.nightMood.mood === 'quiet');
          const card = WE.pickSeeded(seed(nid), nr.wmode, { vibe: nr.wvibe, exclude: (S.wheelRecent || []).slice(-25), safeOnly: safe });
          S.wheelRecent = (S.wheelRecent || []).filter(x => x !== card.id).concat(card.id).slice(-80);
          WE.start(nr, seed(nid), card); delete nr.ask;
        }
        nr.gu = r.gu; nr.deals = (r.deals || 0) + 1; nr.wedge = r.wedge; if (!r.ask) delete nr.ask; S.round = nr; break; }
      case 'tone': { S.tone = act.v === 'sweet' ? 'sweet' : 'playful'; break; }
      case 'round.timer': { need(r && r.status === 'active', 'no game'); const m = int(act.mins, 0, 10); r.timer = m ? { until: now + m * 60000, by: mid } : null; break; }
      case 'round.draft': { need(r && r.status === 'active', 'no game'); r.drafts[mid] = txt(act.text, 2000); break; }
      case 'round.abandon': { need(r, 'no game'); S.lastRound = Object.assign(summary(r), { abandoned: true }); S.round = null; break; } // sealed drafts and temporary talk go with it, uncounted
      case 'talk': { need(r && r.status === 'active', 'no game'); r.talk.push({ id: act.id, from: mid, text: txt(act.text, 1000), at: now }); if (r.talk.length > 200) r.talk.shift(); break; }
      case 'easier': { // pause my participation: the round is parked, a lighter option is offered, nothing is counted
        if (r && r.status === 'active') { if (rVuln(r)) { S.round = null; } else { need(!S.parked, 'one game is already set aside'); r.parkedAt = now; S.parked = r; S.round = null; } }
        S.easier = { by: mid, at: now }; break; }
      case 'offer': { need(!r || r.status !== 'active', 'a game is on the table'); need(GAME[act.game], 'unknown game'); S.offer = { id: act.id, by: mid, game: act.game, at: now }; const bm = act.mins == null ? 0 : int(act.mins, 0, 10); if (bm) S.offer.mins = bm; break; }
      case 'offer.accept': { if (!S.offer && r && r.status === 'active' && now - r.at < 8000) return { S: S0, stale: true }; need(S.offer && S.offer.by !== mid, 'nothing to accept'); const o = S.offer; S.offer = null; S.round = newRound(S, o.game, o.by, now, o.id, null); if (o.mins && S.round) S.round.timer = { until: now + o.mins * 60000, by: o.by }; S.easier = {}; break; }
      case 'offer.decline': { S.offer = null; S.easier = {}; break; }
      case 'resume': { need(S.parked, 'nothing set aside'); need(!r || r.status !== 'active', 'finish the current game first'); S.round = S.parked; delete S.round.parkedAt; S.parked = null; S.easier = {}; break; }
      case 'parked.end': { need(S.parked, 'nothing set aside'); S.parked.endOk = Object.assign({}, S.parked.endOk, { [mid]: true });
        if (Object.keys(S.parked.endOk).length >= Object.keys(S.members).length || !P) { S.parked = null; } break; }
      case 'gu.use': { need(r && r.status === 'active', 'no game'); need(GE.roundMode(S, r) !== 'classic', 'Classic mode: no Gu powers this game'); const key = act.key; const a = guUsable(S, key, r.game); need(a, 'that Gu is not here or does not work in this game'); need(!r.gu[SIGNATURE[key] || key] && !(r.guUsed || []).includes(key), 'already used this round'); need(!GE.turnUsed(r), 'One power per turn.');
        r.gu[SIGNATURE[key] || key] = { by: mid, at: now }; r.guUsed = (r.guUsed || []).concat(key); GE.markTurn(r, mid); r.guMoment = { name: a.n, action: a.a, effect: a.e, by: mid };
        if (SIGNATURE[key] === 'lynx' && r.game === 'dark') r.data.peekUntil = now + 2500; break; }
      // Gu modes, chosen by each player; Claire's equipped Gu (a count and the equipped ones only, never the tasks behind them)
      case 'gu.mode': { need(GE.MODES.includes(act.mode), 'unknown mode'); S.guMode = Object.assign({}, S.guMode, { [mid]: act.mode });
        break; } // takes effect from the next game: a game in progress keeps the mode it was dealt with
      case 'gu.claire.publish': { need(S.members[mid].role === 'partner', 'only Claire publishes her Gu'); S.claireGu = Object.assign(GE.cleanPublish(act), { at: now }); break; }
      case 'gu.claire.use': { need(r && r.status === 'active', 'no game'); let u = null; try { u = GE.claireUse(S, r, mid, String(act.gid || ''), now); } catch (e) { need(false, e.message); }
        r.cguLog = (r.cguLog || []).concat({ name: u.name, power: u.power, by: mid, at: now, bonus: u.bonus, what: u.adapter === 'dice' ? 'rerolled the rose dice' : `added ${u.seconds} seconds to the timer` });
        if (u.adapter === 'timed') r.timer.until += u.seconds * 1000;
        if (u.adapter === 'dice') { const both = P && here(S, P, now), fit = GAMES.filter(x => (both || x.solo) && (x.id !== 'tribunal' || S.guests === 'both') && x.id !== r.game); need(fit.length, 'no other game fits right now');
          const fresh = fit.filter(x => !(S.recent || []).includes(x.id)), gm = pick(seed(r.id + ':' + now), fresh.length ? fresh : fit), nr = keepGu(newRound(S, gm.id, r.by, now, r.id, null), r); S.round = nr;
          S.dice = Object.assign({}, S.dice, { game: gm.id, title: gm.title }); S.recent = (S.recent || []).concat(gm.id).slice(-6); }
        break; }
      // ----- guests -----
      case 'guests': { const g2 = ['kaguya', 'iroha', 'both', 'none'].includes(act.who) ? act.who : 'none';
        if (g2 === 'none' || !(P && here(S, P, now))) { S.guests = g2; S.guestAsk = null; break; } S.guestAsk = { by: mid, who: g2 }; break; }
      // ----- the study journal: Ayan tucks a page in for Claire. Only the words Ayan previewed are stored; no streak, log or timestamp from the desk -----
      case 'page': { need(S.members[mid] && S.members[mid].role === 'ayan', 'only Ayan can leave a page in the study journal'); need(P, 'no partner has joined yet');
        if (!S.pages) S.pages = []; if (S.pages.some(p => p.id === act.id)) return { S: S0, stale: true }; // a retry with the original send id never makes a second page
        const text = txt(act.text, 400); need(text, 'empty page');
        S.pages.push({ id: act.id, from: mid, to: P, title: txt(act.title, 40) || 'A page from my desk', text, at: now, st: 'delivered', openedAt: null }); if (S.pages.length > 30) S.pages.shift(); break; }
      case 'page.open': { const pg = (S.pages || []).find(x => x.id === act.page); need(pg && pg.to === mid, 'not yours to open'); if (pg.st === 'opened') return { S: S0, stale: true }; pg.st = 'opened'; pg.openedAt = now; break; }
      case 'ai.consent': { if (!S.aiOk) S.aiOk = {}; if (act.on) S.aiOk[mid] = now; else delete S.aiOk[mid]; break; }
      // a line from an AI guest, relayed by one of your devices. kind 'explain' is the first, detailed walk-through of a game (kept per game);
      // kind 'chat' needs both of you to have agreed to chat reading
      case 'guest.say': { const who = act.who === 'iroha' ? 'iroha' : act.who === 'kaguya' ? 'kaguya' : null; need(who && seated(S, who), 'that guest isn’t on a cushion');
        const text = txt(act.text, 1800); need(text, 'empty'); if (!S.explained) S.explained = {};
        if (act.kind === 'explain') { const ek = (typeof act.game === 'string' && /^wc:[\w-]+$/.test(act.game)) ? act.game : (GAME[act.game] ? act.game : null); need(ek, 'unknown game'); if (S.explained[ek] && !act.again) return { S: S0, stale: true }; S.explained[ek] = { who, text, at: now, ai: !!act.ai }; }
        else need(aiReads(S), 'they can only join the chat once you’ve both agreed');
        S.chat.push({ id: act.id, n: ++S.chatN, from: mid, guest: who, text, at: now, game: act.kind === 'explain' ? act.game : undefined }); if (S.chat.length > CHAT_KEEP) S.chat.shift(); break; }
      case 'guests.ok': { need(S.guestAsk && S.guestAsk.by !== mid, 'nothing to agree to'); S.guests = S.guestAsk.who; S.guestAsk = null; break; }
      // ----- chat -----
      // ----- the guided tour. It never touches rounds, chat, music, notes, keepsakes, memories, Gu or the evening count. -----
      case 'tour.ready': { need(P, 'your partner hasn’t joined yet'); if (S.tour) return { S: S0, stale: true }; const g = S.tourGate;
        if (act.on === false) { if (g.ready[mid] == null) return { S: S0, stale: true }; delete g.ready[mid]; break; }
        if (g.ready[mid] === S.visit.shared) return { S: S0, stale: true }; g.ready[mid] = S.visit.shared; g.later = null;
        if (bothHere(S, now) && Object.keys(S.members).every(m => readyNow(S, m, now))) { // exactly one tour: the second ready signal starts it
          S.tour = { id: act.id, step: 0, at: now, stepAt: now, acts: {}, res: {}, away: {}, replay: !!S.tourDone }; S.tourGate = { ready: {}, later: null, open: false }; }
        break; }
      case 'tour.later': { if (S.tour) return { S: S0, stale: true }; S.tourGate.later = S.visit.shared; S.tourGate.ready = {}; S.tourGate.open = false; break; }
      case 'tour.open': { if (S.tour) { if (!S.tour.away[mid]) return { S: S0, stale: true }; delete S.tour.away[mid]; break; } // "Return to the tour"
        S.tourGate.later = null; S.tourGate.open = true; break; }
      case 'tour.leave': { need(S.tour, 'no tour'); if (S.tour.away[mid]) return { S: S0, stale: true }; S.tour.away[mid] = true;
        if (Object.keys(S.members).every(m => S.tour.away[m])) S.tour.paused = now; break; }
      case 'tour.do': { const t = S.tour; need(t, 'no tour'); if (act.step !== t.step || t.res[t.step]) return { S: S0, stale: true };
        const who = TOUR_WHO[t.step]; need(who !== 'each', 'this one is tried on your own screen'); need(!t.away[mid], 'return to the tour first');
        const des = who ? roleMid(S, who) : null; if (des && des !== mid && t.acts[des] !== 'skip') E(nameOf(S, des) + ' tries this one; you’ll see what happens');
        t.res[t.step] = { by: mid, at: now, id: act.id }; if (t.step === 1) t.res[1].game = 'radio'; // the practice roll always lands on Midnight Radio
        break; }
      case 'tour.ack': { const t = S.tour; need(t, 'no tour'); if (act.step !== t.step || t.acts[mid]) return { S: S0, stale: true }; const how = act.how === 'skip' ? 'skip' : 'ok';
        const who = TOUR_WHO[t.step]; if (how === 'ok' && who !== 'each' && !t.res[t.step]) E('try it first, or skip this stop');
        need(!t.away[mid] || t.step === TOUR_N - 1, 'return to the tour first'); t.acts[mid] = how;
        if (t.step === TOUR_N - 1) { t.away[mid] = true; if (Object.keys(S.members).every(m => t.acts[m])) { S.tourDone = true; S.tourLast = { id: t.id, at: now }; S.tour = null; } break; } // finished: your view returns to the pavilion
        if (Object.keys(S.members).every(m => t.acts[m])) { t.step++; t.acts = {}; t.stepAt = now; } // both acknowledged, both skipped, or one of each
        break; }
      // a message is words, or a picture or sticker the room server holds (by id); it may answer an earlier message
      case 'chat': { const text = txt(act.text, 2000), img = imgId(act.img) ? act.img : null; need(text || img, 'empty');
        const m = { id: act.id, n: ++S.chatN, from: mid, text, at: now }; if (img) { m.img = img; if (act.stk) m.stk = 1; } if (typeof act.re === 'string' && S.chat.some(c => c.id === act.re)) m.re = act.re;
        S.chat.push(m); if (S.chat.length > CHAT_KEEP) S.chat.shift(); break; }
      // each of you keeps your own sticker drawer
      case 'sticker.save': { need(imgId(act.img), 'not a sticker'); S.stickers = S.stickers || {}; const l = S.stickers[mid] = (S.stickers[mid] || []).filter(x => x !== act.img); l.unshift(act.img); if (l.length > 120) l.length = 120; break; }
      case 'sticker.del': { S.stickers = S.stickers || {}; S.stickers[mid] = (S.stickers[mid] || []).filter(x => x !== act.img); break; }
      // share a playlist card, or cue it to start on both devices after a short countdown; neither touches the game or chat
      case 'music.share': case 'music.cue': { need(musicOk(act.provider, act.list), 'that is not a playlist link the pavilion can play');
        S.music = { id: act.id, kind: act.type === 'music.cue' ? 'cue' : 'share', by: mid, provider: act.provider, list: act.list, at: now, start: act.type === 'music.cue' ? now + MUSIC_LEAD : null }; break; }
      case 'chat.del': { const c = S.chat.find(x => x.id === act.msg); need(c && (c.from === mid || c.guest), 'only the sender can remove a message'); c.text = ''; c.del = true; delete c.img; delete c.stk;
        S.mems.forEach(x => { if ((x.src || []).includes(c.id) && x.st !== 'forgotten') { x.st = 'invalid'; x.text = ''; x.why = 'a quoted message was deleted'; x.endedAt = now; } }); break; }
      // ----- shared memory for Iroha and Kaguya: one record per excerpt; usable only when every member has approved this exact text -----
      // A quote is built here from the room's own sent messages (never drafts, round talk, notes or anything private); a summary is typed by its author.
      case 'mem.propose': { need(P, 'no partner has joined yet'); if (S.mems.some(x => x.id === act.id)) return { S: S0, stale: true };
        let text = '', src = [];
        if (Array.isArray(act.msgs) && act.msgs.length) { src = [...new Set(act.msgs.map(String))].slice(0, 12); const ms = src.map(id => S.chat.find(c => c.id === id)); need(ms.every(c => c && !c.del && c.text), 'pick sent messages that are still in the chat');
          ms.sort((x, y) => x.n - y.n); src = ms.map(c => c.id); text = ms.map(c => nameOf(S, c.from) + ': ' + c.text).join('\n').slice(0, 1500); }
        else { text = txt(act.text, 600); src = (Array.isArray(act.src) ? act.src : []).map(String).filter(id => S.chat.some(c => c.id === id && !c.del)).slice(0, 12); }
        need(text, 'nothing to remember');
        // the game on the table (or just finished) when it was proposed, so "our last radio game" finds it even if the words never say "radio"
        const lr = S.lastRound, gmTitle = r && r.status === 'active' ? rTitle(r) : lr && now - lr.at < 3 * 3600e3 ? (lr.title || (GAME[lr.game] && GAME[lr.game].title) || '') : '';
        S.mems.push({ game: gmTitle, id: act.id, kind: act.msgs && act.msgs.length ? 'quote' : 'summary', by: mid, text, src, title: txt(act.title, 60), at: now, rev: 1, ok: { [mid]: true }, st: 'pending' });
        if (S.mems.length > 200) S.mems = S.mems.filter(x => x.st === 'approved' || x.st === 'pending').slice(-200); break; }
      case 'mem.ok': { const x = S.mems.find(y => y.id === act.mem); need(x && x.st === 'pending', 'nothing to approve'); if (act.rev != null && +act.rev !== x.rev) E('the text changed; read it again before approving');
        x.ok[mid] = true; if (Object.keys(S.members).every(m => x.ok[m])) { x.st = 'approved'; x.okAt = now; } break; }
      case 'mem.decline': { const x = S.mems.find(y => y.id === act.mem); need(x && x.st === 'pending', 'nothing to decline'); x.st = 'declined'; x.text = ''; x.by2 = mid; x.endedAt = now; break; }
      case 'mem.edit': { const x = S.mems.find(y => y.id === act.mem); need(x && (x.st === 'pending' || x.st === 'approved'), 'cannot edit this'); const t = txt(act.text, 1500); need(t, 'empty');
        if (t === x.text) return { S: S0, stale: true }; x.text = t; x.kind = x.kind === 'quote' ? 'quote-edited' : x.kind; x.rev++; x.ok = { [mid]: true }; x.st = 'pending'; delete x.okAt; break; } // any edit needs everyone again
      case 'mem.forget': { const x = S.mems.find(y => y.id === act.mem); need(x, 'gone'); if (x.st === 'forgotten') return { S: S0, stale: true }; x.st = 'forgotten'; x.text = ''; x.by2 = mid; x.endedAt = now; break; }
      case 'react': { need(REACTS.includes(act.e), 'unknown reaction'); S.react = { id: act.id, from: mid, e: act.e, at: now }; break; }
      case 'chat.read': { const n = Math.max(0, +act.n || 0); S.read[mid] = Math.max(S.read[mid] || 0, Math.min(n, S.chatN)); break; }
      // ----- solo things -----
      case 'note': { need(P, 'no partner has joined yet'); const text = txt(act.text, 2000); need(text, 'empty note'); S.notes.push({ id: act.id, from: mid, to: P, text, at: now, gu: act.gu && guUsable(S, act.gu) ? act.gu : null, replyTo: act.replyTo || null }); break; }
      // a petal: only the words the sender chose travel; nothing about study, marks, time or the kind of day is stored here.
      // The gift's own id is the action id, so a retry from any device is the same petal.
      case 'petal': { need(P, 'no partner has joined yet'); const words = txt(act.words, 300);
        if (S.gifts.some(g => g.id === act.id)) return { S: S0, stale: true };
        const now2 = bothHere(S, now); S.gifts.push({ id: act.id, from: mid, to: P, words, at: now, st: now2 ? 'delivered' : 'queued', visit: S.visit.shared + 1, deliveredAt: now2 ? now : null }); break; }
      // an invitation under the cup: undated, either direction; it arrives at once and stays until it is put away
      case 'invite': { need(P, 'no partner has joined yet'); const words = txt(act.words, 140); need(words, 'empty invitation');
        if (S.invites.some(g => g.id === act.id)) return { S: S0, stale: true };
        S.invites.push({ id: act.id, from: mid, to: P, words, at: now, st: 'new' }); S.invites = S.invites.slice(-60); break; }
      case 'invite.set': { const g = S.invites.find(x => x.id === act.inv); need(g && g.to === mid, 'not your invitation'); need(['open', 'saved', 'away'].includes(act.st), 'bad state');
        if (g.st === act.st) return { S: S0, stale: true }; g.st = act.st; g.seenAt = g.seenAt || now; break; }
      // sitting together: tea, a waiting note, nothing to earn and nothing counted
      case 'sit': { const op = act.op; need(['start', 'tea', 'wait', 'end'].includes(op), 'bad sit');
        if (op === 'end') { if (!S.sit || !S.sit.on) return { S: S0, stale: true }; S.sit.on = false; S.sit.endedAt = now; break; }
        if (!S.sit || !S.sit.on) S.sit = { on: true, at: now, by: mid, tea: {}, wait: null };
        if (op === 'tea') S.sit.tea[mid] = now;
        if (op === 'wait') { const t = txt(act.text, 200); S.sit.wait = t ? { by: mid, text: t, at: now } : null; }
        break; }
      case 'petal.open': { const g = S.gifts.find(x => x.id === act.petal); need(g && g.to === mid && g.st !== 'queued', 'not yours to open'); if (!g.openedAt) { g.openedAt = now; g.st = 'opened'; } break; }
      case 'note.open': { const n = S.notes.find(x => x.id === act.note); need(n && n.to === mid, 'not your note'); if (!n.openedAt) n.openedAt = now; break; }
      case 'wedge': { need(P, 'no partner yet'); const gid = act.game && GAME[act.game] ? act.game : 'question'; S.wedges.push({ id: act.id, from: mid, game: gid, text: gid === 'question' ? txt(act.text, 300) || null : null, mood: MOODS.find(x => x.id === act.mood) ? act.mood : null, at: now }); break; }
      case 'lantern': { const mins = [15, 30, 60].includes(+act.mins) ? +act.mins : 0; if (!mins) delete S.lantern[mid]; else S.lantern[mid] = { until: (act.extend && S.lantern[mid] ? S.lantern[mid].until : now) + mins * 60e3, since: now }; break; }
      case 'prompt': { const text = txt(act.text, 300); need(text, 'empty'); S.prompts.push({ id: act.id, by: mid, mood: MOODS.find(x => x.id === act.mood) ? act.mood : 'her', text }); break; }
      case 'prompt.del': { S.prompts = S.prompts.filter(p => !(p.id === act.prompt && p.by === mid)); break; }
      case 'fav': { const f = S.favs[mid] = S.favs[mid] || []; const q = txt(act.q, 300); const i = f.indexOf(q); if (i >= 0) f.splice(i, 1); else f.push(q); break; }
      // ----- keepsakes -----
      case 'keep.propose': { const k = { id: act.id, kind: txt(act.kind, 20) || 'note', title: txt(act.title, 80), body: txt(act.body, 2000), by: mid, ok: { [mid]: true }, at: now };
        // a plot keepsake carries only a small drawing: at most 300 points on a 0-1000 grid, plus two guide lines
        if (k.kind === 'plot' && act.plot && Array.isArray(act.plot.p)) { const ok = v => Number.isInteger(v) && v >= -200 && v <= 1200, p = act.plot.p.slice(0, 300).filter(q => Array.isArray(q) && ok(q[0]) && ok(q[1])).map(q => [q[0], q[1]]); if (p.length >= 2) k.plot = { p, base: ok(act.plot.base) ? act.plot.base : null, dip: ok(act.plot.dip) ? act.plot.dip : null }; }
        need(k.title || k.body, 'empty'); need(!/^talk/.test(act.from || ''), 'temporary round talk is never kept'); S.keeps.push(k); break; }
      case 'keep.ok': { const k = S.keeps.find(x => x.id === act.keep); need(k, 'gone'); k.ok[mid] = true; break; }
      case 'keep.remove': { const k = S.keeps.find(x => x.id === act.keep); need(k, 'gone'); S.keeps = S.keeps.filter(x => x !== k); Object.keys(S.objects).forEach(m => { if (S.objects[m] && S.objects[m].keep === k.id) delete S.objects[m]; }); S.reminders = S.reminders.filter(x => x.keep !== k.id); break; }
      case 'remind': { const k = S.keeps.find(x => x.id === act.keep); need(k && approved(S, k), 'only keepsakes you both approved'); need(P, 'no partner yet');
        if (S.reminders.some(x => x.keep === k.id && x.from === mid && x.st !== 'opened')) break; S.reminders.push({ id: act.id, keep: k.id, from: mid, to: P, st: 'queued', visit: S.visit.shared + 1, at: now }); break; }
      case 'remind.cancel': { const x = S.reminders.find(y => y.id === act.rem); need(x && x.from === mid && x.st === 'queued', 'cannot cancel'); S.reminders = S.reminders.filter(y => y !== x); break; }
      case 'remind.open': { const x = S.reminders.find(y => y.id === act.rem); need(x && x.to === mid && x.st === 'delivered', 'nothing folded here'); x.st = 'opened'; x.openedAt = now; break; }
      case 'object': { if (!act.prop && !act.keep) { delete S.objects[mid]; break; } if (act.keep) { const k = S.keeps.find(x => x.id === act.keep); need(k && approved(S, k), 'only shared keepsakes'); S.objects[mid] = { keep: k.id }; } else { S.objects[mid] = { prop: CT.ROOM_PROPS.some(p => p[0] === act.prop) ? act.prop : CT.ROOM_PROPS[0][0] }; } break; }
      // ----- Gu -----
      case 'gu.publish': { need(S.members[mid].role === 'ayan', 'only the desk owner publishes earned Gu');
        const seen = new Set(), list = []; (Array.isArray(act.earned) ? act.earned : []).forEach(x => { const k = txt(x && x.k, 120); const a = ABIL_BY_KEY[k]; if (!a || a.p || seen.has(k)) return; seen.add(k); list.push({ k, n: a.n, stage: txt(x.stage, 20) }); });
        const had = S.gu.at ? Object.fromEntries((S.gu.earned || []).map(x => [x.k, x.stage])) : null;
        const grew = had ? list.filter(x => !(x.k in had) || (GU_RANK[x.stage] || 1) > (GU_RANK[had[x.k]] || 1)) : [];
        if (S.guBanner && grew.length) S.guGrow = { id: act.id, at: now, items: grew.slice(0, 5).map(x => ({ k: x.k, n: x.n, stage: x.stage })) };
        S.gu = { earned: list, at: now }; Object.keys(S.comp).forEach(m => { if (S.comp[m] && !seen.has(S.comp[m])) delete S.comp[m]; }); break; }
      // the banner is Ayan's choice and off until he turns it on; turning it off clears what is showing
      case 'gu.banner': { need(S.members[mid].role === 'ayan', 'only Ayan chooses this'); S.guBanner = !!act.on; if (!S.guBanner) S.guGrow = null; break; }
      case 'gu.grow.seen': { S.guGrowSeen = Object.assign({}, S.guGrowSeen, { [mid]: txt(act.grow, 80) }); break; }
      case 'qod.answer': { const t = txt(act.text, 600); need(t, 'write an answer first'); const T = qodToday(S, now); let Q = S.qod;
        if (!Q || Q.d !== T.d) { if (Q && qodBoth(S, Q)) S.qodPast = (S.qodPast || []).concat({ d: Q.d, q: Q.q, ans: Object.fromEntries(Object.entries(Q.ans).map(([m, x]) => [m, x.t])) }).slice(-30); Q = S.qod = { d: T.d, q: T.q, ans: {} }; }
        need(!qodBoth(S, Q), 'you have both answered today; it is sealed in'); Q.ans[mid] = { t, at: now }; break; }
      // ----- "Open when…" letters -----
      case 'ow.write': { need(P, 'no partner has joined yet'); need(OPEN_WHEN.includes(act.when), 'pick when it should be opened'); const t = txt(act.text, 3000); need(t.length >= 2, 'write the letter first');
        S.openWhen = S.openWhen || []; if (S.openWhen.some(x => x.id === act.id)) return { S: S0, stale: true }; need(S.openWhen.filter(x => x.from === mid && !x.openedAt).length < 40, 'that is a lot of sealed letters already');
        S.openWhen.push({ id: act.id, from: mid, to: P, when: act.when, text: t, at: now, openedAt: null }); S.openWhen = S.openWhen.slice(-120); break; }
      case 'ow.open': { const x = (S.openWhen || []).find(y => y.id === act.ow); need(x && x.to === mid, 'not your letter'); if (x.openedAt) return { S: S0, stale: true }; x.openedAt = now; break; }
      case 'ow.remove': { const x = (S.openWhen || []).find(y => y.id === act.ow); need(x && x.from === mid && !x.openedAt, 'only an unopened letter you wrote can be taken back'); S.openWhen = S.openWhen.filter(y => y !== x); break; }
      // ----- the next visit: a date both can set, and a list of things to do together in person -----
      case 'meet.date': { S.meet = S.meet || { list: [] }; const d = act.date == null || act.date === '' ? null : String(act.date); need(d === null || (/^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d + 'T00:00:00Z'))), 'pick a date');
        if (d === S.meet.date) return { S: S0, stale: true }; S.meet.date = d; S.meet.by = mid; S.meet.at = now; break; }
      case 'meet.add': { S.meet = S.meet || { date: null, list: [] }; const t = txt(act.text, 140); need(t, 'write something to do'); if (S.meet.list.some(x => x.id === act.id)) return { S: S0, stale: true }; need(S.meet.list.length < 100, 'the list is full');
        S.meet.list.push({ id: act.id, by: mid, text: t, at: now, done: false }); break; }
      case 'meet.done': { const x = ((S.meet || {}).list || []).find(y => y.id === act.item); need(x, 'gone'); x.done = !!act.on; x.doneAt = x.done ? now : null; break; }
      case 'meet.del': { const L = (S.meet || {}).list || []; const x = L.find(y => y.id === act.item); need(x, 'gone'); S.meet.list = L.filter(y => y !== x); break; }
      // ----- each person's clock: their time zone, sent by their own device -----
      case 'tz.set': { const z = String(act.zone || ''); need(ZONE.test(z) && z.length <= 40, 'unknown time zone'); const off = int(act.off, -720, 840); S.tzs = S.tzs || {};
        if (S.tzs[mid] && S.tzs[mid].zone === z && S.tzs[mid].off === off) return { S: S0, stale: true }; S.tzs[mid] = { zone: z, off, at: now }; break; }
      case 'gu.seen': { const keys = new Set(S.welcomed[mid] || []); (S.gu.earned || []).forEach(x => keys.add(x.k)); S.welcomed[mid] = [...keys]; break; }
      case 'gu.companion': { if (!act.key) { delete S.comp[mid]; break; } need(guUsable(S, act.key), 'that Gu has not been earned'); S.comp[mid] = act.key; break; }
      case 'gu.ribbon': { const a = ABIL_BY_KEY[act.key]; need(a && !earnedKeys(S).has(act.key), 'ribbons go on undiscovered Gu'); S.ribbons = S.ribbons.filter(x => !(x.k === act.key && x.from === mid)); S.ribbons.push({ id: act.id, k: act.key, from: mid, msg: txt(act.msg, 200), at: now }); break; }
      case 'gu.ribbon.seen': { const x = S.ribbons.find(y => y.id === act.ribbon); need(x, 'gone'); x.seen = Object.assign({}, x.seen, { [mid]: now }); break; }
      // ----- a finished round's moment saved straight to the wall (one of you may keep it; both see it approved) -----
      case 'moment.save': { const gid = act.game && GAME[act.game] ? act.game : '', title = txt(act.title, 80), body = txt(act.body, 600); need(title, 'nothing to keep'); need((S.keeps || []).length < 200, 'the wall is full');
        const ok = {}; Object.keys(S.members).forEach(m => { ok[m] = true; }); const last = S.lastRound && S.lastRound.game === gid ? S.lastRound : null;
        S.keeps.push({ id: act.id, kind: 'moment', game: gid, title, body, by: mid, ok, at: now, from: last ? last.id : undefined, moment: true }); break; }
      // ----- our songs: a shared list of tracks with a line on why, played from either desk -----
      case 'song.add': { const title = txt(act.title, 60), note = txt(act.note, 80); need(title, 'give the song a name'); S.songs = (S.songs || []).filter(x => x.title.toLowerCase() !== title.toLowerCase()).concat({ id: act.id, by: mid, title, note, at: now }).slice(-60); break; }
      case 'song.del': { const s0 = (S.songs || []).find(x => x.id === act.song); need(s0, 'gone'); need(s0.by === mid, 'only the one who added it can take it off'); S.songs = S.songs.filter(x => x !== s0); break; }
      // ----- tonight's mood: one shared pick that steers the wheel, and 'quiet' hides the competitive games -----
      case 'mood.set': { const m = act.mood === 'quiet' ? 'quiet' : (MOODS.find(x => x.id === act.mood) || {}).id; need(m, 'unknown mood'); S.nightMood = { mood: m, by: mid, at: now }; break; }
      case 'mood.clear': { S.nightMood = null; break; }
      default: E('unknown action');
    }
    if (bothHere(S, now)) markDay(S, now); // an evening that runs past midnight counts the new day too
    S.applied[act.id] = ++S.seq; const ids = Object.keys(S.applied); if (ids.length > APPLIED_KEEP) ids.slice(0, ids.length - APPLIED_KEEP).forEach(k => delete S.applied[k]);
    tick(S, now);
    return { S };
  }
  const approved = (S, k) => Object.keys(S.members).every(m => k.ok[m]);
  function summary(r) { const d = r.data || {};
    return { id: r.id, game: r.game, title: rTitle(r), wcard: r.wcard || null, at: r.doneAt || Date.now(), keep: r.game === 'wheelcard' ? WE.keepOf(r)
      : r.game === 'constellation' && d.name ? { kind: 'constellation', title: d.name, body: (d.stars || []).map(s => s.text).join(' ') + (d.ending ? ' — ' + d.ending : '') }
      : r.game === 'postcard' && d.back ? { kind: 'postcard', title: 'Postcard', body: 'Front: ' + d.front + '\nBack: ' + d.back }
      : r.game === 'museum' && r.open.label ? { kind: 'museum', title: 'Museum of Us', body: Object.values(r.open.label).join('\n\n') }
      : r.game === 'date' && d.parts ? { kind: 'date', title: 'A date to try', body: Object.entries(d.parts).map(([k, v]) => k + ': ' + v).join('\n') }
      : r.game === 'tribunal' && d.verdict ? { kind: 'verdict', title: 'Tribunal verdict', body: d.case + (d.twist ? '\n' + d.twist : '') + '\nVerdict: ' + d.verdict }
      : r.game === 'directions' && d.named ? { kind: 'doodle', title: d.named, body: d.ref ? 'Drawn from directions for ' + d.ref.name : '' }
      : CL.CFG[r.game] ? CL.keepOf(r, CL.CFG[r.game])
      : r.game === 'kci' && r.open.pick ? { kind: 'ritual', title: 'A ritual we chose', body: Object.values(r.open.pick).map(p => p.cat + ': ' + p.idea).join('\n') } : null }; } // vulnerable rounds offer nothing to keep

  // ---------------- what each member may see ----------------
  function viewFor(S, mid, now) {
    const V = { me: mid, partner: partnerOf(S, mid), members: S.members, seq: S.seq, night: S.night, prefTarget: S.prefTarget, wheel: S.wheel, guests: S.guests, guestAsk: S.guestAsk,
      offer: S.offer, easier: S.easier, lantern: S.lantern, objects: S.objects, prompts: S.prompts, favs: S.favs[mid] || [], recent: S.recent, carry: S.carry, lastRound: S.lastRound || null, log: S.log.slice(-8) };
    V.here = Object.fromEntries(Object.keys(S.members).map(m => [m, { here: here(S, m, now), gone: (S.pres[m] || {}).gone || null, reconnecting: here(S, m, now) && !((S.pres[m] || {}).on > 0) }]));
    V.priv = S.priv[mid] || {};
    V.dice = S.dice && now - S.dice.at < 60000 ? { id: S.dice.id, game: S.dice.game, title: S.dice.title, by: S.dice.by, age: now - S.dice.at } : null;
    V.tone = S.tone || 'playful'; V.evenings = S.evenings || 0; V.lastNight = S.lastNight || null;
    V.react = S.react && now - S.react.at < 15000 ? S.react : null;
    V.music = S.music ? Object.assign({}, S.music, { inMs: S.music.start ? S.music.start - now : null }) : null;
    V.round = S.round ? roundView(S.round, mid, now) : null;
    V.parked = S.parked ? { game: S.parked.game, title: rTitle(S.parked), turn: S.parked.turn, turnName: nameOf(S, S.parked.turn), endOk: S.parked.endOk || {} } : null;
    V.chat = S.chat.slice(-80); V.chatN = S.chatN; V.read = S.read[mid] || 0; V.readPartner = null; // a partner's read position is not shown
    V.stickers = ((S.stickers || {})[mid] || []).slice();
    // time capsules: a letter to you stays sealed until its day; your own letters you can always reread
    V.capsules = (S.capsules || []).filter(x => x.to === mid || x.from === mid).map(x => x.from === mid || now >= x.opens ? x : { id: x.id, from: x.from, to: x.to, at: x.at, opens: x.opens, sealed: true });
    V.notes = S.notes.filter(n => n.to === mid || n.from === mid).map(n => n.to === mid && !n.openedAt ? { id: n.id, from: n.from, to: n.to, at: n.at, folded: true, gu: n.gu } : n);
    V.wedges = S.wedges.filter(w => w.from === mid).map(w => ({ id: w.id, game: w.game, used: !!w.used, at: w.at, text: w.text })); V.wedgesWaiting = S.wedges.filter(w => w.from !== mid && !w.used).length;
    V.keeps = S.keeps.map(k => Object.assign({}, k, { approved: approved(S, k) }));
    V.invites = (S.invites || []).filter(g => g.from === mid || g.to === mid);
    V.sit = S.sit || null;
    // shared memories: both members see every record; text exists only while pending or approved
    V.mems = (S.mems || []).map(x => ({ id: x.id, kind: x.kind, game: x.game || '', by: x.by, title: x.title, at: x.at, rev: x.rev, ok: x.ok, st: x.st, src: x.src, why: x.why || null, by2: x.by2 || null, text: x.st === 'pending' || x.st === 'approved' ? x.text : '' }));
    V.gifts = (S.gifts || []).filter(g => g.from === mid || (g.to === mid && g.st !== 'queued')).map(g => g.to === mid && g.st === 'delivered' ? { id: g.id, from: g.from, to: g.to, st: g.st, at: g.at } : { id: g.id, from: g.from, to: g.to, st: g.st, at: g.at, words: g.words, openedAt: g.openedAt || null });
    V.reminders = S.reminders.filter(x => x.from === mid || (x.to === mid && x.st !== 'queued'));
    const tg = S.tourGate || { ready: {} };
    V.tourGate = { ready: Object.fromEntries(Object.keys(S.members).map(m => [m, readyNow(S, m, now)])), later: tg.later != null && tg.later === S.visit.shared, open: !!tg.open };
    V.pages = (S.pages || []).filter(p => p.to === mid || p.from === mid).map(p => p.to === mid ? { id: p.id, from: p.from, title: p.title, text: p.text, st: p.st } : { id: p.id, to: p.to, title: p.title, text: p.text, st: p.st, at: p.at, openedAt: p.openedAt });
    V.aiOk = Object.assign({}, S.aiOk || {}); V.aiReads = aiReads(S); V.explained = clone(S.explained || {});
    V.together = together(S, now); V.watch = S.watch ? Object.assign({}, S.watch, { now }) : null; V.call = S.call ? clone(S.call) : null;
    V.tour = S.tour ? clone(S.tour) : null; V.tourDone = !!S.tourDone; V.tourWho = TOUR_WHO.map(w => w && w !== 'each' ? roleMid(S, w) : w);
    V.gu = { earned: S.gu.earned, at: S.gu.at, comp: S.comp, newForMe: (S.gu.earned || []).filter(x => !(S.welcomed[mid] || []).includes(x.k)).map(x => x.k), firstVisit: !S.welcomed[mid] };
    V.claireGu = { n: (S.claireGu || {}).n || 0, equip: (S.claireGu || {}).equip || [] }; V.guMode = { mine: (S.guMode || {})[mid] || 'cultivation', now: GE.roundMode(S, S.round), next: GE.mode(S) };
    V.ribbons = S.ribbons;
    V.rival = clone(S.rival || {});
    { const T = qodToday(S, now), Q = S.qod && S.qod.d === T.d ? S.qod : { ans: {} }, pm = partnerOf(S, mid), both = qodBoth(S, Q);
      V.qod = { d: T.d, q: T.q, mine: Q.ans[mid] ? Q.ans[mid].t : null, partnerIn: !!(pm && Q.ans[pm]), both: both ? Object.fromEntries(Object.entries(Q.ans).map(([m, x]) => [m, x.t])) : null,
        past: clone((S.qodPast || []).slice(-7)).concat(S.qod && S.qod.d !== T.d && qodBoth(S, S.qod) ? [{ d: S.qod.d, q: S.qod.q, ans: Object.fromEntries(Object.entries(S.qod.ans).map(([m, x]) => [m, x.t])) }] : []) }; }
    V.guBanner = !!S.guBanner;
    // a letter for you shows only when it is for and who wrote it, until you open it
    V.openWhen = (S.openWhen || []).filter(x => x.from === mid || x.to === mid).map(x => x.to === mid && !x.openedAt ? { id: x.id, from: x.from, to: x.to, when: x.when, at: x.at, sealed: true } : clone(x));
    V.meet = clone(S.meet || { date: null, list: [] }); V.tzs = clone(S.tzs || {}); V.songs = clone(S.songs || []); V.nightMood = clone(S.nightMood || null);
    V.guGrow = S.guBanner && S.guGrow && S.members[mid] && S.members[mid].role === 'partner' && now - S.guGrow.at < 3 * 864e5 && (S.guGrowSeen || {})[mid] !== S.guGrow.id ? clone(S.guGrow) : null;
    return V;
  }
  function roundView(r, mid, now) {
    const v = clone(r); delete v.secret; v.priv = r.priv[mid] || {}; v.drafts = { [mid]: r.drafts[mid] };
    v.seal = Object.fromEntries(Object.entries(r.seal).map(([k, o]) => [k, Object.fromEntries(Object.keys(o).map(m => [m, m === mid ? o[m] : true]))])); // the other side shows only "submitted"
    if (r.ask) v.ask = { mine: r.ask.votes[mid] || null, waiting: Object.keys(r.ask.votes).length };
    // Draw in the Dark: the guesser sees an obscured canvas (sparse, shaken points) except during a Photon Lynx peek
    if (r.game === 'dark' && r.step === 'draw' && mid !== r.A && !(r.data.peekUntil > now)) v.data.strokes = r.data.strokes.map((s, i) => ({ c: s.c, w: s.w, pts: s.pts.filter((p, j) => j % 4 === 0).map((p, j) => [clamp(p[0] + ((i * 7 + j * 13) % 9) - 4), clamp(p[1] + ((i * 5 + j * 11) % 9) - 4)]) }));
    if (r.game === 'twowin') v.data.trace = r.data.trace; // stars each person sees are in their own priv
    // A Question I'd Answer Too: only the topic shows until the reader chooses to open or trade
    if (r.game === 'qtoo' && v.open.q) Object.keys(v.open.q).forEach(m => { if (m !== mid && !['open', 'trade'].includes(r.data.choice[mid])) v.open.q[m] = { topic: r.open.q[m].topic }; });
    return v;
  }

  const API = { WE, OPEN_WHEN, GE, TH, CL, PA, LI, GAMES, GAME, MOODS, SIGNATURE, GRACE, SLOWTURN, QUIET, blank, apply, viewFor, presence, tick, here, bothHere, ferryCheck, chessStart, chessMove, chessLegal, chessStatus, chessTip, chessKey, guUsable, seed, nameOf, partnerOf, ABIL_BY_KEY };
  if (typeof module === 'object' && module.exports) module.exports = API; else g.OLU = API;
})(typeof self !== 'undefined' ? self : this);
