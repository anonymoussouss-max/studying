/* Music in Our Little Universe: the official YouTube player in a small drawer (full songs, no sign-in needed).
   Only a provider name and a validated playlist id are ever stored or shared; the player address is built here from fixed hosts.
   Each listener controls their own device. A cue from either person counts down on both devices and then starts each one's player. */
(function (g) {
  'use strict';
  const SPOTIFY_ID = /^[A-Za-z0-9]{22}$/, YT_LIST = /^[A-Za-z0-9_-]{12,64}$/;

  // ---------- link parsing (also used by the tests) ----------
  function parse(raw) {
    const s = String(raw || '').trim();
    if (!s) return { err: 'Paste a Spotify or YouTube playlist link first.' };
    const uri = s.match(/^spotify:playlist:([A-Za-z0-9]+)$/);
    if (uri) return { err: SPOTIFY_GONE };
    let u; try { u = new URL(/^[a-z]+:\/\//i.test(s) ? s : 'https://' + s); } catch (e) { return { err: 'That doesn’t look like a link. Copy the playlist’s share link and paste it here.' }; }
    if (!/^https?:$/.test(u.protocol)) return { err: 'Only YouTube playlist links work here.' };
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'open.spotify.com' || host === 'play.spotify.com') return { err: SPOTIFY_GONE };
    if (['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'youtube-nocookie.com'].includes(host)) {
      const list = u.searchParams.get('list');
      if (!list) return { err: 'That YouTube link is a single video. Open the playlist and copy its link (it has “list=” in it).' };
      if (/^(WL|LL)$/.test(list)) return { err: 'That’s a private list (Watch later or Liked videos), which can’t be played here. Use a public or unlisted playlist.' };
      return YT_LIST.test(list) ? { provider: 'youtube', list } : { err: 'That YouTube playlist id does not look right. Copy the playlist link again.' };
    }
    return { err: 'Only YouTube playlist links work here.' };
  }
  const SPOTIFY_GONE = 'The pavilion plays YouTube now, so songs play in full for both of you. Paste a YouTube playlist link instead.';
  const NAME = { spotify: 'Spotify', youtube: 'YouTube' };
  const openUrl = p => p.provider === 'spotify' ? `https://open.spotify.com/playlist/${p.list}` : `https://www.youtube.com/playlist?list=${encodeURIComponent(p.list)}`;
  const label = p => `${NAME[p.provider]} playlist`;
  const same = (a, b) => !!a && !!b && a.provider === b.provider && a.list === b.list;
  const API = { parse, openUrl };
  if (typeof module === 'object' && module.exports) { module.exports = API; return; }

  // ---------- page side ----------
  const KEY = 'kg-universe-v1-music', SEEN = 'kg-universe-v1-music-seen';
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let H = null;                         // hooks from the page: act, toast, nm, me
  let cur = null;                       // the playlist in the player: { provider, list }
  let state = 'empty';                  // empty | loading | ready | playing | paused | blocked | unavailable
  let view = 'closed';                  // closed | open | min
  let msg = '';                         // inline message under the field
  let sp = null, spApi = null, yt = null, ytReady = null, watch = 0, countT = 0, cueSeen = null, wantPlay = false;
  const last = () => { try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); return x && x.provider === 'youtube' && YT_LIST.test(x.list) ? x : null; } catch (e) { return null; } };
  const remember = p => { try { localStorage.setItem(KEY, JSON.stringify({ provider: p.provider, list: p.list })); } catch (e) {} };
  const seen = () => { try { return localStorage.getItem(SEEN) || ''; } catch (e) { return ''; } }, markSeen = id => { try { localStorage.setItem(SEEN, id); } catch (e) {} };

  function shell() {
    if ($('music')) return;
    const box = document.createElement('section'); box.id = 'music'; box.hidden = true; box.setAttribute('aria-label', 'Music');
    // the player host lives outside the parts that redraw, so closing, minimising, chat and game updates never unmount it
    box.innerHTML = `<div id="musichead"></div><div id="musicplayer" hidden><div id="musicframe"></div></div><div id="musicfoot"></div>`;
    document.body.appendChild(box);
    const strip = document.createElement('div'); strip.id = 'musicstrip'; strip.hidden = true; document.body.appendChild(strip);
    const cue = document.createElement('div'); cue.id = 'musiccue'; cue.hidden = true; cue.setAttribute('role', 'status'); cue.setAttribute('aria-live', 'assertive'); document.body.appendChild(cue);
    const card = document.createElement('div'); card.id = 'musiccard'; card.hidden = true; card.setAttribute('role', 'status'); document.body.appendChild(card);
    box.addEventListener('click', onClick); strip.addEventListener('click', onClick); card.addEventListener('click', onClick);
    box.addEventListener('submit', e => { e.preventDefault(); const p = parse($('musicin').value); if (p.err) { msg = p.err; draw(); $('musicin').focus(); return; } choose(p, true); });
  }

  function draw() {
    shell(); const box = $('music'), loaded = !!cur;
    // with a player loaded the drawer is only tucked away, never display:none: a hidden player stops answering Pause
    const tucked = loaded && view !== 'open'; box.hidden = !loaded && view !== 'open'; box.classList.toggle('tucked', tucked); box.classList.toggle('has', loaded);
    if (tucked) { box.setAttribute('aria-hidden', 'true'); box.inert = true; } else { box.removeAttribute('aria-hidden'); box.inert = false; }
    $('musicplayer').hidden = !loaded;
    const lp = last();
    $('musichead').innerHTML = `<div class="mh"><h2>Music</h2><button type="button" data-m="${loaded ? 'min' : 'close'}">${loaded ? 'Minimise' : 'Close'}</button></div>` + (loaded ? `<p class="small mstatus">${esc(label(cur))} · ${esc(statusText())}</p>` :
      `<p>Put something on while we sit.</p><form id="musicf" class="stack" novalidate><label for="musicin">YouTube playlist link</label><input id="musicin" type="url" inputmode="url" autocomplete="off" placeholder="Paste a YouTube playlist link" value="">
        <p id="musicmsg" class="small mmsg" role="alert">${esc(msg)}</p><div class="row"><button class="pri" type="submit">Play playlist</button>${lp ? `<button type="button" data-m="again">Play last time’s ${esc(label(lp))}</button>` : ''}</div></form>`);
    const playing = state === 'playing', big = playing ? '<button type="button" class="mbig" data-m="pause" aria-label="Pause music">❚❚</button>' : state !== 'unavailable' ? '<button type="button" class="mbig" data-m="play" aria-label="Play music">▶</button>' : '';
    $('musicfoot').innerHTML = !loaded ? '' : `<div class="mcard"><span class="mcover" aria-hidden="true"></span><div class="mmeta"><span class="mtitle">${esc(songTitle())}</span><div class="mctl"><button type="button" data-m="prev" aria-label="Previous song">⏮</button>${big}<button type="button" data-m="next" aria-label="Next song">⏭</button></div></div></div><div class="mprog" aria-hidden="true"><span class="mt0">0:00</span><div class="mbar"><i></i></div><span class="mt1">–</span></div>${state === 'blocked' ? `<p class="mmsg"><b>Tap Play to start.</b> This browser wants a tap on the player itself.</p>` : ''}
      ${state === 'unavailable' ? `<p class="mmsg">This playlist won’t play here. It may be private, unavailable or not allowed in other sites.</p>` : ''}
      <div class="row"><button type="button" data-m="change">Change playlist</button>${H.hasPartner() ? '<button type="button" data-m="share">Share with partner</button><button type="button" data-m="cue">Play for both</button>' : ''}
      <a class="mlink" href="${esc(openUrl(cur))}" target="_blank" rel="noopener noreferrer">Open in ${NAME[cur.provider]}</a></div>
      <p class="small">Each of you starts and stops music on your own device.</p>`;
    const b = $('musicbtn'); if (b) { b.innerHTML = `♫<span class="lbl"> Music${state === 'playing' ? ' · Playing' : ''}</span>${state === 'playing' ? '<span class="ph" aria-hidden="true"> ▶</span>' : ''}`; b.setAttribute('aria-expanded', String(view === 'open')); }
    const st = $('musicstrip'); st.hidden = !(loaded && view === 'min');
    if (!st.hidden) st.innerHTML = `<span class="mcover" aria-hidden="true"></span><button type="button" class="mtitle" data-m="open" aria-label="Open music: ${esc(songTitle())}, ${esc(statusText())}">Our evening playlist</button>${big}`;
    document.body.classList.toggle('mstrip', !st.hidden);
  }
  const songTitle = () => { try { const d = yt && yt.getVideoData && yt.getVideoData(); if (d && d.title) return d.title; } catch (e) {} return 'Our evening playlist'; };
  // progress and the current song's title come from the real player once a second
  const mmss = s => (s = Math.max(0, Math.floor(s || 0)), Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'));
  setInterval(() => { if (!yt || !cur || typeof document === 'undefined') return; try { const t = yt.getCurrentTime(), d = yt.getDuration(); document.querySelectorAll('.mbar i').forEach(i => i.style.width = d ? Math.min(100, t / d * 100) + '%' : '0'); document.querySelectorAll('.mt0').forEach(x => x.textContent = mmss(t)); document.querySelectorAll('.mt1').forEach(x => x.textContent = d ? mmss(d) : '–');
    const nt = songTitle(); document.querySelectorAll('#musicfoot .mtitle').forEach(x => { if (x.textContent !== nt) x.textContent = nt; }); } catch (e) {} }, 1000);
  const statusText = () => ({ loading: 'loading…', ready: 'ready', playing: 'Playing', paused: 'paused', blocked: 'tap Play to start', unavailable: 'won’t play here' })[state] || '';
  const set = s => { if (state !== s) { state = s; draw(); } };

  // ---------- the two official players ----------
  function loadScript(src) { return new Promise((ok, no) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = () => no(new Error('blocked')); document.head.appendChild(s); }); }
  function spotifyApi() {
    if (spApi) return spApi;
    spApi = new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout')), 12000); g.onSpotifyIframeApiReady = api => { clearTimeout(t); ok(api); }; loadScript('https://open.spotify.com/embed/iframe-api/v1').catch(e => { clearTimeout(t); no(e); }); });
    spApi.catch(() => { spApi = null; }); return spApi;
  }
  function youtubeApi() {
    if (ytReady) return ytReady;
    ytReady = new Promise((ok, no) => { if (g.YT && g.YT.Player) return ok(g.YT); const t = setTimeout(() => no(new Error('timeout')), 12000); const prev = g.onYouTubeIframeAPIReady; g.onYouTubeIframeAPIReady = () => { clearTimeout(t); if (prev) try { prev(); } catch (e) {} ok(g.YT); }; loadScript('https://www.youtube.com/iframe_api').catch(e => { clearTimeout(t); no(e); }); });
    ytReady.catch(() => { ytReady = null; }); return ytReady;
  }
  function unmount() {
    clearTimeout(watch);
    try { if (sp) sp.destroy(); } catch (e) {} sp = null;
    try { if (yt) yt.destroy(); } catch (e) {} yt = null;
    $('musicframe').innerHTML = '<div id="musicmount"></div>';
  }
  // mount (or reuse) the player for p; resolves when it is ready. Only one player exists at a time.
  async function mount(p) {
    shell(); if (same(cur, p) && (sp || yt) && state !== 'unavailable') return true;
    const keep = cur && cur.provider === p.provider && ((p.provider === 'spotify' && sp) || (p.provider === 'youtube' && yt));
    cur = { provider: p.provider, list: p.list }; remember(cur); set('loading'); if (view === 'closed') view = 'open'; draw();
    try {
      if (p.provider === 'spotify') {
        if (keep) { sp.loadUri('spotify:playlist:' + p.list); set('ready'); return true; }
        unmount(); const api = await spotifyApi();
        // the player exists once Spotify hands back a controller; a slow 'ready' (a busy phone, a background tab) means "tap Play", not "unavailable"
        await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout')), 12000);
          api.createController($('musicmount'), { uri: 'spotify:playlist:' + p.list, width: '100%', height: 152 }, c => { sp = c; clearTimeout(t); ok();
            const slow = setTimeout(() => { if (state === 'loading') set('blocked'); }, 10000);
            c.addListener('ready', () => { clearTimeout(slow); if (state === 'loading' || state === 'blocked') { set('ready'); if (wantPlay) play(); } });
            c.addListener('playback_update', e => { const d = e && e.data || {}; if (d.isPaused === false && !d.isBuffering) { clearTimeout(watch); wantPlay = false; set('playing'); } else if (d.isPaused && state === 'playing') set('paused'); }); }); });
        return true;
      }
      if (keep) { yt.cuePlaylist({ listType: 'playlist', list: p.list }); set('ready'); return true; }
      unmount(); const YT = await youtubeApi();
      await new Promise(ok => { const t = setTimeout(() => { if (state === 'loading') set('blocked'); ok(); }, 12000);
        yt = new YT.Player('musicmount', { width: '100%', height: '200', host: 'https://www.youtube-nocookie.com', playerVars: { listType: 'playlist', list: p.list, playsinline: 1, rel: 0, modestbranding: 1, origin: location.origin },
          events: { onReady: () => { clearTimeout(t); if (state === 'loading' || state === 'blocked') { set('ready'); if (wantPlay) play(); } ok(); },
            onStateChange: e => { if (e.data === 1) { clearTimeout(watch); wantPlay = false; set('playing'); } else if (e.data === 2 && state === 'playing') set('paused'); else if (e.data === 0 && state === 'playing') set('paused'); },
            onError: () => { clearTimeout(t); clearTimeout(watch); set('unavailable'); ok(); } } }); });
      return state !== 'unavailable';
    } catch (e) { set('unavailable'); return false; }
  }
  // try to start; if nothing confirms playback soon, the browser blocked it and the listener taps the provider's own Play
  function play() {
    if (!cur || state === 'unavailable') return; wantPlay = true;
    try { if (sp) sp.play(); else if (yt) yt.playVideo(); } catch (e) {}
    clearTimeout(watch); watch = setTimeout(() => { if (state !== 'playing' && state !== 'unavailable') { set('blocked'); if (view === 'closed') { view = 'open'; draw(); } } }, 3500);
  }
  function pause() { wantPlay = false; clearTimeout(watch); try { if (sp) sp.pause(); else if (yt) yt.pauseVideo(); } catch (e) {} if (state === 'playing' || state === 'blocked') set('paused'); }
  async function choose(p, cueBoth) {
    msg = '';
    const ok = await mount(p); if (!ok) return;
    if (cueBoth && H.hasPartner()) { H.act('music.cue', { provider: p.provider, list: p.list }); } else play();
  }

  // ---------- room: share cards and the shared countdown ----------
  function onView(V) {
    shell(); const m = V && V.music; if (!m || m.id === cueSeen) return; cueSeen = m.id;
    if (seen() === m.id) return;
    if (m.kind === 'cue' && m.inMs != null && m.inMs > -30000) { markSeen(m.id); countdown(m, Date.now() + Math.max(0, m.inMs)); return; }
    if (m.by !== H.me()) showCard(m); else markSeen(m.id);
  }
  function countdown(m, at) {
    clearInterval(countT); const box = $('musiccue'), p = { provider: m.provider, list: m.list };
    mount(p); // load now so it's ready at zero; this never starts sound on its own
    const step = () => { const s = Math.ceil((at - Date.now()) / 1000);
      if (s <= 0) { clearInterval(countT); box.hidden = true; play(); return; }
      box.hidden = false; box.innerHTML = `<p class="small">${esc(m.by === H.me() ? 'For both of you' : H.nm(m.by) + ' put this on for both of you')}</p><p><b>Next in queue:</b> ${esc(label(p))}</p><p class="mcount">in ${s}…</p><button type="button" data-m="skipcue">Not on this device</button>`; };
    step(); countT = setInterval(step, 200);
  }
  function showCard(m) {
    const c = $('musiccard'); c.hidden = false;
    c.innerHTML = `<p><b>${esc(H.nm(m.by))} shared a ${esc(label(m))}</b></p><div class="row"><button type="button" class="pri" data-m="listen" data-p="${esc(m.provider)}" data-l="${esc(m.list)}" data-id="${esc(m.id)}">Listen on my device</button><button type="button" data-m="later" data-id="${esc(m.id)}">Not now</button></div>`;
  }

  async function onClick(e) {
    const b = e.target.closest('[data-m]'); if (!b) return; const k = b.dataset.m;
    if (k === 'close') { view = 'closed'; draw(); return H.focusBar(); }
    if (k === 'min') { view = 'min'; draw(); return; }
    if (k === 'open') { view = 'open'; draw(); return; }
    if (k === 'pause') return pause();
    if (k === 'prev' || k === 'next') { try { if (yt) k === 'prev' ? yt.previousVideo() : yt.nextVideo(); } catch (x) {} return; }
    if (k === 'play') return play();
    if (k === 'again') { const lp = last(); if (lp) choose(lp, false); return; }
    if (k === 'change') { pause(); unmount(); cur = null; state = 'empty'; msg = ''; view = 'open'; draw(); const i = $('musicin'); if (i) i.focus(); return; }
    if (k === 'share') { if (cur) { H.act('music.share', { provider: cur.provider, list: cur.list }); H.toast('Shared with ' + H.nm(H.partner())); } return; }
    if (k === 'cue') { if (cur) H.act('music.cue', { provider: cur.provider, list: cur.list }); return; }
    if (k === 'skipcue') { clearInterval(countT); $('musiccue').hidden = true; return; }
    if (k === 'listen') { $('musiccard').hidden = true; markSeen(b.dataset.id); view = 'open'; const ok = await mount({ provider: b.dataset.p, list: b.dataset.l }); if (ok) play(); return; }
    if (k === 'later') { $('musiccard').hidden = true; markSeen(b.dataset.id); return; }
  }

  g.OLUMusic = Object.assign(API, {
    init(hooks) { H = hooks; shell(); draw(); },
    hide() { if (view === 'open') { view = cur ? 'min' : 'closed'; draw(); } },
    toggle() { view = view === 'open' ? (cur ? 'min' : 'closed') : 'open'; draw(); if (view === 'open' && !cur) { const i = $('musicin'); if (i) i.focus(); } },
    onView,
    // leaving the pavilion: stop the sound and put everything away; the last playlist stays remembered on this device
    leave() { clearInterval(countT); pause(); unmount(); cur = null; state = 'empty'; view = 'closed'; ['music', 'musicstrip', 'musiccue', 'musiccard'].forEach(i => { const x = $(i); if (x) { x.hidden = true; x.classList.remove('tucked'); } }); },
    state: () => ({ state, view, cur })
  });
})(typeof window !== 'undefined' ? window : globalThis);
