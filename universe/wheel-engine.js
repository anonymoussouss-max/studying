/* Our Little Universe: Interactive Table Engine for all 550 Game Wheel games + WebRTC TURN Relay & Sleep VC Engine.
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

  // ---------- Built-in WebRTC TURN Relay + Overnight Sleep VC Engine (Locked Phones & Nightstand Curtain) ----------
  const DEFAULT_STUN = [
    { urls: 'stun:stun.cloudflare.com:3478' },
    { urls: 'stun:stun.l.google.com:19302' }
  ];
  const DEFAULT_TURN = [
    {
      urls: [
        'turn:standard.relay.metered.ca:80',
        'turn:standard.relay.metered.ca:80?transport=tcp',
        'turn:standard.relay.metered.ca:443',
        'turns:standard.relay.metered.ca:443?transport=tcp'
      ],
      username: '49d34b1b5a4a56074b5030e7',
      credential: '5fancvJCXEWZwlvK'
    },
    {
      urls: [
        'turn:global.relay.metered.ca:80',
        'turn:global.relay.metered.ca:80?transport=tcp',
        'turn:global.relay.metered.ca:443',
        'turns:global.relay.metered.ca:443?transport=tcp'
      ],
      username: '49d34b1b5a4a56074b5030e7',
      credential: '5fancvJCXEWZwlvK'
    }
  ];

  function mergeIceServers(existing, extras) {
    const out = [];
    const seenUrls = new Set();
    for (const s of [].concat(existing || [], extras || [])) {
      if (!s || !s.urls) continue;
      const list = [].concat(s.urls).map(u => String(u || '').trim()).filter(u => u && !/:53(\?|$)/.test(u));
      const fresh = list.filter(u => {
        const key = u + '|' + (s.username || '');
        if (seenUrls.has(key)) return false;
        seenUrls.add(key);
        return true;
      });
      if (!fresh.length) continue;
      const entry = { urls: Array.isArray(s.urls) ? fresh : fresh[0] };
      if (s.username != null) entry.username = String(s.username);
      if (s.credential != null) entry.credential = String(s.credential);
      out.push(entry);
    }
    return out;
  }

  function mergeIceConfig(cfg, forceRelay) {
    const base = (cfg && typeof cfg === 'object') ? Object.assign({}, cfg) : {};
    base.iceServers = mergeIceServers(
      (Array.isArray(base.iceServers) && base.iceServers.length) ? base.iceServers : DEFAULT_STUN,
      DEFAULT_TURN
    );
    if (base.iceCandidatePoolSize == null) base.iceCandidatePoolSize = 1;
    if (forceRelay) base.iceTransportPolicy = 'relay';
    return base;
  }

  // Builds a tiny 0.5-second 8 kHz 16-bit mono WAV with ±1 LSB (-90 dBFS) dither.
  // Played at volume 0.01 (-130 dBFS total: physically silent, non-zero PCM) so iOS Safari & Android Chrome
  // keep the WebRTC audio & network process alive all night while the phone screen is locked and both people are quiet.
  function makeKeepAliveWavBytes() {
    const rate = 8000, samples = 4000, dataLen = samples * 2;
    const buf = new ArrayBuffer(44 + dataLen);
    const dv = new DataView(buf);
    const putStr = (off, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); };
    putStr(0, 'RIFF');
    dv.setUint32(4, 36 + dataLen, true);
    putStr(8, 'WAVE');
    putStr(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true);
    dv.setUint32(24, rate, true);
    dv.setUint32(28, rate * 2, true);
    dv.setUint16(32, 2, true);
    dv.setUint16(34, 16, true);
    putStr(36, 'data');
    dv.setUint32(40, dataLen, true);
    for (let i = 0; i < samples; i++) {
      dv.setInt16(44 + i * 2, (i & 1) === 0 ? 1 : -1, true);
    }
    return new Uint8Array(buf);
  }

  function installBrowserTurnRelay(win) {
    if (!win || win.__oluTurnRelayInstalled) return;
    win.__oluTurnRelayInstalled = true;

    const RELAY_KEY = 'olu-force-relay';
    let autoRelayUntil = 0;
    const isForceRelayPref = () => {
      try { return !!(win.localStorage && win.localStorage.getItem(RELAY_KEY) === '1'); } catch (e) { return false; }
    };
    const setForceRelayPref = on => {
      try { if (win.localStorage) win.localStorage.setItem(RELAY_KEY, on ? '1' : '0'); } catch (e) {}
    };
    const shouldForceRelayNow = () => isForceRelayPref() || Date.now() < autoRelayUntil;

    // ---- Sleep VC State: protects active WebRTC calls when locked phones pause SSE (/api/events) after 60s ----
    let activeCallPC = null;
    let activeCallDisconnectedAt = 0;
    let lastLiveCall = null;
    let lastRawViewJson = '';
    let lastViewListener = null;
    let serverSaidLeft = false;
    let userHungUpLocally = false;
    let wakeLockSentinel = null;
    let keepAliveAudio = null;
    let keepAliveWavUrl = '';
    let keepAliveGuardTimer = null;
    let audioWatchdogTimer = null;
    let serverEndGraceTimer = null;

    function isCallPcAlive(pc) {
      if (!pc || pc.signalingState === 'closed') return false;
      const st = pc.connectionState || pc.iceConnectionState || 'new';
      if (st === 'connected' || st === 'completed' || st === 'connecting' || st === 'checking' || st === 'new') return true;
      if (st === 'disconnected') {
        return !activeCallDisconnectedAt || (Date.now() - activeCallDisconnectedAt) < 45000;
      }
      return false;
    }

    async function acquireSleepWakeLock() {
      const nav = win.navigator;
      const doc = win.document;
      if (!nav || !nav.wakeLock || typeof nav.wakeLock.request !== 'function') return;
      if (doc && doc.hidden) return;
      if (wakeLockSentinel && !wakeLockSentinel.released) return;
      try {
        wakeLockSentinel = await nav.wakeLock.request('screen');
        if (wakeLockSentinel && typeof wakeLockSentinel.addEventListener === 'function') {
          wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
        }
      } catch (e) {}
    }

    function releaseSleepWakeLock() {
      if (wakeLockSentinel) {
        try { wakeLockSentinel.release(); } catch (e) {}
        wakeLockSentinel = null;
      }
    }

    function syncMediaSession(active) {
      const nav = win.navigator;
      if (!nav || !nav.mediaSession) return;
      try {
        if (active) {
          if (typeof win.MediaMetadata === 'function') {
            nav.mediaSession.metadata = new win.MediaMetadata({
              title: 'Sleep Call · Our Little Universe',
              artist: 'Voice call active 🌙'
            });
          }
          nav.mediaSession.playbackState = 'playing';
          if (typeof nav.mediaSession.setActionHandler === 'function') {
            nav.mediaSession.setActionHandler('play', () => {
              resumeCallAudioElements();
            });
            nav.mediaSession.setActionHandler('pause', () => {
              // Keep background WebRTC audio alive if lock screen nudges pause
              resumeCallAudioElements();
            });
          }
        } else {
          nav.mediaSession.playbackState = 'none';
          nav.mediaSession.metadata = null;
        }
      } catch (e) {}
    }

    function resumeCallAudioElements() {
      const doc = win.document;
      if (keepAliveAudio && keepAliveAudio.paused) {
        try { keepAliveAudio.play().catch(() => {}); } catch (e) {}
      }
      if (doc) {
        const ca = doc.getElementById('callaudio');
        if (ca) {
          ca.setAttribute('playsinline', '');
          ca.setAttribute('webkit-playsinline', '');
          if (ca.srcObject && ca.paused) {
            try { ca.play().catch(() => {}); } catch (e) {}
          }
        }
      }
    }

    function startBackgroundAudioKeepAlive() {
      const doc = win.document;
      if (!doc || typeof doc.createElement !== 'function') return;
      try {
        if (!keepAliveAudio) {
          if (!keepAliveWavUrl && typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
            keepAliveWavUrl = URL.createObjectURL(new Blob([makeKeepAliveWavBytes()], { type: 'audio/wav' }));
          }
          if (!keepAliveWavUrl) return;
          const a = doc.createElement('audio');
          a.src = keepAliveWavUrl;
          a.loop = true;
          a.volume = 0.01;
          a.setAttribute('playsinline', '');
          a.setAttribute('webkit-playsinline', '');
          a.setAttribute('aria-hidden', 'true');
          a.style.display = 'none';
          if (doc.body) doc.body.appendChild(a);
          keepAliveAudio = a;
        }
        const p = keepAliveAudio.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (e) {}

      syncMediaSession(true);
      acquireSleepWakeLock();

      if (!audioWatchdogTimer) {
        audioWatchdogTimer = setInterval(() => {
          if (!isCallPcAlive(activeCallPC)) return;
          resumeCallAudioElements();
        }, 5000);
      }
      if (keepAliveGuardTimer) clearTimeout(keepAliveGuardTimer);
      keepAliveGuardTimer = setTimeout(() => {
        if (!isCallPcAlive(activeCallPC)) stopSleepCallGuards();
      }, 50000);
    }

    function closeSleepCurtain() {
      const doc = win.document;
      if (!doc) return;
      const el = doc.getElementById('olu-sleep-curtain');
      if (el) el.remove();
    }

    function stopSleepCallGuards() {
      if (keepAliveGuardTimer) { clearTimeout(keepAliveGuardTimer); keepAliveGuardTimer = null; }
      if (serverEndGraceTimer) { clearTimeout(serverEndGraceTimer); serverEndGraceTimer = null; }
      if (audioWatchdogTimer) { clearInterval(audioWatchdogTimer); audioWatchdogTimer = null; }
      if (keepAliveAudio) {
        try { keepAliveAudio.pause(); } catch (e) {}
      }
      syncMediaSession(false);
      releaseSleepWakeLock();
      closeSleepCurtain();
    }

    function openSleepCurtain() {
      const doc = win.document;
      if (!doc || !doc.body || doc.getElementById('olu-sleep-curtain')) return;
      acquireSleepWakeLock();
      startBackgroundAudioKeepAlive();
      const curtain = doc.createElement('div');
      curtain.id = 'olu-sleep-curtain';
      curtain.setAttribute('role', 'dialog');
      curtain.setAttribute('aria-label', 'Sleep call screen');
      curtain.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000;color:rgba(251,239,230,.34);display:grid;place-items:center;text-align:center;padding:1.5rem;user-select:none;-webkit-user-select:none;touch-action:manipulation';

      const inner = doc.createElement('div');
      inner.style.cssText = 'max-width:20rem;font-family:inherit;transition:transform 1s ease';
      const paintText = () => {
        const st = (activeCallPC && activeCallPC.connectionState) || 'connecting';
        const micBtn = doc.querySelector('#callbar [data-callctl="mic"]');
        const muted = micBtn && micBtn.getAttribute('aria-pressed') === 'true';
        inner.innerHTML = `<p style="font-size:1.5rem;margin:0 0 .35rem">🌙</p>` +
          `<p style="margin:0 0 .3rem;font-size:.92rem;color:rgba(251,239,230,.46)">Sleep call ${st === 'connected' ? 'connected' : 'active'} · ${muted ? 'Mic muted' : 'Mic on'}</p>` +
          `<p style="margin:0;font-size:.76rem;line-height:1.45">You can lock your phone screen now or leave this dark screen on.<br>Double-tap anywhere to wake.</p>`;
      };
      paintText();
      curtain.appendChild(inner);
      doc.body.appendChild(curtain);

      let lastTap = 0;
      const shiftT = setInterval(() => {
        if (!curtain.isConnected) { clearInterval(shiftT); return; }
        const dx = Math.round((Math.random() - 0.5) * 14);
        const dy = Math.round((Math.random() - 0.5) * 18);
        inner.style.transform = `translate(${dx}px, ${dy}px)`;
        paintText();
      }, 30000);

      curtain.addEventListener('click', ev => {
        ev.preventDefault();
        ev.stopPropagation();
        const now = Date.now();
        if (now - lastTap < 480) {
          clearInterval(shiftT);
          curtain.remove();
        }
        lastTap = now;
      }, true);
    }

    function transformViewEventData(rawStr) {
      if (typeof rawStr !== 'string' || !rawStr) return rawStr;
      lastRawViewJson = rawStr;
      let parsed;
      try { parsed = JSON.parse(rawStr); } catch (e) { return rawStr; }
      if (!parsed || typeof parsed !== 'object') return rawStr;

      const c = parsed.call;
      if (c && c.st === 'live') {
        lastLiveCall = c;
        serverSaidLeft = false;
        userHungUpLocally = false;
        return rawStr;
      }

      // Explicit hangup, decline, or missed call: let it end immediately
      if (c && c.st === 'ended' && (c.endedBy || (c.why && c.why !== 'left'))) {
        lastLiveCall = null;
        serverSaidLeft = false;
        stopSleepCallGuards();
        return rawStr;
      }

      // Server auto-ended the call solely because a locked phone paused SSE (/api/events) after 60s ('left' with no endedBy):
      // Keep the call alive in the client view as long as the direct/TURN WebRTC audio connection itself is still alive!
      const isLeftTimeout = !c || (c.st === 'ended' && c.why === 'left' && !c.endedBy);
      if (isLeftTimeout && !userHungUpLocally && lastLiveCall && isCallPcAlive(activeCallPC)) {
        serverSaidLeft = true;
        parsed.call = lastLiveCall;
        if (parsed.here && typeof parsed.here === 'object') {
          for (const k of Object.keys(parsed.here)) {
            if (parsed.here[k] && typeof parsed.here[k] === 'object') {
              parsed.here[k] = Object.assign({}, parsed.here[k], { here: true, reconnecting: false });
            }
          }
        }
        return JSON.stringify(parsed);
      }

      if (!c || c.st === 'ended') {
        lastLiveCall = null;
        serverSaidLeft = false;
      }
      return rawStr;
    }

    function flushServerEndedIfPcDied() {
      if (!serverSaidLeft || isCallPcAlive(activeCallPC)) return;
      lastLiveCall = null;
      serverSaidLeft = false;
      stopSleepCallGuards();
      if (typeof lastViewListener === 'function' && lastRawViewJson) {
        try { lastViewListener({ type: 'view', data: lastRawViewJson }); } catch (e) {}
      }
    }

    // 1) Wrap EventSource so SSE timeouts when either phone locks its screen never hang up a working WebRTC sleep call
    const NativeES = win.EventSource;
    if (typeof NativeES === 'function') {
      const WrappedES = function (url, esCfg) {
        const es = esCfg !== undefined ? new NativeES(url, esCfg) : new NativeES(url);
        if (typeof es.addEventListener === 'function') {
          const origAdd = es.addEventListener.bind(es);
          es.addEventListener = function (type, listener, options) {
            if (type === 'view' && typeof listener === 'function') {
              const wrapped = function (ev) {
                lastViewListener = listener;
                const nextData = transformViewEventData(ev && ev.data);
                if (nextData !== (ev && ev.data)) {
                  return listener.call(this, { type: 'view', data: nextData });
                }
                return listener.call(this, ev);
              };
              return origAdd(type, wrapped, options);
            }
            return origAdd(type, listener, options);
          };
        }
        return es;
      };
      WrappedES.prototype = NativeES.prototype;
      WrappedES.CONNECTING = NativeES.CONNECTING;
      WrappedES.OPEN = NativeES.OPEN;
      WrappedES.CLOSED = NativeES.CLOSED;
      win.EventSource = WrappedES;
    }

    // 2) Ensure /api/turn always returns working TURN servers even if Worker secrets aren't set or Worker is older
    if (typeof win.fetch === 'function') {
      const origFetch = win.fetch.bind(win);
      const makeJsonResp = obj => {
        const body = JSON.stringify(obj);
        if (typeof Response === 'function') {
          return new Response(body, { status: 200, headers: { 'content-type': 'application/json' } });
        }
        return { ok: true, status: 200, json: async () => obj, clone() { return this; } };
      };
      win.fetch = async function (input, init) {
        const urlStr = typeof input === 'string' ? input : (input && input.url) || '';
        if (!/\/api\/turn(?:\?|$)/.test(urlStr)) {
          return origFetch(input, init);
        }
        try {
          const r = await origFetch(input, init);
          if (r && r.ok) {
            const j = await (typeof r.clone === 'function' ? r.clone() : r).json().catch(() => null);
            const merged = mergeIceServers(j && Array.isArray(j.iceServers) ? j.iceServers : [], DEFAULT_TURN);
            return makeJsonResp({ iceServers: merged });
          }
        } catch (e) {}
        return makeJsonResp({ iceServers: DEFAULT_TURN });
      };
    }

    // 3) Wrap RTCPeerConnection for TURN injection, auto relay-only failover, and sleep-call lifecycle tracking
    const NativePC = win.RTCPeerConnection || win.webkitRTCPeerConnection;
    if (typeof NativePC === 'function') {
      const WrappedPC = function (config, constraints) {
        const finalCfg = mergeIceConfig(config, shouldForceRelayNow());
        const pc = constraints !== undefined ? new NativePC(finalCfg, constraints) : new NativePC(finalCfg);

        activeCallPC = pc;
        activeCallDisconnectedAt = 0;
        userHungUpLocally = false;
        acquireSleepWakeLock();

        let stallTimer = null;
        const clearStall = () => { if (stallTimer) { clearTimeout(stallTimer); stallTimer = null; } };

        const promoteToRelay = () => {
          autoRelayUntil = Date.now() + 3 * 60e3;
          if (finalCfg.iceTransportPolicy !== 'relay' && typeof pc.setConfiguration === 'function') {
            try {
              finalCfg.iceTransportPolicy = 'relay';
              pc.setConfiguration(finalCfg);
            } catch (e) {}
          }
        };

        if (typeof pc.restartIce === 'function') {
          const origRestart = pc.restartIce.bind(pc);
          pc.restartIce = function () {
            promoteToRelay();
            return origRestart();
          };
        }

        if (typeof pc.close === 'function') {
          const origClose = pc.close.bind(pc);
          pc.close = function () {
            clearStall();
            if (activeCallPC === pc) {
              activeCallPC = null;
              activeCallDisconnectedAt = 0;
              flushServerEndedIfPcDied();
              stopSleepCallGuards();
            }
            return origClose();
          };
        }

        if (typeof pc.addEventListener === 'function') {
          pc.addEventListener('connectionstatechange', () => {
            const st = pc.connectionState;
            if (st === 'connected') {
              clearStall();
              activeCallDisconnectedAt = 0;
              if (serverEndGraceTimer) { clearTimeout(serverEndGraceTimer); serverEndGraceTimer = null; }
              startBackgroundAudioKeepAlive();
              resumeCallAudioElements();
            } else if (st === 'disconnected') {
              if (!activeCallDisconnectedAt) activeCallDisconnectedAt = Date.now();
              if (serverSaidLeft) {
                if (serverEndGraceTimer) clearTimeout(serverEndGraceTimer);
                serverEndGraceTimer = setTimeout(() => {
                  if (pc === activeCallPC && pc.connectionState !== 'connected') flushServerEndedIfPcDied();
                }, 22000);
              }
            } else if (st === 'failed') {
              clearStall();
              promoteToRelay();
              if (serverSaidLeft) {
                if (serverEndGraceTimer) clearTimeout(serverEndGraceTimer);
                serverEndGraceTimer = setTimeout(() => {
                  if (pc === activeCallPC && pc.connectionState !== 'connected') flushServerEndedIfPcDied();
                }, 6000);
              }
            } else if (st === 'closed') {
              clearStall();
              if (pc === activeCallPC) {
                activeCallPC = null;
                flushServerEndedIfPcDied();
                stopSleepCallGuards();
              }
            } else if (st === 'connecting') {
              clearStall();
              stallTimer = setTimeout(() => {
                if (pc.connectionState === 'connecting') promoteToRelay();
              }, 9000);
            }
          });
        }

        return pc;
      };
      WrappedPC.prototype = NativePC.prototype;
      try { Object.setPrototypeOf(WrappedPC, NativePC); } catch (e) {}
      if (typeof NativePC.generateCertificate === 'function') {
        WrappedPC.generateCertificate = NativePC.generateCertificate.bind(NativePC);
      }
      win.RTCPeerConnection = WrappedPC;
    }

    // 4) UI hooks: start background audio inside user gesture, add 🌙 Sleep button on #callbar, and Force-Relay toggle in Hang out
    const doc = win.document;
    if (doc && typeof doc.addEventListener === 'function') {
      doc.addEventListener('click', ev => {
        const t = ev.target && ev.target.closest && ev.target.closest('[data-call],[data-callctl],[data-olu-relay-toggle],[data-olu-sleep],[data-leaveroom],#leavebtn');
        if (!t) return;
        const d = t.dataset || {};

        if (d.oluRelayToggle) {
          ev.preventDefault();
          ev.stopPropagation();
          const next = !isForceRelayPref();
          setForceRelayPref(next);
          if (!next) autoRelayUntil = 0;
          paintCallOverlays();
          return;
        }

        if (d.oluSleep) {
          ev.preventDefault();
          ev.stopPropagation();
          openSleepCurtain();
          return;
        }

        // Direct user gesture on Call / Answer / Retry: unlock silent background audio & WakeLock for iOS/Android immediately
        if (d.call || d.callctl === 'accept-voice' || d.callctl === 'accept-video' || d.callctl === 'retry') {
          userHungUpLocally = false;
          startBackgroundAudioKeepAlive();
          resumeCallAudioElements();
          return;
        }

        if (d.callctl === 'hang' || d.callctl === 'decline' || d.leaveroom || t.id === 'leavebtn') {
          userHungUpLocally = true;
          lastLiveCall = null;
          serverSaidLeft = false;
          stopSleepCallGuards();
        }
      }, true);

      doc.addEventListener('visibilitychange', () => {
        if (!doc.hidden && isCallPcAlive(activeCallPC)) {
          acquireSleepWakeLock();
          resumeCallAudioElements();
        }
      });

      const paintCallOverlays = () => {
        // A) Add 🌙 Sleep button to #callbar controls whenever a call is live or connecting
        const callbar = doc.getElementById('callbar');
        if (callbar) {
          const ca = doc.getElementById('callaudio');
          if (ca && !ca.hasAttribute('playsinline')) {
            ca.setAttribute('playsinline', '');
            ca.setAttribute('webkit-playsinline', '');
          }
          const cctl = callbar.querySelector('.cctl');
          const hangBtn = cctl && cctl.querySelector('[data-callctl="hang"]');
          if (cctl && hangBtn && !cctl.querySelector('[data-olu-sleep]')) {
            const sb = doc.createElement('button');
            sb.type = 'button';
            sb.setAttribute('data-olu-sleep', '1');
            sb.title = 'Dim screen to pure black & keep call alive while your phone sleeps';
            sb.textContent = '🌙 Sleep';
            cctl.insertBefore(sb, hangBtn);
          }
        }

        // B) Add Relay status + Force Relay toggle inside Hang out sheet
        const sheet = doc.getElementById('sheet');
        const sheetIn = doc.getElementById('sheetin');
        if (!sheet || !sheetIn || sheet.dataset.kind !== 'hang') return;
        const forced = isForceRelayPref();
        const autoActive = !forced && Date.now() < autoRelayUntil;
        const stateKey = (forced ? '1' : '0') + ':' + (autoActive ? '1' : '0');
        let bar = sheetIn.querySelector('[data-olu-relay-box]');
        if (bar && bar.dataset.state === stateKey) return;
        if (!bar) {
          const h3 = [...sheetIn.querySelectorAll('h3')].find(x => /talk/i.test(x.textContent || ''));
          if (!h3) return;
          bar = doc.createElement('p');
          bar.className = 'small';
          bar.setAttribute('data-olu-relay-box', '1');
          bar.style.cssText = 'display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;margin:.25rem 0 .55rem';
          const next = h3.nextElementSibling;
          if (next) next.after(bar);
          else h3.after(bar);
        }
        bar.dataset.state = stateKey;
        const label = forced
          ? '🔒 Relay-only: ON · Sleep-call ready'
          : (autoActive ? '🔒 Auto-switched to Relay · Sleep-call ready' : '🟢 Voice relay & sleep-call guard active');
        bar.innerHTML = `<span>${label}</span><button type="button" data-olu-relay-toggle="1" aria-pressed="${forced}" style="min-height:30px;padding:.15rem .65rem;font-size:.8rem;border-radius:999px">${forced ? 'Switch to Auto' : 'Force Relay (strict Wi-Fi)'}</button>`;
      };

      if (typeof win.MutationObserver === 'function') {
        const startObserver = () => {
          if (!doc.body) return;
          new win.MutationObserver(paintCallOverlays).observe(doc.body, { childList: true, subtree: true });
        };
        if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', startObserver);
        else startObserver();
      }
    }
  }

  const API = {
    mechanicOf, hasPoints, targetPoints, yourPart, byId, pickSeeded, start, act, keepOf,
    DEFAULT_TURN, mergeIceServers, mergeIceConfig, makeKeepAliveWavBytes, installBrowserTurnRelay
  };
  if (typeof module === 'object' && module.exports) {
    module.exports = API;
  } else {
    g.OLU_WHEEL_ENGINE = API;
    if (typeof window !== 'undefined' && typeof document !== 'undefined') installBrowserTurnRelay(window);
  }
})(typeof self !== 'undefined' ? self : this);
