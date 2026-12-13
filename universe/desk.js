/* The two desks, together: presence (who is at their desk), shared study, and Claire's plan when she chooses to share it.
   Pure functions over plain JSON, run by both servers (worker/pavilion-worker.mjs, tools/pavilion-server.cjs) on POST/GET /api/desk.
   Privacy is decided here, on the server: each person sees only "here / studying" about the other, never subjects, minutes,
   tasks or progress. Claire's plan leaves the server only when her own setting allows it, and only to Ayan.
   Nothing here changes study records, Gu or cultivation. */
(function (g) {
  'use strict';
  const PEOPLE = ['ayan', 'partner'];
  const other = mid => mid === 'ayan' ? 'partner' : 'ayan';
  const HERE_MS = 150000;                       // a desk checks in every 45 s; 2.5 min without one means gone
  const STUDY_MS = 100000;                      // "studying" holds until two check-ins pass without any device saying so
  const MODES = ['quiet', 'sync', 'finish'];    // Quiet Company, Synchronized, Finish Together
  const PERMS = ['none', 'suggest', 'edit'];
  const blank = () => ({ pres: {}, hide: {}, together: null, closed: {}, plan: { perm: 'none' }, notes: [], n: 0 });
  const err = (status, msg) => Object.assign(new Error(msg), { status });
  // control, direction-override and zero-width characters out; cut by characters, never mid-surrogate
  const str = (s, n) => Array.from(String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f​-‏‪-‮⁠-⁩﻿]/g, ' ').trim()).slice(0, n).join('');
  const int = (v, lo, hi, d) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };

  // a session that nobody answered (30 min), that ran long past its length, or that ended 10 min ago, is cleared
  const gone = (T, now) => { const len = (T.minutes || 60) * 60000; return !!((T.ended && now - T.ended > 600000) || (!T.start && now - T.at > 1800000) || (T.start && now - T.start > len + 1800000)); };
  function tidy(D, now) { if (D.together && gone(D.together, now)) D.together = null; }

  function apply(D, mid, b, now) {
    if (!PEOPLE.includes(mid)) throw err(403, 'not a member');
    b = b && typeof b === 'object' ? b : {};
    D.pres = D.pres || {}; D.hide = D.hide || {}; D.closed = D.closed || {}; D.notes = D.notes || []; D.plan = D.plan || { perm: 'none' };
    tidy(D, now);
    const T = D.together;
    // join, done and leave name the session they answer, so a late tap can't touch a newer invitation
    if (T && T.sid != null && ['join', 'done', 'leave'].includes(b.op) && Number(b.sid) !== T.sid) throw err(409, 'That session has changed. Have another look.');
    // a setting carries the server time it was chosen (at); an older choice arriving late never replaces a newer one.
    // A desk that sends no time is taken as choosing now.
    const when = v => v === undefined || v === null ? now : int(v, 0, now + 60000, now);
    D.hideAt = D.hideAt || {};
    switch (b.op) {
      // hiding is kept here, per person, so a second open device or a late heartbeat can't undo it
      // with two devices open, an idle one must not switch "studying" off: any device saying so keeps it on for a while
      // closed cultivation: the time the door opens. Sent with the check-in, so a device that never set it leaves it alone.
      case 'beat': { const q = D.pres[mid] || {}; D.pres[mid] = D.hide[mid] || b.hide ? { at: 0 } : { at: now, sAt: b.studying ? now : (q.sAt || (q.studying ? q.at : 0)) };
        if (b.closed !== undefined) { const u = int(b.closed, 0, now + 86400000, 0); if (u > now) D.closed[mid] = u; else delete D.closed[mid]; }
        break; }
      case 'hide': { const at = when(b.at); if (at < (D.hideAt[mid] || 0)) break; D.hide[mid] = !!b.on; D.hideAt[mid] = at; if (b.on) D.pres[mid] = { at: 0 }; break; }
      case 'away': D.pres[mid] = { at: 0 }; break;
      case 'invite': {
        if (!MODES.includes(b.mode)) throw err(400, 'unknown mode');
        if (T && !T.ended && (T.by !== mid || T.joined.length > 1)) throw err(409, T.joined.length > 1 ? 'You are studying together now. Leave the session first.' : 'There is already an invitation. Join it or leave it first.');
        const work = int(b.work, 10, 90, 25), rest = int(b.rest, 0, 30, 5);
        D.sn = (D.sn || 0) + 1;
        D.together = { sid: D.sn, mode: b.mode, by: mid, at: now, joined: [mid], start: null, minutes: int(b.minutes, 10, 240, 60), work, rest, done: {}, ended: 0 };
        break;
      }
      case 'join':
        if (!T || T.ended) throw err(409, 'That invitation has ended.');
        if (!T.joined.includes(mid)) { T.joined.push(mid); T.start = now; }
        break;
      case 'done':
        if (!T || T.ended || !T.joined.includes(mid) || T.mode !== 'finish' || T.joined.length < 2) throw err(409, 'Nothing to finish.');
        T.done[mid] = now; if (PEOPLE.every(p => T.done[p])) T.ended = now;
        break;
      case 'leave': if (T && !T.ended) { T.ended = now; T.left = mid; } break;
      case 'plan': {
        if (mid !== 'partner') throw err(403, 'Only Claire shares this plan.');
        // the setting lives here: a desk changes it only when she changes it (b.perm present); a plain re-share keeps it
        const old = D.plan, permAt = when(b.permAt), fresh = b.perm !== undefined && permAt >= (old.permAt || 0);
        const perm = fresh ? (PERMS.includes(b.perm) ? b.perm : 'none') : (old.perm || 'none'), pAt = fresh ? permAt : (old.permAt || 0);
        // unread suggestions are kept when she stops sharing; Ayan simply can't see them then
        if (perm === 'none') { D.plan = pAt ? { perm: 'none', permAt: pAt } : { perm: 'none' }; D.notes = D.notes.filter(x => x.status === 'new'); break; }
        // plans arrive in order: one from an earlier day, or made before the one held here, doesn't replace it (its setting still counts)
        const d = str(b.d, 10), at = when(b.at);
        if (old.perm !== 'none' && old.d && (d < old.d || (d === old.d && at < (old.at || 0)))) { D.plan = Object.assign({}, old, { perm, permAt: pAt }, b.ai !== undefined ? { ai: b.ai === true } : {}); break; }
        // only titles and time blocks are kept: no due dates, no minutes, no times of change
        // a block ends at or after its start; an id names one item only (a repeat loses its id, so an order can't point at two)
        const seenId = new Set(), one = id => { if (!id || seenId.has(id)) return ''; seenId.add(id); return id; };
        const blocks = (Array.isArray(b.blocks) ? b.blocks : []).slice(0, 40).filter(x => x && typeof x === 'object').map(x => { const from = int(x.from, 0, 1440, 0), to = Math.max(from, int(x.to, 0, 1440, 0));
          return x.rest === true ? { rest: true, from, to } : { id: one(str(x.id, 24)), t: str(x.t, 140), from, to }; });
        const later = (Array.isArray(b.later) ? b.later : []).slice(0, 20).filter(x => x && typeof x === 'object').map(x => ({ id: one(str(x.id, 24)), t: str(x.t, 140) }));
        D.plan = { perm, permAt: pAt, lock: !!b.lock, d, at, blocks, later, ai: b.ai === true };
        break;
      }
      case 'suggest': {
        if (mid !== 'ayan') throw err(403, 'Only Ayan suggests changes to Claire\'s plan.');
        const P = D.plan; if (!P || P.perm === 'none') throw err(403, 'Claire isn\'t sharing the plan.');
        const text = str(b.text, 200), ids = new Set((P.blocks || []).concat(P.later || []).map(x => x.id).filter(Boolean));
        let order = Array.isArray(b.order) ? [...new Set(b.order.map(x => str(x, 24)).filter(x => ids.has(x)))].slice(0, 40) : [];
        if (!order.length) order = null;
        if (order && (P.perm !== 'edit' || P.lock)) throw err(403, P.lock ? 'Claire locked today\'s plan.' : 'Claire allows suggestions only.');
        if (!text && !order) throw err(400, 'Write a suggestion.');
        if (b.d !== undefined && str(b.d, 10) !== (P.d || '')) throw err(409, 'Claire\'s plan changed. Have another look.');
        if (D.notes.filter(x => x.status === 'new').length >= 20) throw err(429, 'Claire has 20 suggestions to read already.');
        D.notes.push({ n: ++D.n, text, order, d: P.d || '', status: 'new' });
        const doneN = D.notes.filter(x => x.status !== 'new').slice(-20).map(x => x.n);
        D.notes = D.notes.filter(x => x.status === 'new' || doneN.includes(x.n));
        break;
      }
      case 'seen': {
        if (mid !== 'partner') throw err(403, 'Only Claire answers suggestions.');
        const x = D.notes.find(y => y.n === Number(b.n)); if (x && x.status === 'new') x.status = b.ok ? 'accepted' : 'dismissed';
        break;
      }
      default: throw err(400, 'unknown op');
    }
    return D;
  }

  function view(D, mid, now) {
    D = D || blank(); const o = other(mid), p = (D.pres || {})[o] || {};
    const here = !!p.at && now - p.at < HERE_MS, studying = here && (p.sAt !== undefined ? !!p.sAt && now - p.sAt < STUDY_MS : !!p.studying);
    const T = D.together && !gone(D.together, now) ? D.together : null;
    // an allowlist: only these fields leave the server (no invitation, finishing or writing times)
    const together = T ? { sid: T.sid == null ? null : T.sid, mode: T.mode, by: T.by, minutes: T.minutes, work: T.work, rest: T.rest, joined: T.joined.slice(), start: T.start, ended: !!T.ended, left: T.left || null,
      done: T.joined.length > 1 ? Object.fromEntries(PEOPLE.filter(x => T.done && T.done[x]).map(x => [x, true])) : {} } : null;
    const c = (D.closed || {})[o] || 0, hidden = !!(D.hide || {})[o];
    const v = { me: mid, hide: !!(D.hide || {})[mid], other: { here, studying }, together, now,
      // the door of the other desk, only while it is shut and only if that desk is not hidden
      closed: !hidden && c > now ? c : 0, myClosed: ((D.closed || {})[mid] || 0) > now ? D.closed[mid] : 0 };
    const P = D.plan || { perm: 'none' };
    if (mid === 'ayan') {
      v.plan = P.perm === 'none' ? { perm: 'none' } : { perm: P.perm, lock: !!P.lock, d: P.d || '', ai: P.ai === true,
        blocks: (P.blocks || []).map(x => x.rest ? { rest: true, from: x.from, to: x.to } : { id: x.id, t: x.t, from: x.from, to: x.to }),
        later: (P.later || []).map(x => ({ id: x.id, t: x.t })) };
      v.notes = P.perm === 'none' ? [] : (D.notes || []).slice(-10).map(x => ({ n: x.n, text: x.text, order: x.order, status: x.status }));
    } else {
      v.plan = { perm: P.perm || 'none', lock: !!P.lock };
      v.notes = (D.notes || []).filter(x => x.status === 'new').map(x => ({ n: x.n, text: x.text, order: x.order, d: x.d || '' }));
    }
    return v;
  }

  // the shared clock of a synchronized session: which block, and how long is left in it
  function phase(T, now) {
    if (!T || !T.start) return null;
    const w = T.work * 60000, r = T.rest * 60000, cyc = w + r, t = now - T.start;
    if (t >= T.minutes * 60000) return { over: true };
    const k = Math.floor(t / cyc), into = t - k * cyc;
    return into < w ? { work: true, round: k + 1, left: w - into } : { work: false, round: k + 1, left: cyc - into };
  }

  /* the shared-study card, the same on both desks. Buttons carry data-dk (invite, join, leave, done); the page sends them.
     o: { name (the other person), btn (button class), pri (primary class), small (muted text class) } */
  const LABEL = { quiet: 'Quiet company', sync: 'Synchronized', finish: 'Finish together' };
  const ABOUT = { quiet: 'Each of you studies your own way. You can see the other is there.', sync: 'One shared clock: focus and rest at the same time.', finish: 'Each of you sets your own goal. The session ends when you have both finished.' };
  const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function ui(v, o, now) {
    const e = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const N = e(o.name), b = (dk, label, extra, pri) => `<button type="button" class="${o.btn}${pri ? ' ' + o.pri : ''}" data-dk="${dk}"${extra || ''}>${label}</button>`;
    const T = v.together, me = v.me, hm = u => { const d = new Date(u), h = d.getHours(); return (h % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };
    const st = v.closed ? `${N} is in closed cultivation until ${hm(v.closed)}.${v.other.studying ? ' ' + N + ' is studying.' : ''} ${N} is not free until then.`
      : v.other.studying ? `${N} is studying at their desk.` : v.other.here ? `${N} is at their desk.` : `${N} isn't at their desk right now.`;
    let h = `<p>${st}</p>`;
    if (!T || T.ended) {
      if (T && T.ended) h += `<p class="${o.small}">${T.mode === 'finish' && !T.left ? 'You both finished. That was the session.' : 'The shared session has ended.'}</p>`;
      h += `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label class="${o.small}">For <select data-dk-min aria-label="How long">${[30, 60, 90, 120].map(m => `<option value="${m}"${m === 60 ? ' selected' : ''}>${m} min</option>`).join('')}</select></label>
        ${MODES.map(m => b('invite', 'Invite: ' + LABEL[m], ` data-mode="${m}" title="${e(ABOUT[m])}"`)).join('')}</div>`;
      return h;
    }
    const mine = T.by === me, both = T.joined.length > 1;
    h += `<p><b>${e(LABEL[T.mode] || '')}</b> · ${Number(T.minutes) || 0} min${T.mode === 'sync' ? ` · ${Number(T.work) || 0} / ${Number(T.rest) || 0}` : ''}. <span class="${o.small}">${e(ABOUT[T.mode] || '')}</span></p>`;
    if (!both) return h + (mine ? `<p class="${o.small}">Waiting for ${N} to join.</p>${b('leave', 'Cancel the invitation')}` : `<p>${N} invites you.</p><div style="display:flex;gap:8px;flex-wrap:wrap">${b('join', 'Join', '', 1)}${b('leave', 'Not now')}</div>`);
    if (T.mode === 'sync') { const p = phase(T, now); h += `<p data-dk-clock style="font-size:28px;font-variant-numeric:tabular-nums;margin:4px 0">${p && !p.over ? (p.work ? 'Focus ' : 'Rest ') + mmss(p.left) + ` · round ${p.round}` : 'Time is up.'}</p>`
      + `<p data-dk-break${breakOk(p) ? '' : ' hidden'}><a class="${o.btn}" href="universe.html?arrive=1&amp;break=1" target="_blank" rel="noopener">🎲 A 2-minute game in the room</a> <span class="${o.small}">Only if you'd like. The break is yours either way.</span></p>`; }
    if (T.mode === 'finish') h += `<p class="${o.small}">${T.done[me] ? 'You marked yours done.' : 'Yours is still going.'} ${T.done[me === 'ayan' ? 'partner' : 'ayan'] ? N + ' has finished.' : N + ' is still going.'}</p>`;
    return h + `<div style="display:flex;gap:8px;flex-wrap:wrap">${T.mode === 'finish' && !T.done[me] ? b('done', 'Mine is done', '', 1) : ''}${b('leave', 'Leave the session')}</div>`;
  }
  // refreshes a synchronized clock in place, once a second
  function tickClock(root, v, now) { const el = root && root.querySelector('[data-dk-clock]'), T = v && v.together; if (!el || !T || T.mode !== 'sync') return; const p = phase(T, now); el.textContent = p && !p.over ? (p.work ? 'Focus ' : 'Rest ') + mmss(p.left) + ` · round ${p.round}` : 'Time is up.';
    const g = root.querySelector('[data-dk-break]'); if (g) g.hidden = !breakOk(p); }
  // (13 Dec 2026, room idea #68) a rest block of a synchronized session can hold a 2-minute light game; offered only while 2+ minutes of rest are left
  function breakOk(p) { return !!(p && !p.over && !p.work && p.left >= 120000); }

  const API = { blank, apply, view, phase, tidy, gone, STUDY_MS, ui, tickClock, breakOk, MODES, PERMS, HERE_MS, LABEL };
  if (typeof module === 'object' && module.exports) module.exports = API; else g.KDDesk = API;
})(typeof self !== 'undefined' ? self : this);
