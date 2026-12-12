'use strict';
// A made-up desk shaped like a real one after a few months of use (13 Dec 2026 reliability pass). Synthetic only: no real records.
// It runs inside the page (pass seedRealistic.toString() to page.evaluate) after the desk has loaded once, then the page is reloaded.
//   o.missed: how many days before today had no study (2 or 3), o.exam: an exam time reserved for tomorrow, o.mark: a private marker
// What it holds: lectures and skills due and overdue across the three subjects, Gu at every vitality level (1, 7, 21 and 30 days
// overdue), approved skill lists on every seeded Gu (and one proposed list), study sessions on most past days, misses with causes,
// cards, a doubt, a journal line, and a planned-hours log for Records.
function seedRealistic(o) {
  const M = window.MoonLab, L = M.L, d = M.today(), add = M.add, out = { gu: {} };
  const subjOf = id => /^m-/.test(id) ? 'Maths' : /^p-/.test(id) ? 'Physics' : 'Chemistry';
  const RS = window.KgRevSync, KC = window.KgCult;
  // chapters whose Gu differ, so each vitality level lands on its own Gu
  const byGu = new Map(); for (const c of M.CHAPS) { let gu = ''; try { gu = RS && RS.guKeyOf ? RS.guKeyOf(c.id) : ''; } catch (e) {} if (gu && !byGu.has(gu)) byGu.set(gu, c.id); }
  const chs = [...byGu.values()], gus = [...byGu.keys()];
  const fallback = M.CHAPS.map(c => c.id); const ch = k => chs.length ? chs[k % chs.length] : fallback[k % fallback.length];
  L.lectures = L.lectures || []; L.skills = L.skills || []; L.attempts = L.attempts || []; L.cards = L.cards || [];
  let lk = 0;
  const lec = (c, made, due, stage) => { const id = 'rl' + (lk++); L.lectures.push({ id, subj: subjOf(c), ch: c, topic: 'Topic ' + lk + ' of ' + (M.chName ? M.chName(c) : c), details: 'Synthetic notes: the main idea, one formula and a worked example. ' + (o.mark || ''), gapq: '', made, stage, due, files: [], reviews: stage });
    for (let i = 0; i < 2; i++) L.skills.push({ id: 'sk-' + id + '-' + i, name: 'Skill ' + lk + '.' + (i + 1) + ': apply the formula to a new case', subj: subjOf(c), ch: c, lectures: [id], made, lastTested: stage ? add(made, 3) : null, last: stage ? 'ok' : null, strength: 'new', next: due, ivl: stage ? 3 : 0 });
    return id; };
  // Gu at every vitality level: overdue by 1 (fading), 7 (withering), 21 (brink) and 30 days; plus healthy ones due later
  [1, 7, 21, 30].forEach((over, i) => { const c = ch(i); lec(c, add(d, -over - 12), add(d, -over), 2); out.gu[over] = gus[i] || ''; });
  for (let k = 4; k < 12; k++) lec(ch(k), add(d, -k - 3), add(d, (k % 5) - 1), k % 3); // due today, tomorrow, soon
  // a heavier pile: enough due that a first day back has more than 20 to spread
  for (let k = 0; k < 18; k++) lec(ch(k + 3), add(d, -30 - k), add(d, -2 - (k % 6)), 1);
  // misses with causes (the weekly drill reads them) and cards
  const causes = ['careless slip', 'careless slip', 'knowledge gap', 'misread', 'time pressure', 'careless slip'];
  for (let k = 0; k < 12; k++) L.attempts.push({ id: 'ra' + k, d: add(d, -1 - (k % 20)), ts: Date.now() - (k + 1) * 864e5, ok: false, src: 'practice', ch: ch(k), q: 'Practice question ' + k, cause: causes[k % causes.length], due: add(d, (k % 7) - 3), st: 0 });
  for (let k = 0; k < 10; k++) L.cards.push({ id: 'rc' + k, ch: ch(k * 3), q: 'Card ' + k + ': state the rule', a: 'The rule, in one line', st: 1, due: add(d, (k % 6) - 2), n: 1 + (k % 3), made: add(d, -25) });
  L.doubts = (L.doubts || []).concat([{ id: 'rdb1', ch: ch(2), t: 'Why does the sign flip here? ' + (o.mark || ''), d: add(d, -2), done: false }]);
  // planned hours for Records (planned vs done)
  L.planLog = L.planLog || {}; for (let k = 1; k <= 28; k++) L.planLog[add(d, -k)] = new Date(add(d, -k) + 'T12:00:00').getDay() === 0 ? 0 : 8;
  // an exam time reserved for tomorrow (the exam-eve card and the planner read L.sched.exams[].days)
  if (o.exam) { L.sched = L.sched || {}; L.sched.exams = (L.sched.exams || []).concat([{ id: 'exr1', name: 'Diploma exams', from: add(d, -4), end: add(d, 3), days: [{ d: add(d, 1), at: 600, len: 180, travel: 45 }] }]); }
  M.save();
  // approved skill lists on each seeded Gu (one is left proposed, for the approvals inbox)
  try { const st = KC.readStore(localStorage); st.skills = st.skills || {}; let n = 0;
    for (const gu of gus.slice(0, 12)) { st.skills[gu] = { status: n === 5 ? 'proposed' : 'approved', list: [1, 2, 3].map(i => ({ id: 'gs' + i, name: 'Essential skill ' + i })), at: Date.now() - 864e6 }; n++; }
    localStorage.setItem('kg-cult-v1', JSON.stringify(st)); } catch (e) { out.err = 'cult ' + e.message; }
  // study sessions on past days, except the missed ones right before today (Sundays stay rest days)
  try { const h = JSON.parse(localStorage.getItem('ame-habit-v1') || 'null') || { version: 1, sessions: [], mistakes: [], rests: [], plans: {}, quests: {}, drops: [], milestones: [], claimed: 0, next: null, active: null, break: null, settings: { energy: 'medium', cueTime: '12:00', cueAfter: 'breakfast', cuePlace: 'my desk', theme: 'rose', soundtrack: 'library', ambient: { rain: 0, hush: 0, piano: 0.25 }, coStudy: false, treat: '', exam: '', weeklySessions: 5, weeklyQuestions: 30 }, lastBackup: 0 }; if (h && Array.isArray(h.sessions)) {
      const subs = ['Maths', 'Physics', 'Chemistry'];
      for (let k = 40; k > (o.missed || 0); k--) { const x = add(d, -k); if (new Date(x + 'T12:00:00').getDay() === 0) continue;
        for (let j = 0; j < 3; j++) h.sessions.push({ id: 'rs' + k + '-' + j, date: x, task: subs[j] + ' block', topic: subs[j], subject: subs[j], kind: 'study', noRecall: true, hard: false, comeback: false, minutes: 150, endedAt: new Date(x + 'T' + (11 + j * 3) + ':00:00').getTime(), attempts: 0, correct: 0, win: '', discovery: '', distractions: [], mood: 'calm', recall: [], score: null, max: 300, manual: true, xp: 0 }); }
      localStorage.setItem('ame-habit-v1', JSON.stringify(h)); out.sessions = h.sessions.length; } else out.err = (out.err || '') + ' no habit store'; } catch (e) { out.err = (out.err || '') + ' habit ' + e.message; }
  try { const j = JSON.parse(localStorage.getItem('ame-journal-v1') || '{}'); j.seed = { t: 'journal ' + (o.mark || '') }; localStorage.setItem('ame-journal-v1', JSON.stringify(j)); } catch (e) {}
  out.d = d; out.lectures = L.lectures.length; out.skills = L.skills.length;
  return out;
}
module.exports = { seedRealistic };
