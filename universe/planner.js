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

// (23 Dec 2026) Spaced Repetition Classroom ask/repair sync guard:
// 1) Resolve readable skill names & lecture titles in KgReviewCore.checkAsk (and fall back to the weakest
//    untested block skill instead of refusing with "the skill is not in this block").
// 2) Recognize Q1./Q2. problem lines ending in a period in KgReviewCore.proseQuestion.
// 3) Prevent hidden background repair calls from substituting a different question than what was shown in chat.
(function () {
  if (typeof window === 'undefined' || !window.KgReviewCore || window.KgReviewCore.__srsAskPatched) return;
  const C = window.KgReviewCore;
  const STOP = new Set(['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'solve', 'find', 'for', 'the', 'all', 'real', 'satisfying', 'value', 'values', 'given', 'that', 'then', 'and', 'with', 'from', 'what', 'which', 'how', 'show', 'prove']);
  const words = t => String(t || '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2);
  const sigToks = t => [...new Set((String(t || '').toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => !STOP.has(w)))];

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
    const allSkills = (window.MoonLab && window.MoonLab.L && Array.isArray(window.MoonLab.L.skills)) ? window.MoonLab.L.skills : [];
    const skObj = id => allSkills.find(s => s && s.id === id) || null;
    const valid = allSkills.length ? skList.filter(id => !!skObj(id)) : skList;
    const pool = valid.length ? valid : skList;
    const pct = id => { try { return typeof C.pctOf === 'function' ? C.pctOf(skObj(id)) : 0; } catch (e) { return 0; } };
    const want = words(cur);
    if (want.length) {
      const scored = pool.map(id => {
        const s = skObj(id);
        const it = (ws.items || []).find(x => x && Array.isArray(x.skills) && x.skills.includes(id));
        const hay = new Set(words(id + ' ' + (s ? s.name : '') + ' ' + (it ? it.title : '')));
        return { id, n: want.filter(w => hay.has(w)).length, p: pct(id) };
      }).sort((a, b) => b.n - a.n || a.p - b.p);
      if (scored[0] && scored[0].n > 0) return scored[0].id;
    }
    const graded = new Set((ws.qs || []).filter(q => q && q.v).map(q => q.sk));
    const asked = new Set((ws.qs || []).map(q => q && q.sk).filter(Boolean));
    const ordered = pool.slice().sort((a, b) => pct(a) - pct(b));
    return ordered.find(id => !asked.has(id)) || ordered.find(id => !graded.has(id)) || ordered[0];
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

  C.__srsAskPatched = true;
})();
