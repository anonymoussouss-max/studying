'use strict';
// Study-day simulation (12 Dec 2026): drives the real desk in headless Chromium through many study days and checks the
// planner and the spaced-repetition schedules after every step. Synthetic data only, in a throwaway browser profile.
//   node tools/simulate-days.cjs [days=30] [seed=1]     (serves the repo itself on a free port)
// Prints how often each feature ran and every rule that broke, with the day and the step.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), DAYS = +process.argv[2] || 30;
let seed = +process.argv[3] || 1; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pickOf = a => a[Math.floor(rnd() * a.length)];
const count = {}, findings = new Map(), hit = k => { count[k] = (count[k] || 0) + 1; };
const bad = (day, step, msg) => { const k = msg.replace(/\d+/g, '#'); const f = findings.get(k) || { n: 0, first: `${day} ${step}: ${msg}` }; f.n++; findings.set(k, f); };

const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': /\.html$/.test(f) ? 'text/html' : /\.js$/.test(f) ? 'text/javascript' : /\.json$/.test(f) ? 'application/json' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const iso = d => d.toISOString().slice(0, 10), addD = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const gapD = (a, b) => Math.round((Date.parse(a + 'T12:00:00Z') - Date.parse(b + 'T12:00:00Z')) / 864e5);

(async () => {
  await new Promise(ok => server.listen(0, ok)); const URL = `http://localhost:${server.address().port}/index.html`;
  const browser = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: 'localhost,127.0.0.1' }, args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] }), ctx = await browser.newContext({ timezoneId: 'Asia/Kolkata', acceptDownloads: true, viewport: { width: 1280, height: 800 } });
  await ctx.route(/^https?:\/\/(?!localhost)/, r => r.abort()); // no network: the AI and sync are out of the picture
  const p = await ctx.newPage(); let errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept().catch(() => {}));
  const START = '2026-12-14'; // a Monday
  await p.clock.install({ time: new Date(START + 'T10:00:00+05:30') });
  await p.goto(URL); await p.waitForTimeout(2500);
  const at = async (day, clock) => { await p.clock.setSystemTime(new Date(`${day}T${String(Math.floor(clock / 60) % 24).padStart(2, '0')}:${String(clock % 60).padStart(2, '0')}:00+05:30`)); };
  const act = (name, ds = {}) => p.evaluate(([n, d]) => { const b = document.createElement('button'); Object.assign(b.dataset, d); const f = window.MoonLab.ACTIONS[n]; if (!f) return 'missing'; return Promise.resolve(f(b)).then(() => 'ok', e => 'threw ' + e.message); }, [name, ds]);
  const lab = () => p.evaluate(() => window.MoonLab.L);
  const step = async (day, name, fn) => { errs = []; let r; try { r = await fn(); } catch (e) { bad(day, name, 'harness: ' + e.message.split('\n')[0]); } if (r === 'missing') bad(day, name, 'action missing'); else if (typeof r === 'string' && r.startsWith('threw')) bad(day, name, r); hit(name); await p.clock.runFor(1500); for (const e of errs) bad(day, name, 'page error: ' + e); return r; };

  // ---- planner checks on today's view as the desk computes it ----
  const planCheck = async (day, name, now) => {
    const r = await p.evaluate(([d, now]) => { const SP = window.StudyPlan, L = window.MoonLab.L, dow = new Date(d + 'T12:00:00').getDay();
      const t = SP.templateDay(L, d, dow, now, SP.schedCtx ? SP.schedCtx(d) : {}); return { rows: t.rows.map(r => ({ s: r.s, e: r.e, kind: r.kind, id: r.id || '', title: r.title || '', subj: r.subj || '', part: r.part || '', brk: !!r.brk, role: r.role || '' })), shift: t.shift, hours: t.hours }; }, [day, now]);
    const nb = findings.size, dump = () => { if (process.env.SIM_DUMP && findings.size > nb) p.evaluate(() => JSON.stringify(window.MoonLab.L)).then(j => fs.writeFileSync(path.join(process.env.SIM_DUMP, `${day}-${now}.json`), JSON.stringify({ day, now, name, lab: JSON.parse(j) }))); };
    const rows = r.rows.filter(x => x.e > x.s).sort((a, b) => a.s - b.s), study = rows.filter(x => x.kind === 'study');
    for (let i = 1; i < rows.length; i++) if (rows[i].s < rows[i - 1].e && rows[i].kind !== 'sleep' && rows[i - 1].kind !== 'sleep') bad(day, name, `rows overlap: ${rows[i - 1].title.slice(0, 30)} ${rows[i - 1].s}-${rows[i - 1].e} and ${rows[i].title.slice(0, 30)} ${rows[i].s}-${rows[i].e}`);
    for (const x of study) { if (x.e - x.s < 5 && x.role !== 'C' && x.s >= now) bad(day, name, `study block under 5 min: ${x.e - x.s} min ${x.title.slice(0, 40)}`); if (x.e > 1410) bad(day, name, `study after 11:30 PM: ${x.title.slice(0, 40)}`); }
    const full = t => { const m = /(\d+):(\d\d):(\d\d) video runtime/.exec(t); return m ? Math.ceil((+m[1] * 3600 + +m[2] * 60 + +m[3]) / 60) : null; }, by = {};
    for (const x of study) if (/^Watch .* video runtime/.test(x.title) && x.s >= now) (by[x.title] = by[x.title] || []).push(x);
    for (const k in by) { const ps = by[k], got = ps.reduce((n, x) => n + x.e - x.s, 0), started = study.some(x => x.title === k && x.s < now);
      if (!started && Math.abs(got - full(k)) > 1) bad(day, name, `lecture cut short: ${got} of ${full(k)} min`);
      for (let i = 1; i < ps.length; i++) { const between = rows.filter(y => y.s >= ps[i - 1].e && y.e <= ps[i].s); if (ps[i].s > ps[i - 1].e && between.some(y => y.kind === 'rest' || y.kind === 'study')) bad(day, name, 'lecture split by free time or other study'); if (ps[i].e - ps[i].s < 15 || ps[i - 1].e - ps[i - 1].s < 15) bad(day, name, 'lecture piece under 15 min'); } }
    if (r.shift && r.shift.left && r.shift.left.some(w => w.role === 'F' && w.min >= 15)) { // a lecture's follow-up rightly waits for its lecture
      const free = rows.filter(x => x.kind === 'rest' && x.s >= r.shift.at && x.e <= Math.min(1320, r.shift.limit) && /nothing owed/.test(x.title));
      const big = free.filter(x => x.e - x.s >= 15), wait = r.shift.left.filter(w => w.role === 'F').map(w => w.min);
      if (big.length && wait.some(m => m <= Math.max(...big.map(x => x.e - x.s)))) bad(day, name, `re-plan left ${Math.max(...big.map(x => x.e - x.s))} min free while ${Math.min(...wait)} min of independent work that fits went to another day`);
    }
    dump(); return r;
  };

  // ---- spaced repetition: what every schedule must satisfy ----
  const srCheck = async (day, name) => {
    const r = await p.evaluate(() => { const M = window.MoonLab, L = M.L, all = window.__kgDueAll ? window.__kgDueAll() : null;
      return { n: M.srDueN(), all: all && { total: all.total, cards: all.cards.length, misses: all.misses.length, lec: all.lectures.length, skills: all.skills.length },
        lectures: L.lectures.map(e => ({ id: e.id, stage: e.stage, due: e.due, made: e.made })), cards: (L.cards || []).map(c => ({ id: c.id, st: c.st, due: c.due })),
        misses: (L.attempts || []).filter(x => !x.ok).map(x => ({ id: x.id, st: x.st, due: x.due })), skills: (L.skills || []).map(s => ({ id: s.id, next: s.next, ivl: s.ivl, lastTested: s.lastTested })), pause: !!L.srPause }; });
    if (r.all && r.n !== r.all.cards + r.all.misses) bad(day, name, `review session counts ${r.n} questions and cards due, the Spaced reviews list shows ${r.all.cards + r.all.misses}`);
    const ids = new Set(); for (const e of r.lectures) { if (ids.has(e.id)) bad(day, name, 'two lecture log entries share an id'); ids.add(e.id);
      if (e.due && !(e.stage >= 0 && e.stage < 4)) bad(day, name, `lecture check stage ${e.stage} with a due date`); if (e.due && e.due < e.made) bad(day, name, 'lecture check due before the lecture was logged'); }
    for (const c of r.cards) if (c.due && gapD(c.due, day) > 61 && !r.pause) bad(day, name, `deck card due in ${gapD(c.due, day)} days (longest step is 60)`);
    for (const x of r.misses) if (x.due && gapD(x.due, day) > 30 && gapD(x.due, day) < 3000 && !r.pause) bad(day, name, `missed question due in ${gapD(x.due, day)} days (longest step is 30)`);
    const sk = new Set(); for (const s of r.skills) { if (sk.has(s.id)) bad(day, name, 'two skills share an id'); sk.add(s.id); if (s.next && s.lastTested && s.next < s.lastTested) bad(day, name, 'skill due before it was last tested'); }
    return r;
  };

  let lecN = 0, breakSnap = null;
  for (let k = 0; k < DAYS; k++) {
    const day = addD(START, k), dow = new Date(day + 'T12:00:00Z').getUTCDay();
    const wake = pickOf([600, 630, 660, 690, 720, 750, 780, 840]);
    await at(day, wake); await p.reload(); await p.waitForTimeout(1200); await p.clock.runFor(2000);
    await step(day, 'reload', async () => 'ok'); const sod = await srCheck(day, 'start of day');
    if (breakSnap && breakSnap.day === addD(day, -1)) { const { snap } = breakSnap; breakSnap = null; hit('back from break');
      const moved = (a, b, key, what) => { for (const e of a) { const x = b.find(y => y.id === e.id); if (e[key] && x && x[key] && e[key] > snap.day && gapD(x[key], e[key]) !== 1) bad(day, 'back from break', `${what} due ${e[key]} moved to ${x[key]} over a 1-day break`); } };
      moved(snap.lectures, sod.lectures, 'due', 'lecture check'); moved(snap.skills, sod.skills, 'next', 'skill'); moved(snap.cards, sod.cards, 'due', 'deck card'); moved(snap.misses, sod.misses, 'due', 'missed question'); }
    // next Sunday's plan, as the week view shows it
    { const sun = addD(day, (7 - dow) % 7 || 7); await step(day, 'sunday plan', () => p.evaluate(([d]) => { const SP = window.StudyPlan, t = SP.templateDay(window.MoonLab.L, d, 0, -1, SP.schedCtx ? SP.schedCtx(d) : {}); return t.rows.some(r => r.kind === 'study' && r.task && r.task.type === 'lecture' && !r.task.cont) ? 'threw a new lecture on a Sunday' : 'ok'; }, [sun])); }
    if (dow === 0) { await step(day, 'sunday', () => planCheck(day, 'sunday', wake)); }
    // ---- the day's plan ----
    await step(day, 'wake time', () => act('kgdwake', { v: String(wake) })); await planCheck(day, 'wake time', wake);
    await step(day, 'focus', () => act('kgdfocus', { v: pickOf(['maths', 'physics', 'chem', 'auto']) })); await planCheck(day, 'focus', wake);
    const hrs = pickOf([6, 8, 10]); await at(day, wake + 20);
    await step(day, 'day size', () => act('kgdhrs', { v: String(hrs) })); await planCheck(day, 'day size ' + hrs + ' h', wake + 20);
    await step(day, 'tomorrow size', () => act('tmrwhrs', { v: String(pickOf([6, 8, 10])) }));
    // ---- study through the day: lectures, revisions, homework, food break, re-plans ----
    for (const [clock, what] of [[wake + 150, 'mid'], [wake + 330, 'late']]) {
      await at(day, clock);
      const pend = await p.evaluate(() => { const y = window.StudyPlan && window.MoonLab.L.syl || {}; return { revs: (y.revs || []).filter(r => !r.done).map(r => r.id), hw: (y.hw || []).filter(h => h.status !== 'done').map(h => h.id) }; });
      const subj = pickOf(['maths', 'physics', 'chem']);
      await step(day, 'lecture done', () => act('kgdlecdone', { v: subj }));
      if (pend.revs.length) await step(day, 'revision done', () => act('kgdrev', { v: pickOf(pend.revs) }));
      if (pend.hw.length) await step(day, 'homework done', () => act('kghwdone', { v: pickOf(pend.hw) }));
      if (what === 'mid') await step(day, 'food break', () => act('kgdfood'));
      await step(day, 're-plan from now', () => act('kgdshift', { v: 'now' })); await planCheck(day, 're-plan at ' + clock, clock);
      if (rnd() < .5) { await step(day, 'undo re-plan', () => act('kgdreplanundo', { v: '30' })); await planCheck(day, 'undo re-plan', clock); }
      if (rnd() < .4) { await step(day, 'undo last change', () => act('kgdundo')); await planCheck(day, 'undo', clock); }
      // log the lecture the way the form does: Iroha's log card with skills
      await step(day, 'lecture log', () => p.evaluate(async ([s, n]) => { const M = window.MoonLab; M.L.lecPending = { subj: s, date: M.today(), noFilesOk: true };
        const f = document.createElement('form'); await M.FORMS.kglec({ subj: s, ch: '', topic: 'Sim topic ' + n, mins: '95', details: 'Main ideas, the formulas and two worked examples, plus the step that confused me about signs and limits.', skills: `skill ${n}a, skill ${n}b` }, f); return 'ok'; }, [{ maths: 'Maths', physics: 'Physics', chem: 'Chemistry' }[subj], ++lecN]));
      await srCheck(day, 'lecture log');
    }
    // ---- spaced repetition, pushed hardest: everything due today, several times a day ----
    await at(day, wake + 420);
    // a new missed question or two, and a couple of deck cards, so every queue keeps filling
    await step(day, 'miss logged', () => p.evaluate(([d, k]) => { const M = window.MoonLab; (M.L.attempts = M.L.attempts || []).push({ id: 'simm' + k + 'a', q: 'Sim miss ' + k, ok: false, due: M.add(d, 1), st: 0, ch: '', t: Date.now() }, { id: 'simm' + k + 'b', q: 'Sim miss ' + k + 'b', ok: false, due: M.add(d, 1), st: 0, ch: '', t: Date.now() }); M.save(); return 'ok'; }, [day, k]));
    await step(day, 'card added', () => p.evaluate(([d, k]) => { const M = window.MoonLab; (M.L.cards = M.L.cards || []).push({ id: 'simc' + k, ch: '', q: 'Sim card ' + k, a: 'answer', st: 0, due: M.add(d, 1), n: 0 }); M.save(); return 'ok'; }, [day, k]));
    for (let round = 0; round < 3; round++) {
      const r = await srCheck(day, 'review round ' + round);
      for (const e of r.lectures.filter(e => e.due && e.due <= day)) await step(day, 'lecture check', () => act(rnd() < .75 ? 'kglecok' : 'kglecshaky', { v: e.id }));
      for (const s of r.skills.filter(s => s.next && s.next <= day && s.lastTested !== day).slice(0, 6)) {
        const res = pickOf(['ok', 'ok', 'ok', 'hint', 'miss']); await step(day, 'skill result', () => act('skrec', { v: s.id, k: res }));
        if (rnd() < .2) await step(day, 'skill undo', () => act('skundo', { v: s.id }));
      }
      const fresh = (await srCheck(day, 'skills')).skills.filter(s => !s.lastTested);
      for (const s of fresh.slice(0, 3)) await step(day, 'new skill tested', () => p.evaluate(([id, res]) => window.MoonLab.recordSkill(id, res) ? 'ok' : 'ok', [s.id, pickOf(['ok', 'hint', 'miss'])]));
      if (r.skills.length && rnd() < .5) { const s = pickOf(r.skills); await step(day, 'skill skip', () => act('skskip', { v: s.id })); if (rnd() < .5) await step(day, 'skill unskip', () => act('skunskip', { v: s.id })); }
      for (const x of r.misses.filter(x => x.due && x.due <= day).slice(0, 4)) await step(day, 'recall mark', () => act('rcmark', { v: x.id, k: rnd() < .7 ? '1' : '0' }));
      const moved = r.misses.filter(x => x.due && x.due <= day)[4]; if (moved) await step(day, 'miss not today', () => act('missno', { v: moved.id }));
      // the review session: one due question or card after another until none are left
      const before = await srCheck(day, 'review session');
      if (before.all && before.all.cards + before.all.misses > 0) {
        await step(day, 'review session start', () => act('kgsrgo'));
        for (let q = 0; q < 40; q++) { const has = await p.evaluate(() => !!(window.MoonLab.L.ask && window.MoonLab.L.ask.q && window.MoonLab.L.srSession)); if (!has) break;
          await step(day, 'review answer', () => p.evaluate(g => { window.MoonLab.grade(g); return 'ok'; }, pickOf(['got', 'got', 'shaky', 'missed']))); }
        const after = await srCheck(day, 'after review session');
        if (after.all && after.all.cards + after.all.misses > 0 && !(await p.evaluate(() => !!window.MoonLab.L.srSession))) bad(day, 'review session', `the session ended with ${after.all.cards} cards and ${after.all.misses} missed questions still due`);
      }
    }
    // ---- a one-day break every third day: today's reviews and everything after wait one day ----
    if (k % 3 === 1) {
      breakSnap = { day, snap: await srCheck(day, 'before break') };
      await step(day, 'break', () => p.evaluate(([d]) => { const M = window.MoonLab; M.FORMS.breakdate({ d: M.add(d, 1) }); return 'ok'; }, [day]));
      await p.clock.runFor(2000); await p.reload(); await p.waitForTimeout(800); await p.clock.runFor(2000); await srCheck(day, 'break day');
    }
    // ---- backup round trip every few days: everything comes back as it was ----
    if (k % 3 !== 1) {
      const before = JSON.stringify(await lab());
      const [dl] = await Promise.all([p.waitForEvent('download'), step(day, 'full backup', () => p.evaluate(() => window.MoonLab.fullBackup().then(() => 'ok')))]);
      const text = fs.readFileSync(await dl.path(), 'utf8');
      await step(day, 'full restore', () => p.evaluate(async t => { const f = new File([t], 'b.json', { type: 'application/json' }); window.MoonLab.fullRestore(f); return 'ok'; }, text));
      await p.waitForTimeout(1500); await p.waitForLoadState(); await p.clock.runFor(2000);
      const after = JSON.stringify(await lab()), A = JSON.parse(before), B = JSON.parse(after);
      for (const key of ['lectures', 'skills', 'attempts', 'cards', 'syl', 'sched']) if (JSON.stringify(A[key]) !== JSON.stringify(B[key])) bad(day, 'backup', `${key} changed across a backup and restore`);
      await srCheck(day, 'after restore');
    }
  }
  const fin = await srCheck(addD(START, DAYS), 'end');
  console.log(`\n${DAYS} days simulated. Lectures logged ${fin.lectures.length}, skills ${fin.skills.length}, deck cards ${fin.cards.length}, missed questions ${fin.misses.length}.`);
  console.log('\nFeature runs:'); for (const [k, v] of Object.entries(count).sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(6), k);
  console.log(`\nRules broken: ${findings.size}`); for (const [, f] of findings) console.log(` ${String(f.n).padStart(4)}× ${f.first}`);
  await browser.close(); server.close(); process.exitCode = findings.size ? 1 : 0;
})().catch(e => { console.error(e); process.exit(2); });
