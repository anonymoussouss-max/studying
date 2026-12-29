/* The room's chat at the desks: the same messages as Our Little Universe, read with /api/chat and sent as a 'chat' action
   through /api/act, with this device's own room sign-in. Nothing from the desk goes into the chat except what is typed here,
   and opening it doesn't count as being in the room (only the room's own page marks that). */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const GUEST = { kaguya: 'Kaguya', iroha: 'Iroha' };
  const when = at => {
    const d = new Date(at), t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return d.toDateString() === new Date().toDateString() ? t : d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ', ' + t;
  };
  if (!document.getElementById('kdc-style')) {
    const st = document.createElement('style'); st.id = 'kdc-style';
    st.textContent = `.kdc{display:flex;flex-direction:column;gap:6px}
.kdc-log{list-style:none;margin:0;padding:4px 2px;max-height:min(46vh,340px);overflow:auto;display:flex;flex-direction:column;gap:6px}
.kdc-log li{max-width:86%;padding:6px 10px;border-radius:12px;background:rgba(127,127,127,.16);overflow-wrap:anywhere;white-space:pre-wrap;line-height:1.4}
.kdc-log li.me{align-self:flex-end;background:rgba(201,163,90,.26)}
.kdc-log li.kdc-empty{background:none;opacity:.75;max-width:none}
.kdc-log li b{font-weight:600}.kdc-log li time{opacity:.7;font-size:.85em;margin-left:4px}
.kdc form{display:flex;gap:6px;align-items:flex-end;margin:0}
.kdc textarea{flex:1;min-height:42px;resize:vertical;font:inherit;padding:6px 8px;border-radius:10px}
.kdc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}`;
    document.head.appendChild(st);
  }

  // o: { server, token, me: 'ayan' | 'partner', names: { ayan, partner }, btn, pri, small, onUnread(n) }
  function make(o) {
    const other = o.me === 'ayan' ? 'partner' : 'ayan', key = 'kd-chat-seen-' + o.me;
    const el = document.createElement('div'); el.className = 'kdc';
    el.innerHTML = `<ol class="kdc-log" aria-label="Messages" aria-live="polite"><li class="kdc-empty">Loading the chat…</li></ol>
      <form><label class="kdc-sr" for="kdc-text-${o.me}">Message to ${esc(o.names[other])}</label>
      <textarea id="kdc-text-${o.me}" rows="2" maxlength="2000" placeholder="Write to ${esc(o.names[other])}"></textarea>
      <button type="submit" class="${o.btn} ${o.pri}">Send</button></form>
      <p class="${o.small} kdc-note" role="status"></p>
      <p class="${o.small}">The same chat as Our Little Universe. Enter sends; Shift+Enter starts a new line.</p>`;
    const log = el.querySelector('.kdc-log'), ta = el.querySelector('textarea'), note = t => { el.querySelector('.kdc-note').textContent = t || ''; };
    let msgs = null, shown = false, busy = false, readSent = 0, last = 0;
    const seen = () => { try { return +localStorage.getItem(key) || 0; } catch (e) { return 0; } };
    const vis = () => (msgs || []).filter(c => c && !c.del && c.text);
    const unread = () => vis().filter(c => c.n > seen() && (c.guest || c.from !== o.me)).length;
    const auth = () => ({ authorization: 'Bearer ' + o.token });
    const act = a => fetch(o.server + '/api/act', { method: 'POST', headers: Object.assign({ 'content-type': 'application/json' }, auth()), body: JSON.stringify({ act: a }) });
    const id = () => 'dk' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

    function mark() {
      if (!shown || document.hidden || !msgs) return;
      const n = Math.max(0, ...msgs.map(c => +c.n || 0)); if (n <= seen()) return;
      try { localStorage.setItem(key, String(n)); } catch (e) {}
      // tell the room too, so its own unread mark agrees (only a message number leaves the desk)
      if (n > readSent) { readSent = n; act({ type: 'chat.read', id: id(), n }).catch(() => {}); }
    }
    function draw() {
      if (!msgs) return;
      const end = log.scrollHeight - log.scrollTop - log.clientHeight < 40, v = vis();
      const k = JSON.stringify(v.map(c => [c.n, c.text])); if (k !== draw.k) {
        draw.k = k;
        log.innerHTML = v.length ? v.slice(-80).map(c => {
          const mine = !c.guest && c.from === o.me, who = c.guest ? (GUEST[c.guest] || 'A guest') : mine ? 'You' : (o.names[c.from] || 'Someone');
          return `<li${mine ? ' class="me"' : ''}><b>${esc(who)}</b><time>${esc(when(c.at))}</time>\n${esc(c.text)}</li>`;
        }).join('') : '<li class="kdc-empty">No messages yet. Say hello.</li>';
        if (end || draw.first !== false) { log.scrollTop = log.scrollHeight; draw.first = false; }
      }
      mark(); if (o.onUnread) o.onUnread(unread());
    }
    async function load() {
      last = Date.now();
      try {
        const r = await fetch(o.server + '/api/chat', { headers: auth() }); if (!r.ok) { if (!msgs) { log.innerHTML = '<li class="kdc-empty">The chat isn\'t reachable right now.</li>'; } return; }
        const j = await r.json(); if (Array.isArray(j)) { msgs = j; draw(); }
      } catch (e) { if (!msgs) log.innerHTML = `<li class="kdc-empty">${navigator.onLine ? 'The chat isn\'t reachable right now.' : 'You\'re offline. The chat needs the internet.'}</li>`; }
    }
    async function send() {
      const text = ta.value.trim(); if (!text || busy) return;
      busy = true; note('Sending…');
      try {
        const r = await act({ type: 'chat', id: id(), text }), j = await r.json().catch(() => ({}));
        if (!r.ok) note(j.err && r.status === 409 ? j.err : 'That didn\'t send. Try again.'); else { ta.value = ''; note(''); await load(); }
      } catch (e) { note(navigator.onLine ? 'That didn\'t send. Try again.' : 'You\'re offline, so it didn\'t send. It\'s still in the box.'); }
      busy = false;
    }
    el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); send(); });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
    // open: every 15 s; closed: every 90 s, only to count what's new
    setInterval(() => { if (!document.hidden && Date.now() - last >= (shown ? 15000 : 90000)) load(); }, 5000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
    load();
    return {
      el,
      show(on) { const was = shown; shown = !!on; if (shown && !was) { draw.first = true; draw.k = null; draw(); load(); } },
      unread
    };
  }
  window.KDChat = { make };
})();

// Auto-load dedicated Homeworks section & Writing Table refresh fix on Ayan's desk
try {
  if (typeof window !== 'undefined' && window.HabitDesk && typeof window.HabitDesk.refresh === 'function' && !window.HabitDesk.refresh.__sfStableWrapped && !window.__kgRawHabitRefresh) {
    window.__kgRawHabitRefresh = window.HabitDesk.refresh;
  }
  if (typeof document !== 'undefined' && window.MoonLab) {
    const host = document.head || document.body || document.documentElement;
    if (!window.KgHomeworkScroll && !document.querySelector('script[src*="universe/homework-scroll.js"]')) {
      const hs = document.createElement('script');
      hs.src = 'universe/homework-scroll.js';
      host.appendChild(hs);
    }
    if (!window.KgTableRefreshFix && !document.querySelector('script[src*="universe/table-refresh-fix.js"]')) {
      const tr = document.createElement('script');
      tr.src = 'universe/table-refresh-fix.js';
      host.appendChild(tr);
    }
  }
} catch (e) {}
