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
