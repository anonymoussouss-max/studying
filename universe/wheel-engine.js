/* Our Little Universe: Interactive Table Engine for all 550 Game Wheel games.
   Pure functions over plain JSON so universe/core.js runs identically in browser, Node & Cloudflare Worker. */
(function (g) {
  'use strict';
  const WG = typeof module === 'object' && module.exports ? require('./wheel-games.js') : g.OLU_WHEEL_GAMES;

  const SUITS = ['♠', '♥', '♦', '♣'];
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

  const txt = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n || 600);
  const clamp = v => Math.max(0, Math.min(100, Math.round(+v || 0)));

  function mechanicOf(card) {
    if (!card) return 'duet';
    const vf = card.vibe_family || '';
    const blob = ((card.title || '') + ' ' + (card.subtitle || '') + ' ' + ((card.steps && card.steps.round) || '')).toLowerCase();
    if (vf === 'visual-play' || /\b(doodle|sketch|squiggle|pictionary|blank map|draw a (?:cat|house|quick|6-part)|draw our)\b/.test(blob)) return 'canvas';
    if (vf === 'luck-speed' || /\b(roll a die|roll \d+ dice|roll two|flip a card|coin-flip|blackjack|liar's dice|shut the box|tension tower|risky pull|deck draw)\b/.test(blob)) return 'luck';
    if (/\b(spectrum|1–100|hot-cold dial|slider|bid how much)\b/.test(blob)) return 'dial';
    if (vf === 'deep-talk' || vf === 'cozy' || vf === 'silly-debate' || /\b(secretly|simultaneously|sealed|both write|both pick|reveal on 3|compare your)\b/.test(blob)) {
      if (/\b(alternating|take turns|co-write|co-build|room by room|one speaks)\b/.test(blob)) return 'duet';
      return 'sealed';
    }
    return 'duet';
  }

  function hasPoints(card, mech) {
    if (mech === 'luck' || mech === 'dial' || mech === 'canvas') return true;
    const end = (card && card.steps && card.steps.end) || '';
    return /first to \d+|points? wins|score/i.test(end) || (card && card.tier === 'casual');
  }

  function targetPoints(card) {
    const end = (card && card.steps && card.steps.end) || '';
    const m = /first to (\d+)/i.exec(end);
    return m ? Math.max(1, Math.min(50, +m[1])) : 3;
  }

  function yourPart(card, mech, isA) {
    if (mech === 'sealed') return 'Lock in your secret pick or answer below — both sides reveal together once you’re both ready.';
    if (mech === 'luck') return isA ? 'Take the first roll or card draw on the table, then bank or pass the turn.' : 'Watch their roll and get ready for your turn at the dice or deck.';
    if (mech === 'canvas') return isA ? 'Lock an optional secret target and sketch or drop emoji clues on the shared canvas.' : 'Watch the canvas and send your guesses below.';
    if (mech === 'dial') return isA ? 'You see the hidden spot on the spectrum — type a clue to guide your partner’s dial.' : 'Wait for the clue, then slide the dial to where you think the hidden spot is.';
    return isA ? 'You kick off Round 1 — write your opening word, clue, or line below.' : 'Watch for the opening move, then fire back your turn.';
  }

  function byId(id) {
    return (WG && WG.GAMES && WG.GAMES.find(x => x.id === id)) || null;
  }

  function pickSeeded(rnd, mode, opts) {
    opts = opts || {};
    const list = (WG && WG.GAMES) || [];
    const m = mode || 'playful';
    const seen = new Set(opts.exclude || []);
    const base = list.filter(x => x.modes.includes(m));
    const safe = opts.safeOnly ? base.filter(x => x.content_flag !== 'vulnerable') : base;
    const byVibe = x => !opts.vibe || opts.vibe === 'all' || x.vibe_family === opts.vibe;
    let pool = safe.filter(x => !seen.has(x.id) && byVibe(x));
    if (!pool.length) pool = safe.filter(x => !seen.has(x.id));
    if (!pool.length) pool = safe.length ? safe : base;
    const curated = pool.filter(x => x.curated);
    const src = (curated.length && rnd() < 0.7) ? curated : pool;
    return src[Math.floor(rnd() * src.length)] || list[0];
  }

  function start(r, rnd, card) {
    const c = card || (WG && WG.GAMES[0]);
    const mech = mechanicOf(c);
    const scored = hasPoints(c, mech);
    const goal = scored ? targetPoints(c) : 0;
    const bKey = r.B || 'partner';
    r.wcard = JSON.parse(JSON.stringify(c));
    r.data = {
      cardId: c.id,
      mech,
      scored,
      goal,
      mode: r.wmode || (c.modes && c.modes[0]) || 'playful',
      vibe: r.wvibe || 'all',
      roundNo: 1,
      score: { [r.A]: 0, [bKey]: 0 },
      entries: [],
      shown: [],
      passed: 0
    };
    if (mech === 'sealed') {
      r.step = 'answer';
      r.turn = null;
    } else if (mech === 'duet') {
      r.step = 'play';
      r.turn = r.A;
      r.data.prompt = '';
    } else if (mech === 'luck') {
      r.step = 'play';
      r.turn = r.A;
      r.data.pot = 0;
      r.data.lastRoll = null;
      r.data.history = [];
    } else if (mech === 'canvas') {
      r.step = 'draw';
      r.turn = null;
      r.data.strokes = [];
      r.data.guesses = [];
      r.data.caption = '';
    } else if (mech === 'dial') {
      r.step = 'clue';
      r.turn = r.A;
      r.priv[r.A] = Object.assign({}, r.priv[r.A], { target: Math.round(5 + rnd() * 90) });
      r.data.scale = ['Low / Calm', 'High / Intense'];
      r.data.clue = '';
      r.data.marker = null;
      r.data.target = null;
    }
  }

  function act(r, m, a, S, seedFn) {
    const d = r.data, c = r.wcard || {}, other = (m === r.A ? r.B : r.A) || m;
    const E = msg => { const e = new Error(msg); e.room = 1; throw e; };
    const soloNow = !!r.solo || Object.keys((S && S.members) || {}).length < 2;

    if (a.do === 'end') { r.step = 'done'; r.turn = null; return true; }

    if (a.do === 'pass') {
      d.passed = (d.passed || 0) + 1;
      d.roundNo = (d.roundNo || 1) + 1;
      r.seal = {}; r.open = {};
      if (d.mech === 'dial') {
        if (r.B) { const t = r.A; r.A = r.B; r.B = t; }
        r.turn = r.A;
        r.step = 'clue'; d.clue = ''; d.marker = null; d.target = null;
        r.priv[r.A] = { target: Math.round(5 + seedFn(r.id + ':dial:' + d.roundNo)() * 90) };
      } else if (d.mech === 'canvas') {
        d.strokes = []; d.guesses = []; r.step = 'draw';
      } else if (d.mech === 'sealed') {
        d.topic = ''; r.step = 'answer';
      } else if (r.turn) {
        r.turn = other;
      }
      return;
    }

    if (a.do === 'point') {
      const who = (a.who && a.who === other) ? other : m;
      d.score[who] = (d.score[who] || 0) + 1;
      if (d.goal && d.score[who] >= d.goal) {
        d.winner = who;
        d.result = ((S && S.members && S.members[who] && S.members[who].name) || 'Winner') + ' reached ' + d.score[who] + '!';
      }
      return;
    }

    if (d.mech === 'sealed') {
      const sk = 's' + d.roundNo;
      if (a.do === 'answer' && r.step === 'answer') {
        const v = txt(a.text, 800); if (!v) E('Write something first, or pass');
        (r.seal[sk] = r.seal[sk] || {})[m] = v;
        const needed = soloNow ? 1 : Math.max(1, Object.keys((S && S.members) || {}).length);
        if (Object.keys(r.seal[sk]).length >= needed) {
          r.open[sk] = r.seal[sk]; delete r.seal[sk];
          d.shown.push({ n: d.roundNo, prompt: d.topic || '', a: r.open[sk], notes: {} });
          r.step = 'reveal';
        }
        return;
      }
      if (a.do === 'revealNow' && r.step === 'answer' && r.seal[sk] && Object.keys(r.seal[sk]).length) {
        r.open[sk] = r.seal[sk]; delete r.seal[sk];
        d.shown.push({ n: d.roundNo, prompt: d.topic || '', a: r.open[sk], notes: {} });
        r.step = 'reveal';
        return;
      }
      if (a.do === 'withdraw' && r.step === 'answer' && r.seal[sk]) {
        delete r.seal[sk][m]; return;
      }
      if (a.do === 'topic') {
        d.topic = txt(a.text, 160); return;
      }
      if (a.do === 'note' && r.step === 'reveal' && d.shown.length) {
        const last = d.shown[d.shown.length - 1];
        last.notes[m] = txt(a.text, 240);
        return;
      }
      if (a.do === 'next' && r.step === 'reveal') {
        d.roundNo++; d.topic = ''; r.step = 'answer'; return;
      }
      return;
    }

    if (d.mech === 'duet') {
      if (a.do === 'entry') {
        const v = txt(a.text, 600); if (!v) E('Write your turn first');
        const tag = txt(a.tag, 60);
        d.entries.push({ n: d.entries.length + 1, by: m, text: v, tag });
        if (d.entries.length > 80) d.entries.shift();
        r.turn = other;
        d.roundNo = Math.floor(d.entries.length / 2) + 1;
        return;
      }
      if (a.do === 'secret') {
        r.priv[m] = Object.assign({}, r.priv[m], { secret: txt(a.text, 160) });
        d.hasSecret = Object.assign({}, d.hasSecret, { [m]: !!(r.priv[m].secret) });
        return;
      }
      if (a.do === 'revealSecret') {
        const sc = (r.priv[m] || {}).secret;
        if (sc) {
          d.entries.push({ n: d.entries.length + 1, by: m, text: '🔓 Secret revealed: ' + sc, revealed: true });
          r.priv[m].secret = ''; d.hasSecret[m] = false;
        }
        return;
      }
      return;
    }

    if (d.mech === 'luck') {
      const rnd = seedFn(r.id + ':luck:' + (r.acts || 0) + ':' + d.history.length);
      const pName = (S && S.members && S.members[m] && S.members[m].name) || 'Player';
      if (a.do === 'roll') {
        const cnt = Math.max(1, Math.min(5, +a.count || +a.i || 1));
        const dice = []; for (let i = 0; i < cnt; i++) dice.push(1 + Math.floor(rnd() * 6));
        const sum = dice.reduce((x, y) => x + y, 0);
        const bust = cnt === 1 && dice[0] === 1 && /pig/i.test(c.title || '');
        d.pot = bust ? 0 : (d.pot || 0) + sum;
        d.lastRoll = { kind: 'dice', by: m, dice, sum, bust };
        d.history.push(`${pName} rolled ${dice.join(', ')}${bust ? ' (1 — turn pot lost!)' : ''}`);
        if (d.history.length > 24) d.history.shift();
        if (bust) r.turn = other;
        return;
      }
      if (a.do === 'bank') {
        const add = d.pot || 0;
        d.score[m] = (d.score[m] || 0) + add;
        d.history.push(`${pName} banked +${add} (total ${d.score[m]})`);
        if (d.history.length > 24) d.history.shift();
        d.pot = 0; d.lastRoll = null; r.turn = other;
        if (d.goal && d.score[m] >= d.goal) {
          d.winner = m; d.result = pName + ' wins with ' + d.score[m] + '!';
        }
        return;
      }
      if (a.do === 'card') {
        const rank = RANKS[Math.floor(rnd() * RANKS.length)], suit = SUITS[Math.floor(rnd() * SUITS.length)];
        d.lastRoll = { kind: 'card', by: m, card: rank + suit };
        d.history.push(`${pName} drew ${rank}${suit}`);
        if (d.history.length > 24) d.history.shift();
        return;
      }
      if (a.do === 'coin') {
        const face = rnd() < 0.5 ? 'Heads' : 'Tails';
        d.lastRoll = { kind: 'coin', by: m, face };
        d.history.push(`${pName} flipped ${face}`);
        if (d.history.length > 24) d.history.shift();
        return;
      }
      if (a.do === 'turn') { d.pot = 0; r.turn = other; return; }
      return;
    }

    if (d.mech === 'canvas') {
      if (a.do === 'stroke' && Array.isArray(a.pts)) {
        const pts = a.pts.slice(0, 400).map(p => [Math.max(0, Math.min(100, +p[0] || 0)), Math.max(0, Math.min(100, +p[1] || 0))]);
        if (pts.length) d.strokes.push({ c: /^#[0-9a-fA-F]{3,6}$/.test(a.c || '') ? a.c : '#3b2a20', w: Math.max(1, Math.min(8, +a.w || 2)), pts, by: m });
        if (d.strokes.length > 240) d.strokes.shift();
        return;
      }
      if (a.do === 'undo') {
        for (let i = d.strokes.length - 1; i >= 0; i--) { if (!d.strokes[i].by || d.strokes[i].by === m) { d.strokes.splice(i, 1); break; } }
        return;
      }
      if (a.do === 'clear') { d.strokes = []; return; }
      if (a.do === 'guess') {
        const v = txt(a.text, 240); if (!v) return;
        d.guesses.push({ by: m, text: v });
        if (d.guesses.length > 40) d.guesses.shift();
        return;
      }
      if (a.do === 'secret') {
        r.priv[m] = Object.assign({}, r.priv[m], { secret: txt(a.text, 140) });
        d.drawer = m;
        return;
      }
      if (a.do === 'reveal') {
        const sc = (r.priv[d.drawer || m] || {}).secret;
        if (sc) { d.guesses.push({ by: d.drawer || m, text: '🎨 Answer: ' + sc, hit: true }); r.priv[d.drawer || m].secret = ''; }
        return;
      }
      return;
    }

    if (d.mech === 'dial') {
      if (a.do === 'scale') {
        const l = txt(a.left, 40), rt = txt(a.right, 40);
        if (l && rt) d.scale = [l, rt];
        return;
      }
      if (a.do === 'clue' && r.step === 'clue') {
        if (m !== r.A && !soloNow) E('not your turn to give the clue');
        d.clue = txt(a.text, 120); if (!d.clue) E('Write a clue first');
        r.step = 'place'; r.turn = r.B || r.A;
        return;
      }
      if (a.do === 'place' && r.step === 'place') {
        if (m !== r.B && !soloNow) E('waiting for your partner to place the dial');
        d.marker = clamp(a.v);
        d.target = r.priv[r.A].target;
        const diff = Math.abs(d.target - d.marker);
        if (diff <= 10) { d.score[r.A] = (d.score[r.A] || 0) + 1; if (r.B) d.score[r.B] = (d.score[r.B] || 0) + 1; }
        r.step = 'reveal'; r.turn = null;
        return;
      }
      if (a.do === 'swap' && r.step === 'reveal') {
        d.roundNo++;
        if (r.B) { const t = r.A; r.A = r.B; r.B = t; }
        r.turn = r.A;
        r.priv[r.A] = { target: Math.round(5 + seedFn(r.id + ':dial:' + d.roundNo)() * 90) };
        d.clue = ''; d.marker = null; d.target = null; r.step = 'clue';
        return;
      }
    }
  }

  function keepOf(r) {
    const c = r.wcard, d = r.data || {};
    if (!c || c.content_flag === 'vulnerable') return null;
    if (d.mech === 'sealed' && d.shown && d.shown.length) {
      const s = d.shown[d.shown.length - 1];
      return { kind: 'answer', title: c.title, body: Object.values(s.a || {}).join('\n—\n').slice(0, 500) };
    }
    if (d.mech === 'duet' && d.entries && d.entries.length) {
      return { kind: 'story', title: c.title, body: d.entries.slice(-6).map(e => e.text).join('\n').slice(0, 500) };
    }
    return null;
  }

  const API = { mechanicOf, hasPoints, targetPoints, yourPart, byId, pickSeeded, start, act, keepOf };
  if (typeof module === 'object' && module.exports) module.exports = API; else g.OLU_WHEEL_ENGINE = API;
})(typeof self !== 'undefined' ? self : this);
