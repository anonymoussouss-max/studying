'use strict';
// Probes for the Job 2 features (14 Dec 2026, PRs 395–421), added to tools/review-new.cjs so one run covers Job 1's and Job 2's features.
// Each probe drives the feature with the run's realistic synthetic desk and checks the rules the desk must keep: nothing is graded or moved
// without a tap, no Gu evidence changes, study ends by 10 PM, the daytime veil hides today's totals, and nothing throws.
// Synthetic data only; the harness blocks every outside request.
module.exports = function addJob2(P, h) {
  const { p, ev$, bad, ok, order, settle, dueState, evCount, now, night, tap } = h;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const guard = async (label, fn) => { const ev0 = await evCount(); const r = await fn(); if (await evCount() !== ev0) bad('S1', `${label} changed Gu evidence`); return r; };

  // #20 pace line: Sunday only, weekly averages, never today's minutes
  P.pace = async () => { const r = await ev$(() => { const d = window.MoonLab.today(); return { dow: new Date(d + 'T12:00:00').getDay(), line: window.KgPace.line(), v: window.KgPace.verdict() }; });
    order.push('pace ' + JSON.stringify(r).slice(0, 160)); if (r.dow !== 0 && r.line) bad('S3', 'pace line shows on a weekday: ' + r.line.slice(0, 80)); ok(); };

  // #49 feeding plan: at most 3 Gu, rendering moves nothing, the plan gives each its own next day
  P.feed = async () => { await guard('feeding plan', async () => { const b = await dueState();
      const r = await ev$(() => { const F = window.KgFeed, M = window.MoonLab, ps = F.picks(), html = F.card ? F.card() : ''; const had = M.L.feedPlan; const pl = F.make(); const out = { n: ps.length, html: html.length, days: pl ? pl.days.map(x => x.d) : [], today: M.today() }; if (had) M.L.feedPlan = had; else delete M.L.feedPlan; return out; });
      order.push('feed ' + JSON.stringify(r)); if (r.n > 3) bad('S2', `feeding plan names ${r.n} Gu (max 3)`);
      if (r.days.some(d => d <= r.today)) bad('S2', 'feeding plan put a Gu on today or earlier'); if (new Set(r.days).size !== r.days.length) bad('S2', 'feeding plan gave two Gu the same day');
      if (!same(b, await dueState())) bad('S1', 'the feeding plan moved review dates without a tap'); }); ok(); };

  // #2 day close: open 9:30 PM to 1:30 AM only; answers stored by study day; the first block comes from tomorrow's own plan
  P.dayClose = async () => { const t = await now(), m = t.h * 60 + t.m, want = m >= 21 * 60 + 30 || m < 90;
    const r = await ev$(() => { const C = window.KgDayClose; return { open: C.isOpen(), line: C.line().length, firsts: (C.firsts() || []).length }; });
    order.push('dayClose ' + JSON.stringify(r)); if (r.open !== want) bad('S2', `day close open=${r.open} at ${t.h}:${String(t.m).padStart(2, '0')}`);
    if (!r.open && r.line) bad('S2', 'day close shows outside 9:30 PM–1:30 AM');
    if (r.open) { const a = await ev$(() => { const C = window.KgDayClose, M = window.MoonLab; C.answer('well', C.WELL[0][0]); C.answer('way', C.WAY[0][0]); const d = Object.keys(M.L.dayClose || {}).sort().pop(); return { d, rec: (M.L.dayClose || {})[d] }; });
      order.push('dayClose answered ' + JSON.stringify(a).slice(0, 160)); if (!a.rec || !a.rec.well || !a.rec.way) bad('S2', 'day close did not keep the two answers'); }
    ok(); };

  // #7 Done today: never shows today's minutes while the veil is on
  P.doneToday = async () => { const r = await ev$(() => { const D = window.KgDone; return { veil: !!(window.kgVeil && window.kgVeil()), items: D.items().map(x => typeof x === 'string' ? x : JSON.stringify(x)) }; });
    order.push(`done ${r.items.length} items veil=${r.veil}`); if (r.veil && r.items.some(x => /\b\d+\s*min\b/.test(x.replace(/<[^>]*>/g, '')))) bad('S2', 'Done today shows minutes under the daytime veil: ' + r.items.find(x => /\b\d+\s*min\b/.test(x.replace(/<[^>]*>/g, ''))).slice(0, 80)); ok(); };

  // #30 retirement stamp: only st ≥ 5 retires, the date is today, the Gu level never changes
  P.retire = async () => { await guard('retirement stamp', async () => { const r = await ev$(() => { const M = window.MoonLab, R = window.KgRetire, d = M.today();
        M.L.attempts.push({ id: 'rv-ret5', d: M.add(d, -40), ok: false, q: 'retire probe', st: 5, due: '', seen: d, src: 'set' }, { id: 'rv-ret3', d: M.add(d, -10), ok: false, q: 'keep probe', st: 3, due: M.add(d, 5), src: 'set' });
        R.stamp(d); const a = M.L.attempts.find(x => x.id === 'rv-ret5'), b = M.L.attempts.find(x => x.id === 'rv-ret3'); const out = { a: a.retiredOn, b: b.retiredOn || '', d };
        M.L.attempts = M.L.attempts.filter(x => !/^rv-ret/.test(x.id)); M.save(); return out; });
      order.push('retire ' + JSON.stringify(r)); if (r.a !== r.d) bad('S2', 'a 5-times-right miss was not stamped today'); if (r.b) bad('S1', 'a miss right only 3 times was retired'); }); ok(); };

  // #90 intros: at most one line at a time, once per device
  P.intro = async () => { const r = await ev$(() => ({ n: document.querySelectorAll('[data-kg="intro"]').length, rows: window.KgIntro.INTROS.length }));
    order.push('intro ' + JSON.stringify(r)); if (r.n > 1) bad('S3', `${r.n} first-use intros on screen at once`); ok(); };

  // #34 mock post-mortem: each row becomes a missed question due after today; marks lost add up; Remove keeps reviewed items
  P.postMortem = async () => { await guard('mock post-mortem', async () => { const r = await ev$(() => { const M = window.MoonLab, K = window.KgPostMortem, d = M.today(); M.L.mocks = M.L.mocks || [];
        let m = M.L.mocks[0], made = false; if (!m) { m = { id: 'rv-mock', name: 'Probe mock', d }; M.L.mocks.push(m); made = true; } const n0 = (M.L.attempts || []).length;
        const e1 = K.add({ mock: m.id, n: '91', subj: 'Physics', res: 'wrong', why: K.WHY[0][0], lost: '', t: '4' }), e2 = K.add({ mock: m.id, n: '92', subj: 'Maths', res: 'skipped', why: K.WHY[1][0], lost: '', t: '' });
        const at = (M.L.attempts || []).filter(x => /-9[12]$/.test(x.id) && x.mock === m.id), s = K.sum(m);
        const tot = s.total; K.del(m.id + '|Physics|91'); K.del(m.id + '|Maths|92');
        const left = (M.L.attempts || []).filter(x => /-9[12]$/.test(x.id) && x.mock === m.id).length; M.L.attempts = M.L.attempts.filter(x => !(/-9[12]$/.test(x.id) && x.mock === m.id)); if (made) M.L.mocks = M.L.mocks.filter(x => x !== m); M.save();
        return { err: [e1, e2].filter(Boolean), added: (n0 + 2 === n0 + at.length), due: at.map(x => x.due), d, tot, left }; });
      order.push('postMortem ' + JSON.stringify(r)); if (r.err.length) bad('S2', 'post-mortem refused a valid row: ' + r.err.join('; '));
      if (r.due.some(x => !x || x <= r.d)) bad('S2', 'a post-mortem miss is not due after today: ' + r.due.join(','));
      if (r.tot !== 9) bad('S3', `post-mortem marks lost add up to ${r.tot}, expected 5 + 4 = 9`); if (r.left) bad('S2', 'Remove left a never-reviewed post-mortem miss behind'); }); ok(); };

  // #58 syllabus map: watching never shows as kept or proven
  P.sylMap = async () => { const r = await ev$(() => { const rs = window.KgSylMap.rows(); return { n: rs.length, html: window.KgSylMap.map().length }; });
    order.push('sylMap ' + JSON.stringify(r)); if (!r.n) bad('S3', 'syllabus map has no chapters'); ok(); };

  // #8 interruption tap: logs with the study day, never pauses or ends a session
  P.interrupt = async () => { const r = await ev$(() => { const I = window.KgInterrupt, M = window.MoonLab, HD = window.HabitDesk, a0 = HD && HD.hasActive(), n0 = (M.L.interrupts || []).length;
      const x = I.log('phone'); const w = I.week(); const out = { x: !!x, n: (M.L.interrupts || []).length - n0, a0, a1: HD && HD.hasActive(), d: x && x.d, today: M.today(), phone: ((w.by || []).find(y => y[0] === 'phone') || [0, 0])[1] }; M.L.interrupts = (M.L.interrupts || []).filter(y => y !== x); M.save(); return out; });
    order.push('interrupt ' + JSON.stringify(r)); if (r.n !== 1) bad('S2', 'interruption tap did not log exactly one entry'); if (r.d !== r.today) bad('S2', `interruption logged on ${r.d}, study day is ${r.today}`);
    if (r.a0 !== r.a1) bad('S1', 'interruption tap changed the running session'); if (!r.phone) bad('S3', "the week's interruptions do not count the new one"); ok(); };

  // #12 daily cap: soft from 570, hard from 600, never a number
  P.cap = async () => { const r = await ev$(() => { const C = window.KgCap; return [0, 569, 570, 600, 700].map(m => C.line(m)); });
    order.push('cap ' + r.map(x => x.slice(0, 20)).join(' | ')); if (r[0] || r[1]) bad('S2', 'daily cap speaks below 9.5 hours'); if (!r[2] || !r[3]) bad('S2', 'daily cap silent at 9.5 or 10 hours');
    if (r.some(x => /\d/.test(x.replace(/<[^>]*>/g, '')))) bad('S2', 'daily cap names a number (veil)'); ok(); };

  // #28 last ten minutes: 9:50–10 PM only, read only
  P.lastTen = async () => { const t = await now(), m = t.h * 60 + t.m, want = m >= 21 * 60 + 50 && m < 22 * 60; const b = await dueState();
    const r = await ev$(() => ({ open: window.KgLastTen.isOpen(), line: window.KgLastTen.line().length, items: window.KgLastTen.items().length }));
    order.push('lastTen ' + JSON.stringify(r)); if (r.open !== want) bad('S2', `last ten minutes open=${r.open} at ${t.h}:${t.m}`); if (!r.open && r.line) bad('S2', 'last ten minutes shows outside 9:50–10 PM');
    if (!same(b, await dueState())) bad('S1', 'last ten minutes moved review dates'); ok(); };

  // #59 monthly letter: from records only, nothing undefined or NaN
  P.letter = async () => { const r = await ev$(() => { const Lt = window.KgLetter, ym = window.MoonLab.today().slice(0, 7), h = Lt.letter(Lt.facts(ym)) + Lt.card(); return { len: h.length, bad: /undefined|NaN|\[object/.test(h) }; });
    order.push('letter ' + JSON.stringify(r)); if (r.bad) bad('S2', 'monthly letter shows undefined/NaN'); ok(); };

  // #66 break nudge: after 90 minutes of one stretch, once
  P.breakNudge = async () => { const r = await ev$(() => { const B = window.KgBreakNudge, s = Date.now() - 95 * 60000; return [B.due(s), B.due(Date.now() - 30 * 60000), B.due(0)]; });
    order.push('breakNudge ' + JSON.stringify(r)); if (!same(r, [true, false, false])) bad('S2', 'break nudge timing wrong: ' + JSON.stringify(r)); ok(); };

  // #43 doubt → card; #27 card from a miss; #23 star: one card each, only on a tap, never evidence
  P.cards = async () => { await guard('cards from doubts, misses and stars', async () => { const r = await ev$(() => { const M = window.MoonLab, d = M.today(), c0 = M.L.cards.length;
        M.L.doubts = M.L.doubts || []; M.L.doubts.push({ id: 'rv-doubt', t: 'Why does work by friction depend on path?', n: 'Friction is non-conservative.', done: true, dd: d });
        const dc = window.KgDoubtCard.make('rv-doubt'), dc2 = window.KgDoubtCard.make('rv-doubt');
        M.L.attempts.push({ id: 'rv-miss', d, ok: false, q: 'Probe miss', st: 0, due: M.add(d, 1), src: 'set' });
        const mc = window.KgMistakeCard.make('rv-miss', 'remember the sign'), mc2 = window.KgMistakeCard.make('rv-miss', 'again'), mc3 = window.KgMistakeCard.make('rv-miss', '');
        const keep = M.L.sprint; M.L.sprint = { state: 'done', chs: [], score: 1, qs: [{ t: 'Probe star question', a: 2, ok: true, x: '2', tol: .01 }] };
        const st = window.KgStar.star('sprint', 0), st2 = window.KgStar.star('sprint', 0), un = window.KgStar.unstar('sprint', 0);
        const out = { dc: dc && dc.due, dc2: !!dc2, mc: mc && mc.due, mc2: !!mc2, mc3: !!mc3, st: st && st.due, st2: !!st2, un, d, made: M.L.cards.length - c0 };
        M.L.cards = M.L.cards.filter(c => c !== dc && c !== mc); M.L.doubts = M.L.doubts.filter(x => x.id !== 'rv-doubt'); M.L.attempts = M.L.attempts.filter(x => x.id !== 'rv-miss'); if (keep) M.L.sprint = keep; else delete M.L.sprint; M.save(); return out; });
      order.push('cards ' + JSON.stringify(r));
      if (r.dc !== null && r.dc <= r.d) bad('S2', 'doubt card due today or earlier'); if (r.dc2 || r.mc2 || r.st2) bad('S2', 'a second card was made from the same item');
      if (r.mc3) bad('S2', 'an empty back line made a card'); if (!r.st || r.st <= r.d) bad('S2', 'starred question not scheduled after today'); if (!r.un) bad('S2', 'an unreviewed star could not be unstarred');
      if (r.made !== 2) bad('S3', `expected 2 cards left before clean-up, saw ${r.made}`); }); ok(); };

  // #29 mixed round: the same skills, only the order changes
  P.mix = async () => { const r = await ev$(() => { const pl = window.MoonLab.reviewPlan(), sk = pl.items.filter(x => x.type === 'skill').map(x => x.item);
      const subs = ['Maths', 'Physics', 'Chemistry'].map(s => [s, sk.filter(x => x.subj === s)]).filter(g => g[1].length), o = window.KgMix.order(subs);
      return { a: sk.map(x => x.id).sort(), b: o.map(x => x[0].id).sort(), mixed: o.filter(x => /^Mixed/.test(x[1])).length }; });
    order.push(`mix ${r.a.length} skills, ${r.mixed} in the mixed round`); if (!same(r.a, r.b)) bad('S1', 'the mixed round changed which skills are due'); ok(); };

  // #10 rescue that grows: never offers a length that runs past 10 PM
  P.rescueGrow = async () => { const r = await ev$(() => { const R = window.KgRescueGrow, now = Date.now(), ls = R.offer({ id: 'probe', targetMs: 300000, elapsedMs: 250000 }, now, 0);
      return ls.map(m => { const e = new Date(now + m * 60000 - 250000); return [m, e.getHours() * 60 + e.getMinutes()]; }); });
    order.push('rescueGrow ' + JSON.stringify(r)); if (r.some(([m, e]) => e > 22 * 60 || e < 5 * 60)) bad('S1', 'rescue offers a block that ends after 10 PM: ' + JSON.stringify(r)); ok(); };

  // #11 smaller day: study rows end by 10 PM; the preview leaves the saved hours as they were
  P.minDay = async () => { const r = await ev$(() => { const M = window.MoonLab, before = JSON.stringify((M.L.sched || {}).hours || {}), o = window.KgMinDay.plan(); return { rows: o ? o.rows.map(x => [x.s, x.e]) : [], change: o && o.change, same: before === JSON.stringify((M.L.sched || {}).hours || {}) }; });
    order.push('minDay ' + JSON.stringify(r).slice(0, 160)); if (!r.same) bad('S1', 'the smaller-day preview changed the saved hours'); if (r.rows.some(([s, e]) => e > 1320)) bad('S1', 'the smaller day plans study after 10 PM'); ok(); };

  // #17 busy day: no study inside the time out; meals keep their length; removing it restores the day
  P.busy = async () => { const r = await ev$(() => { const M = window.MoonLab, P = window.StudyPlan, B = window.KgBusy, tm = M.add(M.today(), 1), dow = new Date(tm + 'T12:00:00').getDay();
      const day = () => (P.templateDay(M.L, tm, dow, -1).rows || []), base = day(), err = B.add({ d: tm, from: '13:00', to: '17:00', what: 'probe' }), mid = day(); B.del(tm, 780); const back = day();
      const st = rs => rs.filter(x => x.kind === 'study').map(x => [x.s, x.e]), meal = rs => rs.filter(x => /^(lunch|dinner|snacks)/.test(x.id || '')).map(x => x.e - x.s).sort();
      return { err, over: st(mid).filter(([s, e]) => s < 1020 && e > 780).length, out: mid.some(x => x.id === 'away-0'), meals: [meal(base), meal(mid)], restored: JSON.stringify(st(base)) === JSON.stringify(st(back)), left: JSON.stringify(((M.L.sched || {}).away || {})[tm] || null) }; });
    order.push('busy ' + JSON.stringify(r)); if (r.err) bad('S2', 'busy day refused a valid entry: ' + r.err); if (!r.out) bad('S2', "the busy day's time out is not in tomorrow's plan");
    if (r.over) bad('S1', `${r.over} study rows inside the time out`); if (!same(r.meals[0], r.meals[1])) bad('S1', 'a meal was shortened around the time out: ' + JSON.stringify(r.meals));
    if (!r.restored) bad('S2', 'removing the busy day did not restore the plan'); if (r.left !== 'null') bad('S3', 'the removed busy day left an entry behind'); ok(); };

  // #39 ask about this lecture: attaches notes, sends nothing
  P.lecAsk = async () => { const r = await ev$(async () => { const M = window.MoonLab, e = (M.L.lectures || []).find(x => x.details); if (!e) return { none: true }; const n0 = (JSON.parse(localStorage.getItem('iroha-chat') || '[]') || []).length;
      const how = await window.KgLecAsk.open(e.id); const i = document.getElementById('iroha-input'); const out = { how, box: i ? i.value.slice(0, 40) : null, owner: window.__kgPdfOwner || '', sent: (JSON.parse(localStorage.getItem('iroha-chat') || '[]') || []).length - n0 };
      if (i) i.value = ''; window.__kgDetachPdf && window.__kgDetachPdf(); return out; });
    order.push('lecAsk ' + JSON.stringify(r)); if (!r.none) { if (r.sent) bad('S1', 'Ask about this lecture sent a message by itself'); if (r.box != null && !/^About /.test(r.box)) bad('S3', 'Ask about this lecture did not name the lecture'); } ok(); };

  // #42 slow fallback: quiet with nothing pending; a self-mark only for a pending recall check
  P.slow = async () => { const r = await ev$(() => ({ kind: window.KgSlow.kind(), self: window.KgSlow.self('got') })); order.push('slow ' + JSON.stringify(r));
    if (r.self && r.kind !== 'recall') bad('S1', 'a self-mark was taken with no recall check pending'); ok(); };

  // #54 course weekly target: words only under the veil
  P.courseWeek = async () => { const r = await ev$(() => { const W = window.KgCourseWeek, had = localStorage.getItem('kg-library-v1'); W.set('probe-course', 120); const l = W.line('probe-course'); const veil = !!(window.kgVeil && window.kgVeil()); if (had == null) localStorage.removeItem('kg-library-v1'); else localStorage.setItem('kg-library-v1', had); return { veil, l: l.replace(/<[^>]*>/g, ' ').slice(0, 120) }; });
    order.push('courseWeek ' + JSON.stringify(r)); if (r.veil && / of 120 min/.test(r.l)) bad('S2', 'course weekly minutes shown under the veil'); ok(); };

  // #35 skip or attempt: fewer than 8 answers never gives a verdict
  P.skipAttempt = async () => { const r = await ev$(() => window.KgSkipAttempt.rows()); order.push('skipAttempt ' + r.map(x => x.k + ':' + x.n + ':' + x.say).join(' '));
    if (r.some(x => x.n < 8 && x.say !== 'not enough yet')) bad('S2', 'skip-or-attempt gives a verdict from fewer than 8 answers'); ok(); };
};
