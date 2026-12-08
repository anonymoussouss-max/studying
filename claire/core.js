// Claire's desk: the rules, kept apart from the page so they can be tested.
// Consistency cultivation, task-based Gu discovery and refinement, shelf slots, and the day planner.
(function (root) {
  'use strict';
  const Cat = typeof module === 'object' && module.exports ? require('./gu-catalogue.js') : root.ClaireGu;

  /* ---------- dates ---------- */
  const ymd = (t = new Date()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
  const monday = s => { const d = new Date(s + 'T12:00:00'); return addDays(s, -((d.getDay() + 6) % 7)); };

  /* ---------- consistency cultivation ----------
     A week (Monday to Sunday) is active when she studied on at least `target` different days (default 2).
     Ranks come from the total number of active weeks, ever. No streaks: a quiet week never takes anything away. */
  const RANK_AT = [0, 3, 8, 16, 28];
  const RANK_NAMES = ['First Rank', 'Second Rank', 'Third Rank', 'Fourth Rank', 'Fifth Rank'];
  function weeks(sessions, target = 2) {
    const days = {}; (sessions || []).forEach(x => { if (x && x.d && x.min > 0) days[x.d] = 1; });
    const by = {}; Object.keys(days).forEach(d => { const m = monday(d); by[m] = (by[m] || 0) + 1; });
    const t = Math.min(7, Math.max(1, Number(target) || 2));
    return Object.keys(by).sort().map(m => ({ m, days: by[m], active: by[m] >= t }));
  }
  function cultivation(sessions, target, floor) {
    const w = weeks(sessions, target), active = w.filter(x => x.active).length;
    let r = 0; RANK_AT.forEach((n, i) => { if (active >= n) r = i; });
    r = Math.min(RANK_AT.length - 1, Math.max(r, (Math.floor(+floor) || 1) - 1));
    const next = RANK_AT[r + 1];
    return { active, rank: r + 1, name: RANK_NAMES[r], next: next == null ? null : next, toNext: next == null ? 0 : next - active, weeks: w };
  }

  /* ---------- Gu discovery ----------
     Adding a task lays an egg: the first Gu in catalogue order, of the task's size (rank), whose discovery kind matches,
     that she doesn't own and isn't already waiting as an egg. Same inputs, same Gu: nothing is random, and no duplicates.
     Finishing the task awakens it. Each later finished task of a matching kind feeds it; 3 feedings refine it, 8 ascend it. */
  const STAGES = ['egg', 'base', 'refined', 'ascended'];
  const REFINE_AT = 3, ASCEND_AT = 8;
  function pickGu(state, kind, size) {
    const taken = new Set(Object.keys(state.gu || {}));
    (state.todos || []).forEach(t => { if (t.egg && !t.done) taken.add(t.egg); });
    // First Wick Gu is never laid by a task: it comes from her first ten-minute start
    const free = Cat.GU.filter(g => !taken.has(g.id) && g.id !== 'c001');
    const r = Math.min(5, Math.max(1, Number(size) || 1));
    // the asked rank first, then smaller ranks, then larger: a kind match beats an exact rank
    const order = [r]; for (let i = 1; i < 5; i++) { if (r - i >= 1) order.push(r - i); if (r + i <= 5) order.push(r + i); }
    for (const rr of order) { const g = free.find(x => x.rank === rr && (!kind || x.kinds.includes(kind))); if (g) return g.id; }
    for (const rr of order) { const g = free.find(x => x.rank === rr); if (g) return g.id; }
    return null; // all 100 found
  }
  // a finished task: awaken its egg, and feed the awakened Gu whose kinds match (the closest to its next stage first)
  function finishTask(state, task, today = ymd()) {
    state.gu = state.gu || {};
    const out = { awoke: null, fed: null, rose: null };
    if (task.egg && !state.gu[task.egg]) { state.gu[task.egg] = { got: today, feed: 0, stage: 1, task: task.id || null, size: task.size || 1, cond: task.cond || 'task' }; out.awoke = task.egg; return out; }
    const cand = Object.keys(state.gu).filter(id => { const g = Cat.byId(id); return g && state.gu[id].stage < 3 && (!task.kind || g.kinds.includes(task.kind)); });
    if (!cand.length) return out;
    cand.sort((a, b) => state.gu[b].feed - state.gu[a].feed || (a < b ? -1 : 1));
    const id = cand[0], g = state.gu[id]; g.feed++; out.fed = id;
    const st = g.feed >= ASCEND_AT ? 3 : g.feed >= REFINE_AT ? 2 : 1;
    if (st > g.stage) { g.stage = st; out.rose = STAGES[st]; }
    return out;
  }
  // un-ticking a task puts its Gu back to sleep only if nothing else depends on it: this task awakened it, it was never fed,
  // it isn't on her shelf, and losing it wouldn't close a shelf compartment that holds another Gu
  function unfinishTask(state, task) {
    const g = task.egg && state.gu && state.gu[task.egg];
    if (!g || g.feed !== 0 || g.stage !== 1 || (g.task && g.task !== task.id)) return false;
    const shelf = (state.shelf || []).filter(id => state.gu[id]), n = Object.keys(state.gu).length;
    if (shelf.includes(task.egg) || (slots(n - 1) < slots(n) && shelf.length > slots(n - 1))) return false;
    delete state.gu[task.egg]; return true;
  }

  /* ---------- the study shelf: 4 compartments, opened by collection size ---------- */
  // the shelf is also her game loadout: equip slots by unique Gu owned (spec part X: 1, 5, 15, 30)
  const SLOT_AT = [1, 5, 15, 30];
  const slots = n => SLOT_AT.filter(x => n >= x).length;

  /* ---------- the day planner ----------
     Lays open tasks into today's study window, after now. Assignment Priority Mode: earliest due date first, then size.
     Blocks follow her study mode (25/5, 50/10 or one gentle 10-minute start). Never past the window's end:
     what doesn't fit is listed as "tomorrow", never squeezed in. */
  const MODES = { gentle: [10, 5], pomodoro: [25, 5], deep: [50, 10], open: [45, 10] };
  const SIZE_MIN = { 1: 20, 2: 40, 3: 75, 4: 120, 5: 180 };
  function planDay(state, nowMin, opts = {}) {
    const R = Object.assign({ start: 600, end: 1320, mode: 'pomodoro' }, state.routine || {}, opts);
    const [work, rest] = MODES[R.mode] || MODES.pomodoro;
    const today = opts.today || ymd();
    const open = (state.todos || []).filter(t => !t.done).map((t, i) => ({ t, i, due: t.due || '9999-12-31', left: Math.max(10, (SIZE_MIN[t.size] || 20) - (t.spent || 0)) }));
    // an order she accepted (from Ayan's suggestion) comes first; anything it doesn't list follows in the usual order
    const ord = Array.isArray(opts.order) ? opts.order : null, rk = o => { const i = ord ? ord.indexOf(o.t.id) : -1; return i < 0 ? 1e3 : i; };
    if (ord) open.sort((a, b) => rk(a) - rk(b) || (rk(a) === 1e3 ? (a.due < b.due ? -1 : a.due > b.due ? 1 : 0) : 0) || a.i - b.i);
    else if (R.priority !== false) open.sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : (b.t.size || 1) - (a.t.size || 1) || a.i - b.i);
    let at = Math.max(R.start, Math.ceil(nowMin / 5) * 5);
    const blocks = [], later = [];
    for (const o of open) {
      let left = o.left;
      while (left > 0) {
        if (at + 10 > R.end) break;
        const len = Math.min(work, left, R.end - at);
        blocks.push({ id: o.t.id, from: at, to: at + len, t: o.t.t, due: o.t.due || '' });
        left -= len; at += len;
        if (at + rest < R.end) { blocks.push({ rest: true, from: at, to: at + rest }); at += rest; }
      }
      if (left > 0) later.push({ id: o.t.id, t: o.t.t, min: left, overdue: o.t.due && o.t.due < today });
    }
    while (blocks.length && blocks[blocks.length - 1].rest) blocks.pop();
    return { blocks, later, start: R.start, end: R.end, order: ord };
  }
  // plan history: every change keeps the previous plan, so she can step back (up to 30)
  function keep(state, plan, why, auto) {
    state.planHist = (state.planHist || []).concat(state.today ? [state.today] : []).slice(-30);
    state.today = Object.assign({ at: Date.now(), why }, plan, auto ? { auto: true } : {});
  }
  // stepping back is a fresh choice: the adaptive planner waits its usual 15 minutes before touching it
  function revert(state) { const h = state.planHist || [], p = h[h.length - 1]; if (!p || !state.today || p.d !== state.today.d) return false; h.pop(); state.today = Object.assign({}, p, { at: Date.now() }); return true; }

  const api = { ymd, addDays, monday, weeks, cultivation, RANK_AT, RANK_NAMES, STAGES, REFINE_AT, ASCEND_AT, pickGu, finishTask, unfinishTask, SLOT_AT, slots, MODES, SIZE_MIN, planDay, keep, revert };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.ClaireCore = api;
})(typeof self !== 'undefined' ? self : this);
