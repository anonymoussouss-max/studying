// The Planner (7 Dec 2026): an independent AI, separate from Kaguya and Iroha, that makes the day's plan on both desks.
// It only makes choices (Ayan: today's focus subject; Claire: the order of open tasks). Each desk's own scheduler turns those
// choices into clock times, so sleep, meals, wind-down, fixed commitments and the day's study allowance can't move.
// Separate briefings: each desk sends only its own data plus what the other person shares with it. No mood, journal, chat,
// health or medication data is ever sent. A failed or unreadable answer leaves the plan as it was.
(function () {
  const URL = 'https://ame-bkend321.vercel.app/api/chat';
  const MAX_AUTO = 6, GAP = 20 * 60000; // automatic asks per desk per day, and the least time between them

  const MANUAL = {
    ayan: `DESK MANUAL (Ayan's desk). Ayan studies Class 11-12 Physics, Chemistry and Maths for JEE, aiming to finish within about 24 months of starting.
The desk's scheduler lays out every day by itself: fixed meals, tea, piano, commitments, wind-down and sleep (bedtime 1:30 AM) never move, and the day's study allowance (its hours) is a hard ceiling. If study runs past the plan, the latest blocks become free time so the day stays inside its hours; Ayan chose to keep that rule.
The day's study comes in packages by its size: 6 h is Maths, or Physics + Chemistry; 8 h is Maths + one of Physics or Chemistry; 10 h is all three. The FOCUS subject decides the package: focus Maths on a 6 h day means Maths; focus Physics or Chemistry means Physics + Chemistry; on an 8 h day focus Physics or Chemistry picks that one to go with Maths (focus Maths lets the scheduler pick the one further behind). Focus also goes first in the order of work.
Work moves in stages: a lecture is watched whole, then revised the same or next day by re-solving all its class examples; Maths lectures then get homework (TAH/KCLS, then KTK). Owed revision and homework come before new lectures. German, the course library and Coursera sit outside the study allowance.
Without a set focus, the scheduler picks the subject furthest below its target share over the last 14 days. Set a focus only when the brief gives a reason to differ (an exam, owed follow-ups, the forecast, a long gap in one subject); otherwise answer "auto".`,
    claire: `DESK MANUAL (Claire's desk). Claire studies a BA in Psychology and English. The desk keeps a list of open tasks, each with a size from 1 (about 20 min) to 5 (a few hours), an optional due date and a kind (reading, essay, revision and so on).
The desk's scheduler lays tasks out from now until the end of Claire's study day in work and rest blocks (Pomodoro or a longer mode Claire chose). It fills tasks in the ORDER it is given; what doesn't fit moves to later days. Claire's study day, rests and the plan lock are Claire's own and never move.
Good orders: anything due soonest first, especially overdue work; then work that unblocks other tasks; then large tasks that need several days started early, broken by smaller ones so a day isn't one long grind. Respect Claire's own goals when the brief has them.`
  };

  const day = () => { const n = new Date(); if (n.getHours() < 4) n.setDate(n.getDate() - 1); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); };
  const key = desk => 'kd-planner-' + desk;
  const log = desk => { try { const x = JSON.parse(localStorage.getItem(key(desk)) || 'null'); if (x && x.d === day()) return x; } catch (e) {} return { d: day(), n: 0, at: 0 }; };
  const on = desk => { try { return localStorage.getItem(key(desk) + '-off') !== '1'; } catch (e) { return true; } };
  function setOn(desk, yes) { try { if (yes) localStorage.removeItem(key(desk) + '-off'); else localStorage.setItem(key(desk) + '-off', '1'); } catch (e) {} }
  // an automatic ask is allowed at most MAX_AUTO times a day and GAP apart; pressing the button always asks
  function allowed(desk, now = Date.now()) { const x = log(desk); return on(desk) && x.n < MAX_AUTO && now - x.at >= GAP; }
  function note(desk, now = Date.now()) { const x = log(desk); x.n++; x.at = now; try { localStorage.setItem(key(desk), JSON.stringify(x)); } catch (e) {} }

  // the first JSON object in the reply, or null
  function parse(text) {
    const s = String(text || ''), i = s.indexOf('{'), j = s.lastIndexOf('}'); if (i < 0 || j <= i) return null;
    try { const o = JSON.parse(s.slice(i, j + 1)); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (e) { return null; }
  }
  const reason = r => String(r == null ? '' : r).replace(/\s+/g, ' ').trim().slice(0, 200);

  function prompt(desk, brief, schema, manualText) {
    return (manualText || MANUAL[desk]) + '\n\nBRIEF (from the desk, as JSON):\n' + JSON.stringify(brief) + '\n\nYOUR CHOICES: ' + schema + '\n\nReply with JSON only.';
  }

  // ask(desk, brief, schema, { manual, manualText }) → the parsed object, or null when not allowed, offline or unreadable
  // manualText replaces the desk manual for one ask (the desk's own "talk to the Planner" conversation)
  async function ask(desk, brief, schema, o = {}) {
    if (!MANUAL[desk] || (!o.manual && !allowed(desk))) return null;
    if (!o.manual) note(desk); // only automatic asks count toward the day's limit; pressing the button is unlimited
    const content = prompt(desk, brief, schema, o.manualText).slice(0, 13500);
    try {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 30000);
      const r = await (o.fetch || fetch)(URL, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: c.signal, body: JSON.stringify({ purpose: 'plan', messages: [{ role: 'user', content }] }) });
      clearTimeout(t); const j = r.ok ? await r.json().catch(() => null) : null;
      return parse(j && j.reply);
    } catch (e) { return null; }
  }

  window.KDPlanner = { ask, allowed, note, on, setOn, parse, reason, prompt, MANUAL, MAX_AUTO };
})();

// (23 Dec 2026) Spaced Repetition Classroom sync, Gu evidence, skill-rotation & typed-answer guard:
// 1) Resolve readable skill names & lecture titles in KgReviewCore.checkAsk (and fall back to the
//    least-tested block skill instead of refusing with "the skill is not in this block").
// 2) Recognize Q1./Q2. problem lines ending in a period in KgReviewCore.proseQuestion.
// 3) Prevent hidden background repair calls from substituting a different question than chat.
// 4) Record Gu evidence reliably on confident/hesitant Gu-check grades (even when multi-linked or synthetic).
// 5) Rotate untested objectives in note()/tail() and block premature auto-finish while objectives are untested.
// 6) Show exact classroom vs missed-questions counts on the Spaced Repetition Classroom card with 1-click access.
// 7) Do not ask for notebook photos or full written working; accept typed final answers directly as confident.
(function () {
  if (typeof window === 'undefined' || !window.KgReviewCore || window.KgReviewCore.__srsAskPatched) return;
  const C = window.KgReviewCore;
  const STOP = new Set(['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'solve', 'find', 'for', 'the', 'all', 'real', 'satisfying', 'value', 'values', 'given', 'that', 'then', 'and', 'with', 'from', 'what', 'which', 'how', 'show', 'prove']);
  const words = t => String(t || '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2);
  const sigToks = t => [...new Set((String(t || '').toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => !STOP.has(w)))];
  const allSkills = () => (window.MoonLab && window.MoonLab.L && Array.isArray(window.MoonLab.L.skills)) ? window.MoonLab.L.skills : [];
  const skObj = id => allSkills().find(s => s && s.id === id) || null;
  const skName = id => { const s = skObj(id); return (s && s.name) ? String(s.name) : String(id || ''); };
  const pctOf = id => { try { return typeof C.pctOf === 'function' ? C.pctOf(skObj(id)) : 0; } catch (e) { return 0; } };
  const todayOf = () => (window.MoonLab && typeof window.MoonLab.today === 'function') ? window.MoonLab.today() : new Date().toISOString().slice(0, 10);

  function nextTargetSkill(ws, countOpen) {
    const sks = Array.isArray(ws && ws.sk) ? ws.sk.filter(Boolean) : [];
    if (!sks.length) return '';
    const counts = {};
    for (const id of sks) counts[id] = 0;
    for (const q of (ws.qs || [])) if (q && q.v && q.sk in counts) counts[q.sk]++;
    if (countOpen) {
      const open = (ws.qs || []).find(q => q && !q.v && !q.skipped);
      if (open && open.sk in counts) counts[open.sk]++;
    }
    return sks.slice().sort((a, b) => (counts[a] || 0) - (counts[b] || 0) || pctOf(a) - pctOf(b))[0];
  }

  function dueGuMatch(ws, skId, d) {
    const s = skObj(skId);
    const guDue = (window.KgDue && typeof window.KgDue.guItems === 'function') ? (window.KgDue.guItems(d || todayOf()) || []) : [];
    if (!guDue.length) return null;
    const wsItem = ws && Array.isArray(ws.items) ? ws.items.find(it => it && Array.isArray(it.skills) && it.skills.includes(skId)) : null;
    const itemName = wsItem && /^Gu check\s*·\s*/i.test(wsItem.title || '') ? String(wsItem.title).replace(/^Gu check\s*·\s*/i, '').trim().toLowerCase() : '';
    const essSet = new Set(Array.isArray(s && s.ess) ? s.ess : []);
    const hits = guDue.filter(g => {
      if (!g || !g.id) return false;
      const eid = String(g.id).split('|')[1] || '';
      const gName = String(g.title || '').replace(/^Gu check\s*·\s*/i, '').trim().toLowerCase();
      return g.sk === skId || (eid && essSet.has(eid)) || (itemName && gName === itemName);
    });
    if (!hits.length) return null;
    if (itemName) {
      const exact = hits.find(g => String(g.title || '').replace(/^Gu check\s*·\s*/i, '').trim().toLowerCase() === itemName);
      if (exact) return exact;
    }
    return hits[0];
  }

  const origProseQ = C.proseQuestion;
  C.proseQuestion = function (reply) {
    const hit = typeof origProseQ === 'function' ? origProseQ(reply) : '';
    if (hit) return hit;
    const lines = String(reply || '').split('\n').map(s => s.trim()).filter(Boolean);
    for (let i = lines.length - 1; i >= Math.max(0, lines.length - 12); i--) {
      const raw = lines[i].replace(/\*\*/g, '').trim();
      if (!raw || /^\[Desk\b/i.test(raw)) continue;
      const m = /^(?:Q(?:uestion)?\s*#?\s*\d{1,2})\s*[:.)\-]\s*(.+)$/i.exec(raw);
      if (!m) continue;
      const body = m[1].trim();
      if (body.length < 8 || body.length > 400) continue;
      if (!/[0-9=<>≤≥√∫^/]|\b(solve|find|show|prove|calculate|compute|evaluate|simplify|differentiate|integrate|derive|determine|state|explain|write|what|why|which|how)\b/i.test(body)) continue;
      return raw.slice(0, 400);
    }
    return '';
  };

  function resolveBlockSkill(ws, rawSkill) {
    const skList = Array.isArray(ws && ws.sk) ? ws.sk : [];
    if (!skList.length) return String(rawSkill || '');
    const cur = String(rawSkill || '');
    if (skList.includes(cur)) return cur;
    const all = allSkills();
    const valid = all.length ? skList.filter(id => !!skObj(id)) : skList;
    const pool = valid.length ? valid : skList;
    const want = words(cur);
    if (want.length) {
      const scored = pool.map(id => {
        const s = skObj(id);
        const it = (ws.items || []).find(x => x && Array.isArray(x.skills) && x.skills.includes(id));
        const hay = new Set(words(id + ' ' + (s ? s.name : '') + ' ' + (it ? it.title : '')));
        return { id, n: want.filter(w => hay.has(w)).length, p: pctOf(id) };
      }).sort((a, b) => b.n - a.n || a.p - b.p);
      if (scored[0] && scored[0].n > 0) return scored[0].id;
    }
    return nextTargetSkill({ sk: pool, qs: ws.qs || [] }, false) || pool[0];
  }

  const origCheckAsk = C.checkAsk;
  C.checkAsk = function (ws, o, turn) {
    if (!ws || !o || String(o.block || '') !== ws.id) return origCheckAsk(ws, o, turn);
    const nextO = Object.assign({}, o);
    if (Array.isArray(ws.sk) && ws.sk.length && !ws.sk.includes(String(nextO.skill || ''))) {
      nextO.skill = resolveBlockSkill(ws, nextO.skill);
    }
    if (window.__kgRepairing && ws.lastSaid) {
      const chatQ = C.proseQuestion(ws.lastSaid);
      if (chatQ) {
        const ct = sigToks(chatQ), qt = new Set(sigToks(nextO.q));
        const shared = ct.filter(w => qt.has(w)).length;
        if (ct.length >= 2 && shared < Math.ceil(ct.length * 0.4)) nextO.q = chatQ;
      }
    }
    return origCheckAsk(ws, nextO, turn);
  };

  const NO_WORK_TAIL = ' Do NOT ask for photos or full written working—accept a typed final answer directly and grade a correct typed answer as confident right away.';

  if (typeof C.tail === 'function') {
    const origTail = C.tail;
    C.tail = function (ws, text) {
      let out = origTail(ws, text);
      if (!ws || !out || !Array.isArray(ws.sk) || !ws.sk.length) return out;
      const open = (ws.qs || []).find(q => q && !q.v && !q.skipped);
      const nextId = nextTargetSkill(ws, !!open);
      if (nextId) out = out.replace(/"skill":"<skill id>"/g, `"skill":"${nextId}"`);
      if (open) {
        const g = dueGuMatch(ws, open.sk, ws.d);
        const essId = g ? String(g.id || '').split('|')[1] || '' : '';
        if (essId && !out.includes('"ess":')) {
          out = out.replace('"v":"confident|hesitant|hinted|guess|wrong"', `"v":"confident|hesitant|hinted|guess|wrong","ess":"${essId}"`);
        }
      }
      const untested = ws.sk.filter(id => !(ws.qs || []).some(q => q && q.v && q.sk === id));
      let extra = NO_WORK_TAIL;
      if (ws.sk.length > 1 && untested.length > 0 && !ws.custom) {
        out = out.replace(/\s*<<act\s+\{(?:(?!>>).)*?"op"\s*:\s*"finish"(?:(?!>>).)*?\}\s*>>/gi, '');
        extra = ` Next question MUST test skill "${nextId}" (${skName(nextId)}). Do NOT finish while ${untested.length} objective${untested.length === 1 ? ' is' : 's are'} untested (${untested.map(id => id + ' = ' + skName(id)).join('; ')}).` + NO_WORK_TAIL;
      }
      out = out.endsWith(']') ? out.slice(0, -1) + extra + ']' : out + extra;
      return out;
    };
  }

  if (typeof C.note === 'function') {
    const origNote = C.note;
    C.note = function (ctx) {
      let out = origNote(ctx);
      const ws = ctx && ctx.ws;
      if (!ws || !out || !Array.isArray(ws.sk) || !ws.sk.length) return out;
      const open = (ws.qs || []).find(q => q && !q.v && !q.skipped);
      const nextId = nextTargetSkill(ws, !!open);
      if (nextId) out = out.replace(/"skill":"<skill id>"/g, `"skill":"${nextId}"`);
      out = out.replace(
        /When I send complete working \(typed or a photo\)[\s\S]*?A right answer without sound reasoning is a guess\./,
        'Do NOT ask me to send my working, full steps, or a photo of my notebook. Accept a typed final answer (or a brief 1-line typed answer) directly and grade it straight away as confident when it is correct; ask a brief typed follow-up only if the answer is wrong or genuinely unclear. Only use "guess" if I say I guessed or clearly picked at random.'
      );
      out = out.replace(
        'confident (right on my own, sound reasoning)',
        'confident (right on my own; a correct typed final answer counts without photos or full written working)'
      );
      const untested = ws.sk.filter(id => !(ws.qs || []).some(q => q && q.v && q.sk === id));
      if (ws.sk.length > 1 && untested.length > 0 && !ws.custom) {
        const cue = `\nRotate across all objectives: next question MUST test "${nextId}" (${skName(nextId)}). Do NOT call finish while any objective has 0 graded questions.`;
        out = out.endsWith(']') ? out.slice(0, -1) + cue + ']' : out + cue;
      }
      return out;
    };
  }

  if (typeof window.__kgTutorNote === 'function' && !window.__kgTutorNote.__srsNoWorkingPatched) {
    const origTutorNote = window.__kgTutorNote;
    const wrappedTutorNote = function () {
      let out = origTutorNote();
      if (typeof out !== 'string' || !out) return out;
      const hasWs = !!(window.MoonLab && window.MoonLab.L && window.MoonLab.L.ws);
      if (!hasWs) {
        out = out.replace(
          'After a correct answer, say Correct and ask ONE short reasoning check, unless my working already explains it clearly: then say so and move on.',
          'After a correct answer, say Correct and move on; do NOT ask for photos or full written working unless I ask you to check my working.'
        );
        if (!out.includes('Do NOT ask me to send working')) {
          const addendum = ' Do NOT ask me to send working, full steps, or photos of my notebook—accept a typed final answer directly unless I offer my working.';
          out = out.endsWith(']') ? out.slice(0, -1) + addendum + ']' : out + addendum;
        }
      }
      return out;
    };
    wrappedTutorNote.__srsNoWorkingPatched = true;
    window.__kgTutorNote = wrappedTutorNote;
  }

  if (typeof window.__kgDeskActions === 'function' && !window.__kgDeskActions.__srsFinishGuarded) {
    const origDeskActions = window.__kgDeskActions;
    const wrappedDeskActions = async function (who, reply, messages) {
      const L = window.MoonLab && window.MoonLab.L;
      const ws = L && L.ws;
      if (who === 'iroha' && ws && !ws.custom && Array.isArray(ws.sk) && ws.sk.length > 1 && /<<\s*act\b/i.test(String(reply || ''))) {
        const parsed = typeof C.parseActs === 'function' ? C.parseActs(String(reply || '')) : null;
        const hasFinish = parsed && parsed.acts.some(a => a && String(a.op || '').toLowerCase() === 'finish' && String(a.block || '') === ws.id);
        if (hasFinish) {
          const gradedSk = new Set((ws.qs || []).filter(q => q && q.v).map(q => q.sk));
          const open = (ws.qs || []).find(q => q && !q.v && !q.skipped);
          for (const a of parsed.acts) {
            if (a && String(a.op || '').toLowerCase() === 'grade') {
              if (open && (!a.q || a.q === open.id || /^q?\d+$/i.test(String(a.q)))) gradedSk.add(open.sk);
              if (a.skill && ws.sk.includes(a.skill)) gradedSk.add(a.skill);
            }
          }
          const untested = ws.sk.filter(id => !gradedSk.has(id));
          if (untested.length > 0) {
            const stripped = String(reply).replace(/<<\s*act\s+\{(?:(?!>>).)*?"op"\s*:\s*"finish"(?:(?!>>).)*?\}\s*>>/gi, '');
            const res = await origDeskActions.call(this, who, stripped, messages);
            const names = untested.map(skName).join(', ');
            return String(res || '') + `\n\n[Desk · kept the block open because ${untested.length} objective${untested.length === 1 ? ' is' : 's are'} still untested (${names}). Say "next question" to cover ${untested.length === 1 ? 'it' : 'them'}, or press Finish and see the report.]`;
          }
        }
      }
      return origDeskActions.call(this, who, reply, messages);
    };
    wrappedDeskActions.__srsFinishGuarded = true;
    window.__kgDeskActions = wrappedDeskActions;
  }

  if (window.KgRevSync && typeof window.KgRevSync.fromGrade === 'function' && !window.KgRevSync.fromGrade.__srsGuPatched) {
    const R = window.KgRevSync;
    const origFromGrade = R.fromGrade;
    const wrappedFromGrade = function (o) {
      const first = origFromGrade.call(R, o);
      if (first && first.length) return first;
      if (!o || o.afterHelp) return first || [];
      const V = C.V || {};
      if (!V[o.v] || V[o.v].r !== 'ok') return first || [];
      const L = window.MoonLab && window.MoonLab.L;
      const ws = L && L.ws && (!o.ws || L.ws.id === o.ws) ? L.ws : null;
      if (!ws) return first || [];
      const d = o.d || todayOf();
      const g = dueGuMatch(ws, o.sk, d);
      if (!g || !g.id || !g.gu) return first || [];
      const essId = String(g.id).split('|')[1] || '';
      if (!essId) return first || [];
      const retry = origFromGrade.call(R, Object.assign({}, o, { ess: essId }));
      if (retry && retry.length) return retry;
      // Fallback for synthetic sk-gu-* skills without a desk chapter id: write the approved Gu evidence record directly.
      try {
        const st = typeof R.readSt === 'function' ? R.readSt() : null;
        const skRec = st && st.skills && st.skills[g.gu];
        const list = skRec && skRec.status === 'approved' && Array.isArray(skRec.list) ? skRec.list : null;
        const pick = list && list.find(x => x && x.id === essId);
        if (!pick) return [];
        const recId = 'rv:' + String(o.qid || '') + ':' + pick.id;
        st.ev = Array.isArray(st.ev) ? st.ev : [];
        if (st.ev.some(e => e && e.id === recId)) return [];
        const s = skObj(o.sk);
        st.ev.push({
          id: recId, gu: g.gu, skill: pick.id, depth: pick.depth, how: 'independent', fresh: true,
          at: o.at || Date.now(), d, kind: 'review', v: o.v, ai: 'Provisional AI assessment (Iroha)',
          src: { sk: s ? s.id : String(o.sk || ''), name: String((s && s.name) || g.title || '').slice(0, 120), q: String(o.qid || ''), ws: o.ws || '', att: o.att || '' }
        });
        window.localStorage.setItem('kg-cult-v1', JSON.stringify(st));
        return [recId];
      } catch (e) { return []; }
    };
    wrappedFromGrade.__srsGuPatched = true;
    R.fromGrade = wrappedFromGrade;
  }

  if (typeof window.__kgAsk === 'function' && !window.__kgAsk.__srsRepairGuarded) {
    const rawAsk = window.__kgAsk;
    const wrappedAsk = function (who, text, image, long, sig) {
      if (window.__kgRepairing && who === 'iroha' && typeof text === 'string' && text.includes('[desk check,')) {
        text = text.replace(
          /If\s+\w+\s+reply asked a new question for the block,\s*output ONLY this line/,
          'If that reply asked a new question for the block, copy the EXACT question text verbatim from that reply (NEVER invent or substitute a different question) and output ONLY this line'
        );
      }
      return rawAsk.call(this, who, text, image, long, sig);
    };
    wrappedAsk.__srsRepairGuarded = true;
    window.__kgAsk = wrappedAsk;
  }

  if (window.MoonLab && window.MoonLab.PANELS && typeof window.MoonLab.PANELS.srs === 'function' && !window.MoonLab.PANELS.srs.__srsCountPatched) {
    const M = window.MoonLab;
    const origSrs = M.PANELS.srs;
    const wrappedSrs = function () {
      let h = origSrs();
      try {
        if (!h || !h.includes('data-kg="srs-classroom"')) return h;
        const due = window.__kgDueAll ? window.__kgDueAll() : null;
        const d = todayOf();
        const guN = (window.KgDue && typeof window.KgDue.guItems === 'function') ? (window.KgDue.guItems(d) || []).length : 0;
        const classN = (due ? (due.lectures || []).length + (due.skills || []).length : 0) + guN;
        const qcN = due ? (due.misses || []).length + (due.cards || []).length : 0;
        h = h.replace(/<section class="kws" data-kg="srs-classroom"[\s\S]*?<\/section>/, sec => {
          let s2 = sec;
          if (classN > 0 && qcN > 0) {
            s2 = s2.replace(/\d+ due today\. /, `${classN} classroom review${classN === 1 ? '' : 's'} due today (${qcN} missed question${qcN === 1 ? '' : 's'}/card${qcN === 1 ? '' : 's'} run in Questions &amp; cards below). `);
            if (!s2.includes('data-a="kgsrgo"')) {
              s2 = s2.replace(/(<button type="button" class="kws-p" data-ws="start"[^>]*>Start session<\/button>)/, `$1<button type="button" data-a="kgsrgo">Start missed questions (${qcN})</button>`);
            }
          } else if (classN > 0) {
            s2 = s2.replace(/\d+ due today\. /, `${classN} classroom review${classN === 1 ? '' : 's'} due today. `);
          } else if (qcN > 0) {
            s2 = s2.replace(/\d+ due today\. /, `0 classroom reviews due today · ${qcN} missed question${qcN === 1 ? '' : 's'}/card${qcN === 1 ? '' : 's'} ready below. `);
          }
          return s2;
        });
      } catch (e) {}
      return h;
    };
    wrappedSrs.__srsCountPatched = true;
    M.PANELS.srs = wrappedSrs;
  }

  C.__srsAskPatched = true;
})();
