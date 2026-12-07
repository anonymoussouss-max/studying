/* Gu powers in Our Little Universe: one interface for both catalogues (dual-desk spec, part X).
   Ayan's Gu keep their own abilities and rules (universe/abilities.js, once per round each). Claire's Gu (claire/gu-catalogue.js)
   work through game adapters: a power is usable only where the room has the matching mechanic right now. Today that is
     dice  — the rose dice: reroll which game came up, before anyone has played it;
     timed — a running round timer: add seconds to it.
   Every other game plays ordinarily, unmodified. Powers never touch study records, timers on the desks, cultivation or presence.
   Modes, chosen by each player: classic (no powers), cultivation (powers on), coop (powers may help the shared objective:
   either player may use Claire's equipped Gu). Anyone choosing classic means no powers for that game. */
(function (g) {
  'use strict';
  const Cat = typeof module === 'object' && module.exports ? require('../claire/gu-catalogue.js') : g.ClaireGu;
  // collection size → equip slots and activations per match (configurable starting balance)
  const LOAD = [[30, 4, 2], [15, 3, 2], [5, 2, 1], [1, 1, 1]];
  const load = n => { for (const [k, s, a] of LOAD) if (n >= k) return { slots: s, acts: a }; return { slots: 0, acts: 0 }; };
  // only the bracket a collection is in leaves her desk, so a single finished task doesn't show up in the room
  const bracket = n => { for (const [k] of LOAD) if (n >= k) return k; return 0; };
  // one activation per turn, shared by both people's Gu: after a power, the next needs a move by the other person (whoever uses it)
  const otherIn = (r, m) => m === r.A ? r.B : r.A;
  const turnUsed = r => !!(r && r.guLast) && ((r.moves || {})[otherIn(r, r.guLast.by)] || 0) === r.guLast.seen;
  const markTurn = (r, mid) => { r.guLast = { by: mid, seen: (r.moves || {})[otherIn(r, mid)] || 0 }; };
  // the mode a game was dealt with holds for that game (older rounds without one follow the current choice)
  const roundMode = (S, r) => (r && r.status === 'active' && r.gmode) || mode(S);
  const MODES = ['classic', 'cultivation', 'coop'];
  const MODE_NAMES = { classic: 'Classic (no Gu powers)', cultivation: 'Cultivation (Gu powers on)', coop: 'Cooperative (powers help the shared goal)' };
  const LIVE = ['dice', 'timed'];
  const WHERE = { dice: 'the rose dice, before the rolled game begins', timed: 'a running round timer' };

  function mode(S) {
    const ms = Object.keys(S.members || {}), ch = ms.map(m => (S.guMode || {})[m] || 'cultivation');
    if (ch.includes('classic')) return 'classic';
    return ms.length > 1 && ch.every(c => c === 'coop') ? 'coop' : 'cultivation';
  }
  // which adapters the room can honour at this moment
  function live(S, r, now) {
    const out = [];
    if (r && r.status === 'active' && S.dice && r.id === S.dice.id && !r.acts && !r.n && now - S.dice.at < 60000) out.push('dice');
    if (r && r.status === 'active' && r.timer && r.timer.until > now) out.push('timed');
    return out;
  }
  const WORD = { five: 5, ten: 10, fifteen: 15, twenty: 20 };
  const seconds = power => { const m = /(five|ten|fifteen|twenty) seconds/i.exec(power); return m ? WORD[m[1].toLowerCase()] : 0; };
  // where a Claire Gu could ever work in the room (shown before a game, so nothing is offered where it can't apply)
  const worksIn = gu => gu ? gu.adapters.filter(a => LIVE.includes(a)).map(a => WHERE[a]) : [];

  // Claire's equipped Gu, each with whether it can be used right now and why not
  function claireList(S, r, mid, now) {
    const C = (r && r.cload) || S.claireGu || { n: 0, equip: [] }, md = roundMode(S, r), L = load(C.n || 0), h = live(S, r, now), u = (r && r.cgu) || { uses: 0, used: [] };
    return (C.equip || []).map(x => {
      const gu = Cat.byId(x.id); if (!gu) return null;
      const fit = gu.adapters.filter(a => h.includes(a));
      let why = '';
      if (md === 'classic') why = 'Classic mode: no Gu powers this game.';
      else if (((S.members || {})[mid] || {}).role !== 'partner' && md !== 'coop') why = 'Claire\'s Gu. In cooperative mode either of you can use it.';
      else if (!r || r.status !== 'active') why = 'No game on the table.';
      else if (!fit.length) why = worksIn(gu).length ? 'Works in ' + worksIn(gu).join(' and ') + '; not here right now.' : 'No game in the room uses this power yet; play goes on as usual.';
      else if (u.used.includes(gu.id)) why = 'Already used this game.';
      else if (u.uses >= L.acts) why = `All ${L.acts} activation${L.acts > 1 ? 's' : ''} used this game.`;
      else if (turnUsed(r)) why = 'One power per turn.';
      return { id: gu.id, name: gu.name, power: gu.power, stage: x.stage, adapter: fit[0] || null, ok: !why, why };
    }).filter(Boolean);
  }
  function claireUse(S, r, mid, id, now) {
    const it = claireList(S, r, mid, now).find(x => x.id === id);
    if (!it) throw new Error('that Gu is not equipped');
    if (!it.ok) throw new Error(it.why);
    r.cgu = r.cgu || { uses: 0, used: [], bonus: false };
    r.cgu.uses++; r.cgu.used.push(id); markTurn(r, mid);
    // a fully refined (ascended) Gu adds one small unit, once per match, only where the unit exists (seconds on a timer)
    const bonus = it.adapter === 'timed' && it.stage >= 3 && !r.cgu.bonus; if (bonus) r.cgu.bonus = true;
    return { adapter: it.adapter, seconds: it.adapter === 'timed' ? seconds(it.power) + (bonus ? 5 : 0) : 0, name: it.name, power: it.power, bonus };
  }
  // validates what Claire's desk publishes: only a count and the equipped Gu (never which tasks found them)
  function cleanPublish(act) {
    const n = bracket(Math.max(0, Math.min(100, Math.round(Number(act && act.n)) || 0))), L = load(n), seen = new Set();
    const equip = (Array.isArray(act && act.equip) ? act.equip : []).map(x => ({ id: String(x && x.id || ''), stage: Math.max(1, Math.min(3, Math.round(Number(x && x.stage)) || 1)) }))
      .filter(x => Cat.byId(x.id) && !seen.has(x.id) && seen.add(x.id)).slice(0, L.slots);
    return { n, equip };
  }

  const API = { LOAD, load, bracket, turnUsed, markTurn, roundMode, MODES, MODE_NAMES, LIVE, WHERE, mode, live, seconds, worksIn, claireList, claireUse, cleanPublish };
  if (typeof module === 'object' && module.exports) module.exports = API; else g.OLU_GU = API;
})(typeof self !== 'undefined' ? self : this);
