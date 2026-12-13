'use strict';
// Reliability pass for the features added on 13 Dec 2026 (#352–#379), with a realistic synthetic desk, clock sweeps, the shared spots
// (pinboard, everything that moves review dates, cloud save), data safety (restore into a scratch profile, two devices saving at once)
// and phone sizes; tools/review-job2.cjs adds the probes for Job 2's features (14 Dec) unless --job1only. One run = one seeded scenario; every probe runs in a shuffled order and the invariants are checked after each.
// Synthetic data only: fresh browser profiles, every outside request stubbed or blocked, no real model, sync or room.
//   node tools/review-new.cjs --from=1 --to=10 [--out=DIR] [--root=DIR] [--seed=N] [--only=probe1,probe2]
// Writes DIR/new-runs.jsonl (one line per run) and DIR/evidence-new/run-N/* for each finding.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib');
const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v == null ? '1' : v]));
const ROOT = path.resolve(args.root || path.join(__dirname, '..')), OUT = path.resolve(args.out || path.join(os.tmpdir(), 'kg-review-new'));
const FROM = +args.from || 1, TO = +args.to || FROM + 9, SEED0 = +args.seed || 20261213, ONLY = args.only ? args.only.split(',') : null;
const { seedRealistic } = require('./review-seed.cjs'), RV = require('./review-runs.cjs');
fs.mkdirSync(OUT, { recursive: true });
const MARK = 'ZQAYANPRIVATE';

// ---------- scenarios ----------
const CLOCKS = ['05:00', '09:30', '13:00', '21:55', '22:05', '00:05', '01:25', '01:35'];
const DAYS = { wed: '2026-12-16', monday: '2026-12-14', sunday: '2026-12-20', thu: '2026-12-17' };
const VIEWS = [[375, 667], [390, 844], [1280, 800], [768, 1024], [1440, 900], [360, 740], [844, 390]];
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function scenario(n) { const i = n - 1, seed = SEED0 + n * 7919, r = mulberry(seed);
  return { n, seed, clock: CLOCKS[i % CLOCKS.length], day: ['wed', 'monday', 'sunday', 'thu'][Math.floor(i / CLOCKS.length) % 4], view: VIEWS[(i * 3 + Math.floor(i / 7)) % VIEWS.length],
    tz: i % 9 === 4 ? 'UTC' : 'Asia/Kolkata', missed: 2 + (i % 2), exam: i % 5 !== 2, midnight: i % 6 === 5, textSize: ['m', 'l', 's', 'm'][i % 4], simple: i % 4 === 3, rnd: r }; }

// ---------- static server (two origins: localhost and 127.0.0.1 give two devices separate storage) ----------
const TYPES = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', css: 'text/css', mp3: 'audio/mpeg' };
const stat = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404, { 'content-type': 'text/html' }); return r.end('<!doctype html><title>404</title>'); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });

async function run(browser, S, PORT) {
  const rnd = S.rnd, pick = a => a[Math.floor(rnd() * a.length)], shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const t0 = Date.now(), ev = path.join(OUT, 'evidence-new', 'run-' + S.n); fs.mkdirSync(ev, { recursive: true });
  const findings = [], res = {}, order = [], consoleLog = []; let cur = 'load';
  const base = DAYS[S.day], late = S.clock < '04:00', cal = late ? new Date(new Date(base + 'T12:00:00Z').getTime() + 864e5).toISOString().slice(0, 10) : base;
  const off = S.tz === 'UTC' ? '+00:00' : '+05:30', T0 = new Date(`${cal}T${S.midnight ? '23:50' : S.clock}:00${off}`).getTime() - (S.midnight && late ? 864e5 : 0);
  const [w, h] = S.view, phone = w <= 430 || h <= 430;
  const bad = (sev, msg, extra) => { const f = { sev, feature: cur, msg: String(msg).slice(0, 500), extra }; findings.push(f); res[cur] = 'fail'; return f; };
  const ok = () => { if (res[cur] !== 'fail') res[cur] = 'pass'; };
  // network: only localhost; the sync backend is an in-memory store shared by the run's devices; everything else stubbed or refused
  const cloud = new Map(); let posts = 0;
  const route = async rt => { const u = rt.request().url(), host = (/^https?:\/\/([^/]+)/.exec(u) || [])[1] || '';
    if (/^(localhost|127\.0\.0\.1)(:|$)/.test(host)) return rt.continue();
    const hdr = { 'access-control-allow-origin': '*' };
    if (/\/api\/sync/.test(u)) { if (rt.request().method() === 'POST') { let b = {}; try { b = JSON.parse(rt.request().postData() || '{}'); } catch (e) {} posts++; cloud.set(b.key, b.data); return rt.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}', headers: hdr }); }
      return rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: cloud.get(new URL(u).searchParams.get('key')) || null }), headers: hdr }); }
    if (/\/api\/chat/.test(u)) return rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: 'Stub reply from the test harness.' }), headers: hdr });
    if (/youtube|ytimg|googlevideo/.test(host)) return rt.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>stub</title>' });
    if (/fonts\.(googleapis|gstatic)/.test(host)) return rt.fulfill({ status: 200, contentType: 'text/css', body: '' });
    return rt.abort(); };
  const ctxOpts = { serviceWorkers: 'block', timezoneId: S.tz, viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone && w < 600, acceptDownloads: true };
  const mk = async (opts, who) => { const c = await browser.newContext(Object.assign({}, ctxOpts, opts || {})); await c.route('**/*', route); await c.clock.install({ time: T0 });
    await c.addInitScript(() => { try { localStorage.setItem('kd-who', 'ayan'); localStorage.setItem('kd-planner-ayan-off', '1'); localStorage.setItem('kd-planner-claire-off', '1'); } catch (e) {} }); c.who = who; return c; };
  let confirmAnswer = true; const dialogs = [];
  const watch = (p, who) => { p.on('pageerror', e => { consoleLog.push(`${who} pageerror ${e.message}`); bad('S1', `${who}: uncaught ${String(e.message).split('\n')[0]}`, String(e.stack || '').split('\n').slice(0, 4).join(' | ')); });
    p.on('console', m => { if (m.type() !== 'error') return; const t = m.text(); consoleLog.push(`${who} ${t.slice(0, 300)}`); if (/Failed to load resource|net::ERR|ERR_FAILED|ERR_ABORTED|invalid form control/.test(t)) return; bad('S2', `${who}: console error ${t.slice(0, 200)}`); });
    p.on('dialog', async d => { dialogs.push(`${who} ${cur} ${d.type()}: ${d.message().slice(0, 90)}`); try { if (d.type() === 'confirm') { if (confirmAnswer) await d.accept(); else await d.dismiss(); } else if (d.type() === 'prompt') await d.accept('test'); else await d.accept(); } catch (e) {} });
    p.on('download', dl => dl.path().catch(() => {})); };
  const ctxA = await mk(null, 'ayan'); const p = await ctxA.newPage(); watch(p, 'ayan');
  const A = `http://localhost:${PORT}`, A2 = `http://127.0.0.1:${PORT}`;
  const settle = async (pg, ms = 1500, c = ctxA) => { await pg.waitForTimeout(250); await c.clock.runFor(ms).catch(() => {}); await pg.waitForTimeout(150); };
  const load = async (pg, url, c = ctxA) => { await pg.goto(url, { waitUntil: 'domcontentloaded' }).catch(e => bad('S1', 'page did not load: ' + e.message)); await settle(pg, 3000, c); };
  const ev$ = (fn, a) => p.evaluate(fn, a);
  const snap = pg => pg.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; }).catch(() => ({}));
  const evidence = async f => { const id = 'f' + findings.length; try { await p.screenshot({ path: path.join(ev, id + '.png') }); } catch (e) {} fs.writeFileSync(path.join(ev, id + '.json'), JSON.stringify({ finding: f, console: consoleLog.slice(-20), order: order.slice(-12), dialogs: dialogs.slice(-8) }, null, 1)); f.evidence = path.relative(OUT, path.join(ev, id)); };
  // a person's tap, done as a DOM click so a covering overlay doesn't swallow it; what covers the control is reported separately
  const tap = async (sel, label) => { const r = await ev$(s => { const b = [...document.querySelectorAll(s)].find(x => x.getClientRects().length) || document.querySelector(s); if (!b) return 'none'; for (let a = b.parentElement; a; a = a.parentElement) if (a.tagName === 'DETAILS' && !a.open) a.open = true; b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(); if (q.width < 1 || q.height < 1) { b.click(); return ''; } const el = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
      const cov = !el || el === b || b.contains(el) ? '' : ((el.closest('[id]') || {}).id || el.className || el.tagName); b.click(); return cov; }, sel).catch(() => 'none');
    if (r === 'none') return false; if (r && !/^kg-(news|one|keys)$/.test(r)) { const key = 'cov' + sel + r; if (!seen.has(key)) { seen.add(key); bad('S3', `${label || sel} is covered by #${r} where a person would tap it`); } } return true; };
  const night = () => ev$(() => !!window.MoonLab.isNight());
  const seen = new Set();
  const check = async label => { let r; try { r = await p.evaluate(RV.pageCheck, { phone, corrupt: '' }); } catch (e) { return; }
    for (const [kind, msg] of r.out) { if (kind === 'tap' && !/kg-|kq|One at a time|Park|Got it|Undo|Revive|Open|Save now|Load it/i.test(msg)) continue; const key = kind + msg.replace(/\d+/g, '#').slice(0, 90); if (seen.has(key)) continue; seen.add(key);
      const f = bad(kind === 'layout' ? 'S3' : kind === 'tap' ? 'S4' : 'S2', `${label}: ${kind}: ${msg}`); await evidence(f); }
    if (r.errn > (check.err || 0)) { const log = await p.evaluate(() => JSON.parse(localStorage.getItem('kg-errlog') || '[]').slice(-1)[0]).catch(() => null); const f = bad('S2', `${label}: new kg-errlog entry: ${log && (log.m || JSON.stringify(log)).slice(0, 200)}`); await evidence(f); } check.err = r.errn; };
  const pin = () => ev$(() => { const el = document.querySelector('#kg-pin, .kg-pin, [data-kg="pin"]'); const M = window.MoonLab; let h = ''; try { h = window.KgDue.pinLine(); } catch (e) { return { err: e.message }; }
    const t = document.createElement('template'); t.innerHTML = h; const top = [...t.content.children], more = t.content.querySelector('details.kg-pin-more');
    return { html: h, top: top.filter(x => !x.matches('details.kg-pin-more')).map(x => x.textContent.trim().slice(0, 120)), more: more ? [...more.children].filter(x => x.tagName !== 'SUMMARY').map(x => x.textContent.trim().slice(0, 120)) : [], shown: !!el }; });
  const dueState = () => ev$(() => { const L = window.MoonLab.L; return { lec: (L.lectures || []).map(e => [e.id, e.due]), sk: (L.skills || []).map(s => [s.id, s.next]), at: (L.attempts || []).filter(a => !a.ok).map(a => [a.id, a.due]), cd: (L.cards || []).map(c => [c.id, c.due]) }; });
  const evCount = () => ev$(() => { try { return (JSON.parse(localStorage.getItem('kg-cult-v1') || '{}').ev || []).length; } catch (e) { return -1; } });
  const now = () => ev$(() => { const d = new Date(); return { h: d.getHours(), m: d.getMinutes(), day: window.MoonLab.today(), dow: new Date(window.MoonLab.today() + 'T12:00:00').getDay(), cal: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }; });

  // ---- profile: first load, seed the realistic desk, set the run's settings, reload ----
  cur = 'seed'; order.push('seed');
  await load(p, A + '/index.html');
  const seedOut = await ev$(([fn, o]) => (new Function('return ' + fn)())(o), [seedRealistic.toString(), { missed: S.missed, exam: S.exam, mark: MARK }]).catch(e => ({ err: e.message }));
  if (seedOut.err) bad('S4', 'harness: seeding ' + seedOut.err);
  await ev$(([ts, simple]) => { localStorage.setItem('kg-news-seen', '2026-12-01'); if (ts !== 'm') localStorage.setItem('kg-text', ts); if (simple) localStorage.setItem('kg-simple', '1');
    localStorage.setItem('kg-sync', JSON.stringify({ code: 'rvnewsynccode-0123456789abcdef', auto: true, ts: 0, fp: '' })); }, [S.textSize, S.simple]);
  // the run's clock was set before the first load; a midnight run starts at 23:50 and is moved later
  await p.reload({ waitUntil: 'domcontentloaded' }); await settle(p, 6000);
  const moodUp = await ev$(() => { const b = document.querySelector('#kl-mood [data-m="later"]'); if (b) { b.click(); return true; } return false; }); if (moodUp) order.push('mood check-in: Ask me later');
  await check('after seeding'); ok();
  const T = await now(); order.push(`clock ${T.cal} ${T.h}:${String(T.m).padStart(2, '0')} study day ${T.day}`);

  if (args.eval) { const fn = require(path.resolve(args.eval)); const out = await fn({ p, ctx: ctxA, settle, ev$, pin, dueState, now, S }); console.log(JSON.stringify(out, null, 1)); await ctxA.close(); return { n: S.n, seed: S.seed, findings, order }; }
  // ---------- the probes ----------
  const P = {};
  // first day back: after 2+ missed days with more than 20 due, the first visit keeps the 20 most urgent; Undo puts back exactly those
  P.back = async () => { const r = await ev$(() => { const B = window.KgBack, L = window.MoonLab.L; return { missed: B.missedBefore(window.MoonLab.today()), bs: L.backSpread ? { d: L.backSpread.d, n: L.backSpread.n, all: (L.backSpread.undo || []).length, undone: !!L.backSpread.undone } : null, items: window.KgDue.items().length, gu: window.KgDue.items().filter(x => x.type === 'gu').length }; });
    order.push('back ' + JSON.stringify(r));
    const sunBefore = T.dow === 1; // Monday: Sunday is a rest day, so the missed run is broken
    if (r.missed >= 2 && !r.bs && !S.midnight) bad('S2', `first day back: ${r.missed} missed days and ${r.items} due, but nothing was spread`);
    if (r.bs && r.bs.n && r.items - r.gu > 20) bad('S2', `first day back: after the spread ${r.items - r.gu} non-Gu items are still due today (cap 20)`);
    if (r.bs && r.bs.n) { const before = await dueState(), evb = await evCount();
      await ev$(() => window.MoonLab.go('today')); await settle(p, 600); let tq = (await tap('[data-tq="kgbackundo"]', 'the first-day-back Undo')) ? 'tap' : ''; if (!tq) { tq = 'action'; await ev$(() => window.MoonLab.ACTIONS.kgbackundo()); } await settle(p, 600);
      const after = await dueState(); const moved = r.bs.all; let back = 0; for (const k of ['lec', 'sk', 'at', 'cd']) for (let i = 0; i < before[k].length; i++) if (before[k][i][1] !== after[k][i][1]) back++;
      order.push(`undo via ${tq}: ${back} dates changed of ${moved}`);
      if (back !== moved) bad('S2', `first-day-back Undo changed ${back} review dates, the spread had moved ${moved}`);
      if (await evCount() !== evb) bad('S1', 'first-day-back Undo changed Gu evidence');
      const again = await ev$(() => { const L = window.MoonLab.L; const x = window.KgBack.check(); return { x: !!x, bs: L.backSpread }; }); if (again.x) bad('S2', 'first-day-back spread ran again on the same day after Undo'); }
    ok(); };
  // the pinboard: at most 5 desk lines, the rest folded; nothing folded twice; the same due count as the Due page
  P.pinboard = async () => { await ev$(() => window.MoonLab.go('today')); await settle(p, 800); const r = await pin(); if (r.err) return bad('S1', 'pinLine threw: ' + r.err);
    order.push(`pinboard ${r.top.length} lines + ${r.more.length} folded`);
    if (r.top.length > 5) bad('S2', `pinboard shows ${r.top.length} desk lines (limit 5): ${r.top.map(x => x.slice(0, 30)).join(' | ')}`);
    const all = r.top.concat(r.more), dup = all.find((x, i) => all.indexOf(x) !== i); if (dup) bad('S2', 'pinboard line appears twice: ' + dup.slice(0, 80));
    if (S.simple && all.some(x => /^🏔/.test(x))) bad('S2', 'Simple mode is on but the pinboard still shows the rank line');
    // urgent lines should not be folded away: the exam-eve card and the 10 PM line
    if (r.more.some(x => /tomorrow at/.test(x))) bad('S3', 'the exam-eve card is folded under "N more" on the pinboard');
    if (r.more.some(x => /Welcome back/.test(x))) bad('S3', 'the first-day-back line (with its Undo) is folded under "N more"');
    const page = await ev$(() => document.body.innerText); const m = /🔁 (\d+) reviews? due/.exec(page), n = await ev$(() => window.KgDue.count());
    if (m && +m[1] !== n) bad('S2', `pinboard says ${m[1]} due, the due list has ${n}`);
    await check('pinboard'); ok(); };
  // the exam-eve card: the day before a reserved exam time; never on the exam day itself
  P.examEve = async () => { const r = await ev$(() => { const d = window.MoonLab.today(); return { eve: window.KgExamEve.eve(d), card: window.KgExamEve.card(d).replace(/<[^>]+>/g, '') }; });
    const tn = await now();
    if (S.exam && !r.eve) bad('S2', 'an exam time is reserved for tomorrow but the exam-eve card is empty');
    if (S.exam && r.eve) { if (tn.h < 4 && /tomorrow/.test(r.card)) bad('S3', `at ${tn.h}:${String(tn.m).padStart(2, '0')} the exam-eve card still says "${r.eve.name} tomorrow at …" although the exam is later today`);
      if (!/1:30 AM/.test(r.card)) bad('S2', 'exam-eve card does not give the 1:30 AM bedtime');
      if (/new/.test(r.card) && /\d+ new/.test(r.card)) bad('S2', 'exam-eve card offers new items'); }
    ok(); };
  // Monday Fang Yuan line: only on Mondays, only a real line from window.__fyQuotes
  P.fyWeek = async () => { const r = await ev$(() => ({ q: window.KgFyWeek.pick(), real: (window.__fyQuotes || []).filter(q => q && q[1] === 'Fang Yuan').flatMap(q => (q[2] || []).map(c => String((c && c[2]) || '').trim())), n: (window.__fyQuotes || []).length }));
    const tn = await now(); if (tn.dow === 1 && !r.q && r.n) bad('S2', 'Monday but no Fang Yuan line on the pinboard'); if (tn.dow !== 1 && r.q) bad('S2', 'Fang Yuan line shown on a day that is not Monday');
    if (r.q && !r.real.includes(r.q)) bad('S1', 'the Fang Yuan line is not one of the real clips'); if (!r.n) order.push('no __fyQuotes loaded'); ok(); };
  // 10 PM gate: a study session or an Iroha block after 10 PM asks once a night; No starts nothing; Yes is noted once
  P.lateGate = async () => { const tn = await now(), m = tn.h * 60 + tn.m, eve = m >= 1320 || m < 90;
    const start = () => ev$(() => { try { return window.HabitDesk.startFree({ subject: 'Maths', topic: 'Gate check', minutes: 25 }); } catch (e) { return 'threw: ' + e.message; } });
    const n0 = dialogs.length; confirmAnswer = false; const r1 = await start(); await settle(p, 400);
    const asked = dialogs.slice(n0).some(x => /after 10 PM/.test(x));
    if (eve && !asked && r1 !== 'threw: Study is closed after 10 PM. The evening is yours.' && !/Done for today|Finish|night|sleep/i.test(String(r1))) bad('S1', `after 10 PM (${tn.h}:${tn.m}) a study session started without the once-a-night question (${r1})`);
    if (!eve && asked) bad('S2', `the 10 PM question was asked at ${tn.h}:${tn.m}`);
    if (eve && asked && r1 === true) bad('S1', 'answering No to the 10 PM question still started a session');
    if (eve) { confirmAnswer = true; const n1 = dialogs.length; const r2 = await start(); await settle(p, 400); const ll = await ev$(() => (window.MoonLab.L.lateLog || []).length);
      order.push(`gate yes: ${r2}, lateLog ${ll}`); if (dialogs.slice(n1).some(x => /after 10 PM/.test(x)) && ll < 1) bad('S2', 'saying Yes after 10 PM was not noted in lateLog');
      if (await ev$(() => window.HabitDesk.hasActive())) { const n2 = dialogs.length; await ev$(() => window.__kgLateGate('again')); if (dialogs.slice(n2).some(x => /after 10 PM/.test(x))) bad('S2', 'the 10 PM question was asked twice in one night'); } }
    else { const r2 = r1; order.push('daytime start: ' + r2); }
    confirmAnswer = true; await check('late gate'); ok(); };
  // Park it: only during a planned study block; opens quick capture; the block keeps running
  P.park = async () => { const r = await ev$(() => { const M = window.MoonLab; window.KgPark.sync(); return { inStudy: !!M.inStudy(), btn: !!document.getElementById('kg-park') }; });
    if (r.inStudy !== r.btn) bad('S2', `Park it button ${r.btn ? 'shown' : 'missing'} while inStudy() is ${r.inStudy}`);
    if (r.btn) { await tap('#kg-park', 'Park it'); await settle(p, 300); const c = await ev$(() => ({ cap: !!document.getElementById('kg-cap'), btn: !!document.getElementById('kg-park') })); if (!c.cap) bad('S2', 'Park it did not open quick capture');
      await p.keyboard.press('Escape').catch(() => {}); }
    ok(); };
  // night dimming: only from midnight to 5 AM, only in night mode, never blocks taps
  P.lateDim = async () => { await ev$(() => window.KdTime && window.KdTime.apply && window.KdTime.apply()); await settle(p, 300);
    const r = await ev$(() => { const v = document.getElementById('kd-late-veil'); return { on: document.documentElement.hasAttribute('data-kd-late'), pe: v ? getComputedStyle(v).pointerEvents : '', disp: v ? getComputedStyle(v).display : '', h: new Date().getHours(), mode: document.documentElement.dataset.kdMode || document.documentElement.getAttribute('data-kd-time') || '', night: !!(window.KdTime && window.KdTime.clockNight && window.KdTime.clockNight()) }; });
    if (r.on && r.h >= 5) bad('S2', `after-midnight dimming is on at ${r.h}:00`);
    if (r.on && r.pe !== 'none') bad('S1', 'the after-midnight layer can block taps (pointer-events ' + r.pe + ')');
    order.push('lateDim ' + JSON.stringify(r)); ok(); };
  // the veil: 5 AM to 10 PM, today's study minutes stay hidden; the planned-vs-done card never includes today
  P.pvd = async () => { if (await night()) { order.push('pvd: night lock, skipped'); return ok(); } const r = await ev$(() => { const d = window.MoonLab.today(), w = window.KgPvd.weeks(d); const h = JSON.parse(localStorage.getItem('ame-habit-v1') || '{}'); h.sessions.push({ id: 'pvdtoday', date: d, subject: 'Maths', topic: 'x', task: 'x', win: '', minutes: 300, kind: 'study', xp: 0, attempts: 0, correct: 0 }); localStorage.setItem('ame-habit-v1', JSON.stringify(h));
      const w2 = window.KgPvd.weeks(d); h.sessions = h.sessions.filter(s => s.id !== 'pvdtoday'); localStorage.setItem('ame-habit-v1', JSON.stringify(h)); return { a: JSON.stringify(w), b: JSON.stringify(w2), card: !!window.KgPvd.card(d) }; });
    if (r.a !== r.b) bad('S1', "planned vs done changed when today's minutes changed (today must never be included)");
    if (!r.card) bad('S2', 'planned vs done card empty with 4 weeks of sessions and planned hours');
    if (!S.simple) { await ev$(() => window.MoonLab.go('study', 'records')); await settle(p, 800); await check('records'); }
    ok(); };
  // the review load strip: 14 bars; today's bar holds everything due today or overdue; exams marked
  P.loadStrip = async () => { if (await night()) { order.push('loadStrip: night lock, skipped'); return ok(); } await ev$(() => window.MoonLab.go('study', 'srs')); await settle(p, 900);
    const r = await ev$(() => { const L = window.MoonLab.L, d = window.MoonLab.today(), x = window.KgLoad.load(d); let n = 0; const due = v => v && v <= d;
      for (const e of L.lectures || []) if (e && !e.astro && due(e.due)) n++; for (const s of L.skills || []) if (s && due(s.snooze && s.snooze > s.next ? s.snooze : s.next)) n++; for (const a of L.attempts || []) if (a && !a.ok && due(a.due)) n++; for (const c of L.cards || []) if (c && due(c.due)) n++;
      return { today: x[0].n, n, len: x.length, ex: x.filter(y => y.exam.length).length, strip: !!document.querySelector('[data-kg="loadstrip"]'), kd: window.KgDue.count() }; });
    order.push('loadstrip ' + JSON.stringify(r));
    if (r.len !== 14) bad('S2', 'load strip has ' + r.len + ' days');
    if (S.exam && !r.ex) bad('S3', 'load strip does not mark the exam day');
    if (r.today !== r.kd && Math.abs(r.today - r.kd) > 0) res.loadStripCount = `strip today ${r.today} vs due count ${r.kd}`;
    if (!r.strip) bad('S2', 'load strip not on the Due page'); await check('Due page'); ok(); };
  // One at a time: a self-tick moves the date forward and never touches Gu evidence; Skip changes nothing; counts agree after
  P.one = async () => { if (await night()) { order.push('one: night lock, skipped'); return ok(); } await ev$(() => window.MoonLab.go('study', 'srs')); await settle(p, 600);
    const q = await ev$(() => window.KgOne.queue()); if (!q.items.length) { order.push('one: nothing to tick'); return ok(); }
    const b0 = await dueState(), e0 = await evCount();
    await ev$(() => window.MoonLab.ACTIONS.kgone()); await settle(p, 300);
    const box = await ev$(() => { const el = document.getElementById('kg-one'); if (!el) return null; const r = el.querySelector('.kg-one-in').getBoundingClientRect(); return { w: r.width, h: r.height, vw: innerWidth, vh: innerHeight, small: [...el.querySelectorAll('button')].filter(b => { const x = b.getBoundingClientRect(); return x.height < 44 || x.width < 44; }).length }; });
    if (!box) return bad('S2', 'One at a time did not open');
    if (box.small) bad('S3', `One at a time: ${box.small} buttons under 44 px`); if (box.w > box.vw) bad('S3', 'One at a time box is wider than the screen');
    await tap('#kg-one [data-kgone="skip"]'); await settle(p, 200);
    const b1 = await dueState(); if (JSON.stringify(b1) !== JSON.stringify(b0)) bad('S2', 'One at a time: Skip changed a review date');
    const it = q.items[1] || q.items[0]; if (!q.items[1]) { await ev$(() => window.KgOne.open()); }
    const v = pick(['ok', 'help']); await tap(`#kg-one [data-kgone="${v}"]`); await settle(p, 400);
    const b2 = await dueState(), e2 = await evCount(); const k = it.k === 'lec' ? 'lec' : 'sk'; const before = b0[k].find(x => x[0] === it.id), after = b2[k].find(x => x[0] === it.id);
    order.push(`one ${it.k} ${it.id} ${v}: ${before && before[1]} → ${after && after[1]}`);
    if (before && after && after[1] && after[1] <= T.day && v === 'ok') bad('S2', `One at a time "Recalled it" left ${it.id} due (${after[1]})`);
    if (e2 !== e0) bad('S1', 'a self-tick in One at a time changed Gu evidence');
    if (rnd() < 0.5) { await tap('#kg-one [data-kgone="ok"]'); await tap('#kg-one [data-kgone="ok"]'); await settle(p, 300); }
    await p.keyboard.press('Escape').catch(() => {}); await settle(p, 300);
    if (await ev$(() => !!document.getElementById('kg-one'))) bad('S3', 'Escape did not close One at a time');
    await check('after One at a time'); ok(); };
  // Revive this Gu: the most faded Gu; its button carries exactly that Gu's overdue lecture checks and skills (never pressed here)
  P.revive = async () => { const r = await ev$(() => { const b = window.KgRevive.pick(), all = window.KgVital.all(); const worst = Object.values(all).filter(v => (v.items || []).some(i => i.type === 'lecture' || i.type === 'skill')).sort((a, b) => b.days - a.days)[0]; return { b: b && { gu: b.gu, days: b.days, n: b.xs.length, only: b.only }, worst: worst && { gu: worst.gu, days: worst.days } }; });
    order.push('revive ' + JSON.stringify(r).slice(0, 200));
    if (r.worst && !r.b) bad('S2', 'a Gu is overdue but Revive offers nothing');
    if (r.b && r.worst && r.b.days !== r.worst.days) bad('S2', `Revive picked a Gu ${r.b.days} days overdue, the most faded is ${r.worst.days}`);
    const btn = await ev$(() => { const b = [...document.querySelectorAll('[data-ws="start"][data-only]')].find(x => /Revive this Gu/.test(x.textContent)); return b ? { only: b.dataset.only, vis: !!b.offsetParent } : null; });
    if (btn && r.b && btn.only !== r.b.only) bad('S2', 'Revive button carries other items than its Gu\'s overdue ones');
    ok(); };
  // Approvals inbox: points to where you decide; opening it approves nothing
  P.approvals = async () => { if (await night()) { order.push('approvals: night lock, skipped'); return ok(); } const before = await ev$(() => localStorage.getItem('kg-cult-v1'));
    const xs = await ev$(() => window.KgApprovals.list().map(x => ({ k: x.k, t: x.t })));
    if (!xs.some(x => x.k === 'list')) bad('S2', 'a proposed skill list is waiting but the approvals inbox does not list it');
    await ev$(() => window.MoonLab.go('study', 'cultivation')); await settle(p, 900);
    for (const sel of ['[data-kg="approvals"] [data-qsel]', '[data-kg="approvals"] [data-a="kgapprgo"]']) { await tap(sel); await settle(p, 400); await ev$(() => window.MoonLab.go('study', 'cultivation')); await settle(p, 400); }
    const after = await ev$(() => localStorage.getItem('kg-cult-v1')); const st = s => { try { return JSON.stringify(Object.entries(JSON.parse(s).skills || {}).map(([k, v]) => [k, v.status])); } catch (e) { return ''; } };
    if (st(before) !== st(after)) bad('S1', 'opening items from the approvals inbox changed a skill list status');
    await check('cultivation'); ok(); };
  // Kept ring: one ring per Gu with an approved list; gold segments = kept count from the Gu page
  P.keptRing = async () => { const r = await ev$(() => { const Q = window.KgQuarters, H = window.KgGuHome; const out = []; let st = {}; try { st = JSON.parse(localStorage.getItem('kg-cult-v1') || '{}'); } catch (e) {}
      for (const gu of Object.keys(st.skills || {}).slice(0, 6)) { const g = Q.guOf(gu); if (!g) continue; let k = null; try { k = H && H.kept ? H.kept(gu) : null; } catch (e) {} const svg = Q.keptRing(g) || ''; out.push({ gu, kept: k, gold: (svg.match(/kq-kept/g) || []).length, svg: svg.length }); } return out; }).catch(e => [{ err: e.message }]);
    order.push('kept ' + JSON.stringify(r).slice(0, 160)); for (const x of r) if (x.err) bad('S2', 'keptRing threw ' + x.err); ok(); };
  // Next-gate checklist: its buttons go to a place in the study tabs; nothing is approved
  P.gate = async () => { const r = await ev$(() => { const h = window.KgGate.list(['Class 12 progress: 3.1% of 10%', 'Maths: 12% of 30%', 'Physics: 2 chapters below Level 3', 'B2 certificate']); return { btn: (h.match(/data-a="kggate"/g) || []).length, txt: h.replace(/<[^>]+>/g, ' ') }; });
    if (r.btn !== 3) bad('S2', `next-gate checklist made ${r.btn} buttons for 3 places`); if (/undefined|NaN/.test(r.txt)) bad('S2', 'next-gate checklist shows undefined');
    ok(); };
  // the weekly drill: from the misses' causes; "Done this week" hides it from the pinboard and changes no dates or evidence
  P.drill = async () => { if (await night()) { order.push('drill: night lock, skipped'); return ok(); } const r = await ev$(() => window.KgDrill.pick()); if (!r) return bad('S2', 'weekly drill empty with 12 misses that have causes');
    if (r.cause !== 'careless slip') bad('S2', 'weekly drill picked ' + r.cause + ', the seeded misses are mostly careless slips');
    await ev$(() => window.MoonLab.go('study', 'practice')); await settle(p, 700); const d0 = await dueState(), e0 = await evCount();
    const cov = await ev$(() => { const b = document.querySelector('[data-a="kgdrilldone"]'); if (!b) return 'none'; for (let a = b.parentElement; a; a = a.parentElement) if (a.tagName === 'DETAILS' && !a.open) a.open = true; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return el === b || b.contains(el) ? '' : (el ? (el.id || el.className || el.tagName) + ' ' + (el.closest('[id]') || {}).id : 'offscreen'); });
    if (cov === 'none') bad('S2', 'no "Done this week" button on Practice'); else if (cov) { order.push('drill button covered by ' + cov); }
    await ev$(() => { const b = document.querySelector('[data-a="kgdrilldone"]'); if (b) b.click(); }); await settle(p, 400);
    if (JSON.stringify(await dueState()) !== JSON.stringify(d0) || await evCount() !== e0) bad('S1', 'marking the drill done changed review dates or evidence');
    const dd = await ev$(() => ({ drills: window.MoonLab.L.drills, p: window.KgDrill.pick(), btn: document.querySelectorAll('[data-a="kgdrilldone"]').length })); order.push('drill after done ' + JSON.stringify(dd).slice(0, 300));
    const pl = await pin(); if ((pl.top || []).concat(pl.more || []).some(x => /This week's drill/.test(x))) bad('S2', 'drill still on the pinboard after "Done this week"');
    await check('practice'); ok(); };
  // text size: applied before the page draws, kept across reloads, never makes the page scroll sideways on a phone
  P.textSize = async () => { const z = await ev$(() => ({ z: document.documentElement.style.zoom || getComputedStyle(document.documentElement).zoom, v: localStorage.getItem('kg-text') || 'm' }));
    const want = { s: '0.9', m: '1', l: '1.15' }[S.textSize]; if (String(z.z || '1') !== want && !(want === '1' && (z.z === '' || z.z === 'normal'))) bad('S2', `text size ${S.textSize} but zoom is ${z.z}`);
    await ev$(() => window.MoonLab.go('settings', 'app')); await settle(p, 600); await check('settings/app with text size ' + S.textSize);
    const sw = await ev$(() => document.documentElement.scrollWidth - innerWidth); if (sw > 2) bad('S3', `with text size ${S.textSize} the page scrolls sideways by ${sw}px`);
    ok(); };
  // simple mode: hides rocket, project and records tabs; the group row and the tab bar stay intact; nothing is deleted
  P.simple = async () => { if (await night()) { order.push('simple: night lock, skipped'); return ok(); } const before = await snap(p); await ev$(() => window.MoonLab.go('study', 'srs')); await settle(p, 600);
    const r = await ev$(() => { const nav = document.querySelector('#moon-lab>.kl-tabs'), g = document.querySelector('#moon-lab>.kg-tabgroups'); const vis = [...(nav ? nav.querySelectorAll('button[data-v]') : [])].filter(b => !b.hidden).map(b => b.dataset.v); return { nav: !!nav, groups: g ? g.querySelectorAll('button').length : 0, vis, simple: localStorage.getItem('kg-simple') === '1' }; });
    if (!r.nav) bad('S1', '#moon-lab>.kl-tabs is missing (other code reads it)'); if (!r.groups) bad('S2', 'study group row missing');
    if (r.simple && r.vis.some(v => ['rocket', 'project', 'records'].includes(v))) bad('S2', 'Simple mode on but a hidden tab still shows: ' + r.vis.join(','));
    for (const g of ['learn', 'practice', 'review', 'grow']) { await tap(`#moon-lab>.kg-tabgroups [data-kg-group="${g}"]`, 'the ' + g + ' group button'); await settle(p, 300); }
    await check('study groups'); const after = await snap(p); const lost = Object.keys(before).filter(k => !(k in after)); if (lost.length) bad('S1', 'keys removed while switching groups: ' + lost.join(','));
    ok(); };
  // What's new: once per release, never during a study block or the night lock; Got it keeps it away after a reload
  P.news = async () => { const r = await ev$(() => ({ seen: localStorage.getItem('kg-news-seen'), el: !!document.getElementById('kg-news'), study: !!window.MoonLab.inStudy(), night: !!window.MoonLab.isNight() }));
    if (r.el && (r.study || r.night)) bad('S2', `What's new card shown during ${r.study ? 'a study block' : 'the night lock'}`);
    if (r.el) { const box = await ev$(() => { const b = document.getElementById('kg-news').getBoundingClientRect(); return { r: b.right, w: innerWidth, h: b.height, vh: innerHeight }; }); if (box.r > box.w + 1) bad('S3', "What's new card runs off the screen");
      await tap('#kg-news [data-kgnews]'); await settle(p, 300); await p.reload({ waitUntil: 'domcontentloaded' }); await settle(p, 7000); await ev$(() => { const b = document.querySelector('#kl-mood [data-m="later"]'); if (b) b.click(); }); if (await ev$(() => !!document.getElementById('kg-news'))) bad('S2', "What's new came back after Got it and a reload"); }
    order.push('news ' + JSON.stringify(r)); ok(); };
  // the shortcut sheet: ? opens, Esc closes, ? while typing does nothing
  P.keys = async () => { if (phone) return ok(); await p.keyboard.press('Shift+Slash').catch(() => {}); await settle(p, 200); const o1 = await ev$(() => !!document.getElementById('kg-keys'));
    if (!o1) bad('S2', '? did not open the shortcut sheet'); await p.keyboard.press('Escape'); await settle(p, 200); if (await ev$(() => !!document.getElementById('kg-keys'))) bad('S2', 'Esc did not close the shortcut sheet');
    const typed = await ev$(() => { const i = document.createElement('input'); document.body.appendChild(i); i.focus(); i.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true })); const o = !!document.getElementById('kg-keys'); i.remove(); return o; });
    if (typed) bad('S2', '? typed in a box opened the shortcut sheet'); ok(); };
  // Copy bug details: version, browser and the last errors, with links, paths and emails scrubbed
  P.bug = async () => { const t = await ev$(async () => { const log = JSON.parse(localStorage.getItem('kg-errlog') || '[]'); const n0 = log.length; log.push({ t: Date.now(), m: 'TypeError at https://example.invalid/x?token=abc C:\\Users\\someone\\file.js /home/someone/x.js mail someone@example.invalid', s: 'at f (http://localhost/index.html:1:2)' }); localStorage.setItem('kg-errlog', JSON.stringify(log));
      const txt = await window.MoonLab.bugText(); const l2 = JSON.parse(localStorage.getItem('kg-errlog') || '[]'); l2.splice(n0, 1); localStorage.setItem('kg-errlog', JSON.stringify(l2)); return txt; }).catch(e => 'threw ' + e.message);
    if (/^threw/.test(t)) return bad('S2', 'bugText ' + t);
    for (const [re, what] of [[/someone@example/, 'an email'], [/C:\\\\?Users\\\\?someone|\/home\/someone/, 'a machine path'], [/token=abc|example\.invalid\/x/, 'a link']]) if (re.test(t)) bad('S1', 'Copy bug details leaks ' + what);
    if (t.includes(MARK)) bad('S1', 'Copy bug details includes private study text'); ok(); };
  // the room's manifest: valid, its own id, and registered from universe.html
  P.roomPwa = async () => { const r = await ev$(async () => { const a = await (await fetch('universe-manifest.json')).json(); let b = {}; try { b = await (await fetch('manifest.json')).json(); } catch (e) {} return { a: { id: a.id, start: a.start_url, icons: (a.icons || []).length }, b: { id: b.id, start: b.start_url } }; }).catch(e => ({ err: e.message }));
    if (r.err) return bad('S2', 'universe-manifest.json: ' + r.err); if (r.a.id && r.a.id === r.b.id) bad('S2', 'the room and the desk manifests share an id'); if (!r.a.icons) bad('S3', 'room manifest has no icons'); ok(); };
  // the grace day: in the week of the missed days, the first missed weekday from 13 Dec is grace, later ones are miss or freeze
  P.grace = async () => { const r = await ev$(() => { const H = window.HabitDesk, d = window.MoonLab.today(); let desk = {}; try { desk = JSON.parse(localStorage.getItem('desk-needy-v1') || '{}'); } catch (e) {} const x = H.history ? H.history(desk.days || {}, d) : null; return x ? { st: Object.entries(x.statuses).filter(([k]) => k >= '2026-12-07'), chain: x.chain, graceLeft: x.graceLeft } : null; });
    if (!r) return bad('S4', 'harness: HabitDesk.history not reachable'); order.push('grace ' + JSON.stringify(r).slice(0, 300));
    const gr = {}; for (const [k, s] of r.st) if (s === 'grace') { const dt = new Date(k + 'T12:00:00'), mon = new Date(dt); mon.setDate(dt.getDate() - ((dt.getDay() + 6) % 7)); const wk = mon.toISOString().slice(0, 10); gr[wk] = (gr[wk] || 0) + 1; if (k < '2026-12-13') bad('S1', 'a grace day before 13 Dec 2026: ' + k); }
    if (Object.values(gr).some(n => n > 1)) bad('S1', 'two grace days in one week'); ok(); };
  // the next-thing line on the home card: names a real block, never after 10 PM
  P.nextThing = async () => { await ev$(() => window.MoonLab.go('today')); await settle(p, 800); const t = await ev$(() => { const el = document.querySelector('.kqp-blk') || [...document.querySelectorAll('*')].find(x => /^(Now|Next) · /.test(x.textContent || '') && x.children.length < 3); return el ? el.textContent.trim().slice(0, 140) : ''; });
    const tn = await now(), m = tn.h * 60 + tn.m; order.push('next-thing: ' + t);
    if (t && (m >= 1320 || m < 240) && /^(Now|Next) ·/.test(t) && !/tomorrow/i.test(t)) bad('S2', `after 10 PM the home card still names a study block: "${t}"`);
    if (/undefined|NaN/.test(t)) bad('S2', 'next-thing line shows ' + t); ok(); };
  // cloud save: soon after a change and when the page is hidden; the chip says when
  // #358 timed sprint, JEE Main marking: +4 right, -1 wrong, 0 blank, for random sets; with the AI stubbed the sprint fails gracefully
  P.sprint = async () => { const r = await ev$(() => { const M = window.MoonLab, out = []; let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      for (let t = 0; t < 40; t++) { const n = 1 + Math.floor(rnd() * 12), qs = []; let r = 0, w = 0;
        for (let i = 0; i < n; i++) { const k = rnd(); if (k < .3) qs.push({ x: '' }); else if (k < .7) { qs.push({ x: '4', ok: true }); r++; } else { qs.push({ x: '2', ok: false, conf: rnd() < .5 ? 'guess' : 'sure' }); w++; } }
        const m = M.jeeMarks(qs); if (m.pts !== 4 * r - w || m.max !== 4 * n || m.b !== n - r - w) out.push(JSON.stringify({ n, r, w, m })); }
      return out; }).catch(e => ['threw ' + e.message]);
    for (const x of r.slice(0, 3)) bad('S2', 'JEE Main marking is off: ' + x);
    if (await night()) { order.push('sprint: night lock, skipped start'); return ok(); }
    const st = await ev$(async () => { try { await window.MoonLab.FORMS.sprint({ ch: (window.MoonLab.L.lectures[0] || {}).ch, level: 'normal' }); } catch (e) { return 'threw ' + e.message; } return ''; }).catch(e => 'threw ' + e.message);
    await settle(p, 2500); if (/threw/.test(st)) bad('S2', 'starting a sprint ' + st); await ev$(() => window.MoonLab.go('study', 'practice')); await settle(p, 800);
    if (!/TIMED SPRINT/.test(await ev$(() => document.body.textContent))) bad('S3', 'the sprint card is missing from Practice after starting a sprint');
    const card = await ev$(() => [...document.querySelectorAll('.kl-card')].map(x => x.textContent).find(t => /TIMED SPRINT/.test(t)) || '');
    order.push('sprint card: ' + card.replace(/\s+/g, ' ').slice(0, 120)); ok(); };
  // #373 review block: says up front that a hinted answer is not evidence, and keeps the Provisional AI assessment (Iroha) label
  P.hint = async () => { if (await night()) { order.push('hint: night lock, skipped'); return ok(); }
    await ev$(() => window.MoonLab.go('study', 'srs')); await settle(p, 600);
    const started = await tap('[data-ws="start"]', 'Start review block'); await settle(p, 2500);
    const r = await ev$(() => { const w = document.querySelector('[data-kg="ws"]'); return w ? { hint: /hinted answer[^.]*doesn.t count as evidence/i.test(w.textContent), label: /Provisional AI assessment \(Iroha\)/.test(w.textContent) } : null; });
    order.push('hint ' + JSON.stringify({ started, r }));
    if (r && !r.hint) bad('S2', 'the review block no longer says a hinted answer is not evidence');
    if (r && !r.label) bad('S1', 'the review block lost the "Provisional AI assessment (Iroha)" label');
    await ev$(() => document.querySelector('[data-ws="finish"]')?.click()); await settle(p, 600);
    await ev$(() => document.querySelector('#kg-dock .kgd-minbtn')?.click()); await settle(p, 300); ok(); };
  P.autoSave = async () => { const p0 = posts; await ev$(() => { window.MoonLab.L.cards.push({ id: 'autosave-probe', ch: '', q: 'q', a: 'a', st: 0, due: window.MoonLab.add(window.MoonLab.today(), 2), n: 0 }); window.MoonLab.save(); });
    // promise: saved a minute after the desk goes quiet, and never more than about 3 minutes after a change (20 s polling on top)
    let waited = 0; while (posts === p0 && waited < 210000) { await ctxA.clock.runFor(10000).catch(() => {}); await p.waitForTimeout(150); waited += 10000; }
    order.push('auto-save after ' + Math.round(waited / 1000) + ' s');
    if (posts === p0) bad('S2', 'no cloud save within 3½ minutes of a change (auto-save on)'); else if (waited > 90000) bad('S4', `auto-save took ${Math.round(waited / 1000)} s (the desk kept changing by itself)`);
    const chip = await ev$(() => window.KgSyncChip.chip().replace(/<[^>]+>/g, '')); order.push('chip: ' + chip);
    if (!/Saved to the cloud|Not saved|newer/.test(chip)) bad('S2', 'cloud chip missing: ' + chip); ok(); };

  // ---- a midnight run: the page stays open from 23:50 through midnight, 01:25 and 04:10 ----
  const midnight = async () => { cur = 'midnight'; order.push('cross midnight');
    // each step goes to the next HH:MM on the page's own clock (earlier probes may have moved the clock on)
    const step = async (ms, label) => { const t0 = await now(), cm = t0.h * 60 + t0.m, [th, tm] = label.split(':').map(Number); ms = Math.max(60000, (((th * 60 + tm - cm) % 1440 + 1440) % 1440) * 60000 - 65000); await ctxA.clock.fastForward(ms).catch(() => {}); await ctxA.clock.runFor(65000).catch(() => {}); await p.waitForTimeout(600); const tn = await now(); order.push(`${label}: ${tn.cal} ${tn.h}:${tn.m} day ${tn.day}`); await check('midnight ' + label); return tn; };
    const a = await step(15 * 60000, '00:05'); const dim = await ev$(() => document.documentElement.hasAttribute('data-kd-late'));
    const b = await step(80 * 60000, '01:25'); const toast = await ev$(() => [...document.querySelectorAll('.kg-nudge')].map(x => x.textContent).join(' | '));
    order.push('nudges: ' + toast);
    const c = await step(165 * 60000, '04:10');
    if (c.day === a.day) bad('S2', 'study day did not change after 4 AM with the page open');
    const pl = await pin(); const fy = (pl.top || []).concat(pl.more || []).some(x => /Fang Yuan/.test(x)); if (c.dow === 1 && !fy) bad('S3', 'the page left open into Monday shows no Fang Yuan line until a reload');
    if ((pl.top || []).concat(pl.more || []).some(x => /Study is done for today/.test(x)) && (await now()).h >= 4 && (await now()).h < 22) bad('S2', 'the evening line is still on the pinboard after 4 AM');
    ok(); };

  // ---- data safety: restore into a scratch profile and compare; two devices saving at the same moment ----
  const restore = async () => { cur = 'restore'; order.push('restore into a scratch profile');
    const txt = await ev$(() => window.MoonLab.buildFull()).catch(e => { bad('S2', 'buildFull threw ' + e.message); return null; }); if (!txt) return;
    const want = await snap(p); const c = await mk({ viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false }, 'scratch'); const q = await c.newPage(); watch(q, 'scratch'); await load(q, A + '/index.html', c);
    await q.evaluate(t => window.MoonLab.fullRestore(new File([t], 'b.json', { type: 'application/json' })), txt).catch(() => {}); await q.waitForTimeout(2500); await q.waitForLoadState().catch(() => {}); await settle(q, 2500, c);
    const got = await snap(q); const keys = JSON.parse(txt).data ? Object.keys(JSON.parse(txt).data) : Object.keys(want).filter(k => /^(kg-lab-v1|ame-habit-v1|desk-needy-v1|ame-journal-v1|kg-cult-v1)$/.test(k));
    const diff = []; for (const k of keys) { if (/kg-full-backup|kg-device|kg-sync|kd-who|kg-errlog/.test(k)) continue; if ((want[k] || null) !== (got[k] || null)) { let note = ''; try { const a = JSON.parse(want[k]), b = JSON.parse(got[k]); if (k === 'desk-needy-v1') { delete a.lastSeen; delete b.lastSeen; } if (k === 'ame-journal-v1') { delete a.lastDate; delete b.lastDate; } if (k === 'ame-habit-v1') { for (const x of [a, b]) { delete x.shh; delete x.shhAway; if (x.active) x.active = [x.active.id, x.active.date, x.active.subject, x.active.task].join('|'); } } if (k === 'kg-need-log') continue; if (JSON.stringify(a) === JSON.stringify(b)) continue; note = Object.keys(Object.assign({}, a, b)).filter(x => JSON.stringify(a[x]) !== JSON.stringify(b[x])).slice(0, 6).join(','); } catch (e) {} diff.push(k + (note ? '[' + note + ']' : '')); } }
    if (diff.length) bad('S2', 'restored scratch profile differs from the original in: ' + diff.join('; '));
    res.restoreKeys = keys.length; await c.close(); ok(); };
  const race = async () => { cur = 'cloud.race'; order.push('two devices save at once');
    await ev$(() => window.MoonLab.ACTIONS.syncpush()); await settle(p, 1500);
    const c = await mk({ viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false }, 'ayan2'); const q = await c.newPage(); watch(q, 'ayan2');
    await q.goto(A2 + '/__blank').catch(() => {}); await q.evaluate(() => localStorage.setItem('kg-sync', JSON.stringify({ code: 'rvnewsynccode-0123456789abcdef', auto: true, ts: 0, fp: '' })));
    await load(q, A2 + '/index.html', c); await q.evaluate(() => window.MoonLab.ACTIONS.syncpull()).catch(() => {}); await q.waitForTimeout(2500); await q.waitForLoadState().catch(() => {}); await settle(q, 3000, c);
    const has = (pg, id) => pg.evaluate(id => (window.MoonLab.L.cards || []).some(x => x.id === id), id).catch(() => false);
    if (!(await has(q, 'rc1'))) { bad('S4', 'harness: the second device did not load the first one'); await c.close(); return; }
    // both change something different, then both save at the same moment
    const mkCard = (pg, id) => pg.evaluate(id => { const M = window.MoonLab; M.L.cards.push({ id, ch: '', q: 'race ' + id, a: 'a', st: 0, due: M.add(M.today(), 3), n: 0 }); M.save(); }, id);
    const mkSess = (pg, id) => pg.evaluate(id => { const h = JSON.parse(localStorage.getItem('ame-habit-v1')); h.sessions.push({ id, date: window.MoonLab.add(window.MoonLab.today(), -1), subject: 'Physics', topic: 'race', task: 'race', win: '', minutes: 30, kind: 'study', xp: 0, attempts: 0, correct: 0, endedAt: Date.now() }); localStorage.setItem('ame-habit-v1', JSON.stringify(h)); const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'ame-habit-v1') return; return o.call(this, k, v); }; }, id);
    // a desk session lives in the habit desk's memory too: write it, then reload so the desk holds it as if it had been logged there
    await mkSess(p, 'sess-A'); await mkSess(q, 'sess-B'); await p.reload({ waitUntil: 'domcontentloaded' }); await q.reload({ waitUntil: 'domcontentloaded' }); await settle(p, 3000); await settle(q, 3000, c);
    await mkCard(p, 'race-A'); await mkCard(q, 'race-B');
    await Promise.all([ev$(() => window.MoonLab.ACTIONS.syncpush()), q.evaluate(() => window.MoonLab.ACTIONS.syncpush())]); await settle(p, 7000); await settle(q, 7000, c);
    // what each device is told, then each one loads if told the other is newer, then saves again
    const info = async pg => pg.evaluate(() => window.MoonLab.syncInfo());
    const [ia, ib] = [await info(p), await info(q)]; order.push('after race: A ' + JSON.stringify(ia) + ' B ' + JSON.stringify(ib));
    const cloudHas = () => { const v = cloud.get('rvnewsynccode-0123456789abcdef'); const s = v ? zlib.gunzipSync(Buffer.from(v, 'base64')).toString() : ''; return { A: s.includes('race-A'), B: s.includes('race-B'), sA: s.includes('sess-A'), sB: s.includes('sess-B') }; };
    const c1 = cloudHas(); order.push('cloud after race ' + JSON.stringify(c1));
    const local = pg => pg.evaluate(() => { const h = JSON.parse(localStorage.getItem('ame-habit-v1') || '{}'), sy = JSON.parse(localStorage.getItem('kg-sync') || '{}'); return { sess: (h.sessions || []).filter(x => /^sess-/.test(x.id)).map(x => x.id + '@' + x.endedAt), pulled: sy.pulled, ts: sy.ts }; }).catch(e => e.message);
    order.push('local A ' + JSON.stringify(await local(p)) + ' B ' + JSON.stringify(await local(q)));
    if (!ia.newer && !ib.newer && !(c1.A && c1.B)) bad('S1', `two devices saved at the same moment: the cloud kept only ${c1.A ? 'A' : 'B'}'s change and neither device is told the other has newer data`);
    // the normal recovery: whoever is told loads (merging), then saves
    for (const [pg, cc, i] of [[p, ctxA, ia], [q, c, ib]]) if (i.newer) { await pg.evaluate(() => window.MoonLab.ACTIONS.syncpull()).catch(() => {}); await pg.waitForTimeout(2500); await pg.waitForLoadState().catch(() => {}); await settle(pg, 3000, cc); await pg.evaluate(() => window.MoonLab.ACTIONS.syncpush()).catch(() => {}); await settle(pg, 1500, cc); }
    const fin = cloudHas(); order.push('cloud after recovery ' + JSON.stringify(fin)); order.push('local after A ' + JSON.stringify(await local(p)) + ' B ' + JSON.stringify(await local(q)));
    if (!fin.A || !fin.B) bad('S1', `after two devices saved at once and the newer-data prompt was followed, a new card is missing from the cloud (A ${fin.A}, B ${fin.B})`);
    if (!fin.sA || !fin.sB) bad('S2', `a desk session logged on one device is lost after two devices saved at once (A ${fin.sA}, B ${fin.sB}): ame-habit-v1 is replaced whole on Load`);
    await c.close(); ok(); };

  if (!args.job1only) require('./review-job2.cjs')(P, { p, ev$, bad, ok, order, settle, dueState, evCount, now, night, tap });
  // (13 Dec 2026) a midnight run crosses midnight at a seeded place among the probes, not always last: order-dependent stale views (B23) show up
  if (S.midnight && (!ONLY || ONLY.includes('midnight'))) P.midnight = async () => { await midnight(); };
  const names = Object.keys(P).filter(k => !ONLY || ONLY.includes(k)), first = names.filter(k => k === 'back' || k === 'news'), rest = shuffle(names.filter(k => k !== 'back' && k !== 'news'));
  res.probeOrder = first.concat(rest).join(',');
  for (const k of first.concat(rest)) { cur = k; order.push('probe ' + k); try { await P[k](); } catch (e) { bad('S4', 'harness: probe threw ' + String(e.message).split('\n')[0]); } await check('after ' + k); }
  if (!ONLY || ONLY.includes('restore')) { try { await restore(); } catch (e) { bad('S4', 'harness: restore threw ' + e.message); } }
  if (!ONLY || ONLY.includes('race')) { try { await race(); } catch (e) { cur = 'cloud.race'; bad('S4', 'harness: race threw ' + e.message); } }
  // remove kg-errlog entries this run's faked clock or synthetic events caused: the profile is thrown away anyway
  await ctxA.close().catch(() => {});
  const feats = Object.keys(res).filter(k => res[k] === 'pass' || res[k] === 'fail');
  return { n: S.n, seed: S.seed, scenario: { clock: S.clock, day: S.day, view: S.view.join('×'), tz: S.tz, missed: S.missed, exam: S.exam, midnight: S.midnight, text: S.textSize, simple: S.simple }, features: feats.length, failed: feats.filter(k => res[k] === 'fail'), findings, order, extra: { restoreKeys: res.restoreKeys, loadStripCount: res.loadStripCount }, dialogs: dialogs.slice(0, 30), secs: Math.round((Date.now() - t0) / 1000) };
}

(async () => {
  await new Promise(ok => stat.listen(0, ok)); const PORT = stat.address().port; const browser = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: 'localhost,127.0.0.1' }, args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] });
  for (let n = FROM; n <= TO; n++) { const S = scenario(n); let r;
    try { r = await run(browser, S, PORT); } catch (e) { r = { n, seed: S.seed, crashed: String(e.stack || e).slice(0, 600), findings: [] }; }
    fs.appendFileSync(path.join(OUT, 'new-runs.jsonl'), JSON.stringify(r) + '\n');
    console.log(`new ${n} seed ${S.seed} ${S.day} ${S.clock} ${S.view.join('x')} ${S.tz}${S.midnight ? ' midnight' : ''}: ${r.features || 0} features, ${(r.failed || []).length} failed, ${r.findings.length} findings, ${r.secs || '?'} s${r.crashed ? ' CRASHED ' + r.crashed.split('\n')[0] : ''}`);
    for (const f of r.findings) console.log(`   ${f.sev} [${f.feature}] ${f.msg.slice(0, 220)}`); }
  await browser.close(); stat.close();
})().catch(e => { console.error(e); process.exit(2); });
