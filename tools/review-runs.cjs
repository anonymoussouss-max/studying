'use strict';
// 100-run review (12 Dec 2026): one run = every page, tab, button and form of Kaguya Desk, Claire's desk and Our Little Universe,
// under one scenario (data state, time, viewport, network, behaviour), with Ayan, a second Ayan device and Claire at once.
// Synthetic data only: fresh browser profiles, a fresh room server on a temporary folder, every outside request stubbed or blocked.
//   node tools/review-runs.cjs --from=1 --to=10 [--out=DIR] [--root=DIR] [--seed=N] [--clicks=N]
// --root serves another copy of the repo (run from a copy so edits mid-sweep don't change later runs).
// Writes DIR/runs.jsonl (one line per run) and DIR/evidence/run-N/* (screenshot, console, network, storage diff) for each finding.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v == null ? '1' : v]));
const ROOT = path.resolve(args.root || path.join(__dirname, '..')), OUT = path.resolve(args.out || path.join(os.tmpdir(), 'kg-review'));
const FROM = +args.from || 1, TO = +args.to || FROM + 9, SEED0 = +args.seed || 20261212, CLICKS = +args.clicks || 260;
if (require.main === module) fs.mkdirSync(OUT, { recursive: true });

// ---------- scenarios: five axes, spread so the 100 runs cover as many pairs of values as possible ----------
const AX = {
  A: ['empty', 'normal', 'backlog', 'exam3', 'vitality', 'approvals', 'corrupt', 'huge', 'imported', 'older', 'realistic'],
  // (13 Dec 2026 reliability pass) the clock sweep for the clock-driven features: veil, 10 PM gate, night lock, dimming, Monday line
  B: ['05:00', '09:30', '13:00', '21:55', '22:05', '00:05', '01:25', '01:35', 'sunday', 'monday', 'special'],
  C: [[1440, 900], [1280, 800], [768, 1024], [390, 844], [375, 667], [360, 740], [844, 390]],
  D: ['normal', 'offline', 'slow', 'aierror', 'conflict'],
  E: ['careful', 'rushed', 'interrupted', 'hostile', 'keyboard']
};
function scenario(n) { // n = 1..100
  const i = n - 1, a = i % AX.A.length, b = Math.floor(i / AX.A.length) % AX.B.length;
  const s = { n, seed: SEED0 + n * 7919, A: AX.A[a], B: AX.B[(b + a) % AX.B.length], C: AX.C[(i + 2 * b) % AX.C.length], D: AX.D[(i + 3 * b) % 5], E: AX.E[(2 * i + b) % 5] };
  s.tz = i % 9 === 4 ? 'UTC' : 'Asia/Kolkata'; s.midnight = i % 7 === 3; s.special = ['rest', 'gentle', 'break'][i % 3];
  return s;
}

// ---------- bookkeeping ----------
let seed = 1; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = a => a[Math.floor(rnd() * a.length)], chance = p => rnd() < p;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const HOSTILE = ['<img src=x onerror=alert(1)>', '"><svg onload=alert(2)>', "it's \"quoted\" & <b>bold</b>", '🌙🐇✨ emoji 🧪', 'مرحبا بالعالم ‮abc‬', 'x'.repeat(3000), "' onmouseover='alert(3)", '{{constructor.constructor("alert(4)")()}}'];
const NORMAL = ['Revised the chain rule with two examples', 'Projectile motion: range and height formulas', 'Mole concept and limiting reagent', 'Ich lerne Deutsch', 'Questions on circles, 12 done', 'Notes on thermodynamics first law'];
const MARK = 'ZQAYANPRIVATE'; // planted in Ayan's own notes and chats: it must never reach Claire's page or the room

// ---------- static server for the repo (two origins: localhost and 127.0.0.1 give separate storage) ----------
const TYPES = { html: 'text/html', js: 'text/javascript', cjs: 'text/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', css: 'text/css', mp3: 'audio/mpeg', webmanifest: 'application/manifest+json' };
const stat = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404, { 'content-type': 'text/html' }); return r.end('<!doctype html><title>404</title>'); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });

// ---------- the AI stub: understands just enough of Iroha's review protocol to ask and grade ----------
function aiReply(body, mode, k, force) {
  if (mode === 'aierror') { const e = k % 4; if (e === 0) return { status: 429, body: '{"error":"rate limited"}' }; if (e === 1) return { status: 500, body: '{"error":"stub failure"}' }; if (e === 2) return { status: 200, body: '{"rep' }; return { status: 200, body: JSON.stringify({ nope: 1 }) }; }
  let txt = ''; try { txt = JSON.stringify(JSON.parse(body)); } catch (e) { txt = String(body || ''); }
  const g = /\\"op\\":\\"grade\\",\\"block\\":\\"((?:[^\\"]|\\\\.)+)\\",\\"q\\":\\"((?:[^\\"]|\\\\.)+)\\",\\"skill\\":\\"((?:[^\\"]|\\\\.)+)\\"/.exec(txt);
  const a = /\\"op\\":\\"ask\\",\\"block\\":\\"((?:[^\\"]|\\\\.)+)\\"/.exec(txt);
  const sk = [...txt.matchAll(/\b(sk-[a-z0-9-]+)\b/g)].map(m => m[1]);
  let reply = pick(['Stub reply from the test harness.', 'Okay. Next one: what is the derivative of x^2?', 'Noted.']);
  if (g && (force || chance(0.7))) { const v = (force && force.v) || pick(['confident', 'hesitant', 'hinted', 'guess', 'wrong']); if (force) force.sent.push(v); reply = `Graded.\n<<act {"op":"grade","block":"${g[1]}","q":"${g[2]}","skill":"${g[3]}","v":"${v}","err":"none","why":"stub"}>>` + (force && force.ask && a && sk.length ? `\n<<act {"op":"ask","block":"${a[1]}","skill":"${pick(sk)}","q":"Another one: derive the relation from first principles."}>>` : ''); }
  else if (a && sk.length) reply = `Question time.\n<<act {"op":"ask","block":"${a[1]}","skill":"${pick(sk)}","q":"Explain the idea in your own words and solve one example."}>>`;
  if (!force && chance(0.05)) reply = '<<act {"op":"grade","block":"forged","q":"q1","skill":"nope","v":"confident"}>> and some {broken json';
  return { status: 200, body: JSON.stringify({ reply }) };
}

// ---------- seeding the data states, through the desk's own objects ----------
function seedState(state, ctx) { // runs in the page
  const M = window.MoonLab, L = M.L, d = M.today(), add = M.add, ids = M.CHAPS.map(c => c.id), subjOf = id => /^m-/.test(id) ? 'Maths' : /^p-/.test(id) ? 'Physics' : 'Chemistry';
  const lec = (k, made, due, stage) => { const ch = ids[k % ids.length], id = 'lecseed' + k; L.lectures.push({ id, subj: subjOf(ch), ch, topic: 'Seeded topic ' + k, details: 'Synthetic lecture notes for the review harness. ' + ctx.mark, gapq: '', made, stage, due, files: [], reviews: 0 });
    L.skills = (L.skills || []).concat([0, 1].map(i => ({ id: 'sk-' + id + '-' + i, name: 'Seeded skill ' + k + '.' + i, subj: subjOf(ch), ch, lectures: [id], made, lastTested: stage ? add(made, 3) : null, last: stage ? 'ok' : null, strength: 'new', next: due, ivl: stage ? 3 : 0 }))); };
  const miss = (k, due) => L.attempts.push({ id: 'atseed' + k, d: add(d, -10), ts: Date.now() - 864e6, ok: false, src: 'seed', ch: ids[k % ids.length], q: 'Seeded miss ' + k, due, st: 0 });
  const card = (k, due) => L.cards.push({ id: 'cdseed' + k, ch: ids[(k * 7) % ids.length], q: 'Seeded card ' + k, a: 'answer ' + k, st: 1, due, n: 1, made: add(d, -20) });
  const normal = () => { for (let k = 0; k < 8; k++) lec(k, add(d, -k - 2), add(d, k % 3 - 1), k % 4); for (let k = 0; k < 6; k++) miss(k, add(d, k - 3)); for (let k = 0; k < 6; k++) card(k, add(d, k - 2));
    L.doubts.push({ id: 'dbseed1', ch: ids[3], t: 'Why is the work done by friction negative? ' + ctx.mark, d: add(d, -2), done: false });
    for (let k = 0; k < 20; k++) L.log.push({ d: add(d, -(k % 7)), t: '10:00', min: 50, subj: ['Maths', 'Physics', 'Chemistry'][k % 3], what: 'seed' });
    try { const j = JSON.parse(localStorage.getItem('ame-journal-v1') || '{}'); j.seed = { t: 'journal ' + ctx.mark }; localStorage.setItem('ame-journal-v1', JSON.stringify(j)); } catch (e) {} };
  if (state === 'empty' || state === 'realistic') return;
  normal();
  if (state === 'backlog') { for (let k = 0; k < 90; k++) miss(100 + k, add(d, -1 - (k % 40))); for (let k = 0; k < 70; k++) card(100 + k, add(d, -1 - (k % 30))); for (let k = 0; k < 12; k++) lec(100 + k, add(d, -40 - k), add(d, -5 - k), 1); }
  if (state === 'exam3') { L.sched.exams = (L.sched.exams || []).concat([{ id: 'exseed', name: 'Physics unit test', subj: 'Physics', from: add(d, 3), to: add(d, 3) }]); }
  if (state === 'vitality') { [1, 7, 21, 30].forEach((o, i) => lec(200 + i, add(d, -o - 10), add(d, -o), 1)); }
  if (state === 'approvals') { try { const KC = window.KgCult, st = KC.readStore(localStorage); st.skills = st.skills || {};
    for (const [cid, c] of Object.entries((L.syl || {}).courses || {})) if (c && c.cls === 11) for (const [name] of (c.chapters || []).slice(0, 4)) st.skills[cid + ':' + name] = { status: ctx.all ? 'approved' : 'proposed', list: [1, 2, 3].map(i => ({ id: 'gs' + i, name: 'Essential skill ' + i + ' of ' + name })), at: Date.now() };
    // the seeded lectures' Gu get approved lists too, and their skills are linked to them by "your" tap, so Iroha's grades can become evidence
    const RS = window.KgRevSync; if (RS && RS.guKeyOf) for (const e of L.lectures) { const gu = RS.guKeyOf(e.ch); if (!gu) continue; st.skills[gu] = { status: ctx.all ? 'approved' : 'proposed', list: [1, 2, 3].map(i => ({ id: 'gs' + i, name: 'Essential skill ' + i })), at: Date.now() };
      if (ctx.all) for (const sk of (L.skills || []).filter(x => (x.lectures || []).includes(e.id))) { sk.ess = ['gs' + (1 + (sk.id.length % 3))]; sk.essBy = 'you'; sk.essAt = d; } }
    localStorage.setItem('kg-cult-v1', JSON.stringify(st)); } catch (e) { console.warn('seed approvals', e.message); } }
  if (state === 'huge') { for (let k = 0; k < 5200; k++) L.log.push({ d: add(d, -(k % 300)), t: '09:00', min: 25, subj: 'Maths', what: 'bulk ' + k }); for (let k = 0; k < 1500; k++) L.attempts.push({ id: 'bulk' + k, d: add(d, -(k % 200)), ts: Date.now() - k * 6e6, ok: k % 3 > 0, ch: ids[k % ids.length], q: 'bulk q ' + k, due: k % 3 ? '' : add(d, (k % 60) - 30), st: 1 }); L.flowLog = (L.flowLog || []).concat(Array.from({ length: 1200 }, (x, k) => ({ id: 'fl' + k, d: add(d, -(k % 100)), min: 30 }))); }
  if (state === 'older') { delete L.srV2; delete L.skills; L.lectures.forEach(e => { delete e.gapq; delete e.reviews; }); delete L.inbox; delete L.ilog; L.v = 1; }
  M.save();
}

// ---------- in-page checks, after every step ----------
function pageCheck(o) { // runs in the page; returns problems seen now
  const out = [], vis = el => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0; };
  const text = document.body ? document.body.innerText : '';
  for (const re of [/\bundefined\b/, /\bNaN\b/, /\[object Object\]/, /Invalid Date/, /(^|[\s:(])null(?! space| point| vector|cline)([\s,.)]|$)/m]) { const m = re.exec(text); if (m) out.push(['text', `shows "${m[0].trim()}": …${text.slice(Math.max(0, m.index - 50), m.index + 40).replace(/\s+/g, ' ')}…`]); }
  const de = document.documentElement; if (de.scrollWidth > innerWidth + 2) { let worst = null, wx = innerWidth; for (const el of document.querySelectorAll('body *')) { const r = el.getBoundingClientRect(); if (r.right > wx + 2 && r.width < 4000 && vis(el) && getComputedStyle(el).position !== 'fixed') { wx = r.right; worst = el; } }
    out.push(['layout', `page scrolls sideways (${de.scrollWidth}px > ${innerWidth}px)${worst ? ' widest: ' + (worst.id ? '#' + worst.id : worst.tagName.toLowerCase() + '.' + String(worst.className && worst.className.baseVal != null ? worst.className.baseVal : worst.className).split(' ').slice(0, 2).join('.')) : ''}`]); }
  if (o.phone) { let small = 0, ex = ''; for (const el of document.querySelectorAll('button,a[href],[role=button],input[type=checkbox],select')) { if (!vis(el)) continue; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; if (r.width < 32 || r.height < 32) { small++; if (!ex) ex = (el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 30) + ` ${Math.round(r.width)}×${Math.round(r.height)}`; } } if (small) out.push(['tap', `${small} tap targets under 32 px on screen, e.g. ${ex}`]); }
  { const lab = document.getElementById('moon-lab'); const lost = !lab ? [] : [...document.querySelectorAll('[data-a]')].filter(el => vis(el) && !lab.contains(el) && !el.closest('[data-rvignore]')); if (lost.length) out.push(['reach', `${lost.length} data-a button(s) outside #moon-lab, where no handler hears them: ${lost.slice(0, 3).map(el => el.dataset.a + ' "' + (el.textContent || '').trim().slice(0, 24) + '"').join(', ')}`]); }
  const bad = []; let errn = 0;
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), v = localStorage.getItem(k) || ''; if (k === o.corrupt) continue; const jk = window.__rvJsonKeys = window.__rvJsonKeys || new Set(); if (/^[[{]/.test(v)) { try { JSON.parse(v); jk.add(k); } catch (e) { if (jk.has(k)) bad.push(k); } } if (k === 'kg-errlog') { try { errn = JSON.parse(v).length; } catch (e) {} } }
  if (bad.length) out.push(['storage', 'unparseable localStorage: ' + bad.join(', ')]);
  const M = window.MoonLab; const sizes = {};
  if (M && M.L) { const L = M.L; for (const k of ['lectures', 'skills', 'attempts', 'cards', 'doubts', 'inbox', 'saved']) { const a = L[k]; if (!Array.isArray(a)) continue; const seen = new Set(); for (const x of a) { if (!x || !x.id) continue; if (seen.has(x.id)) { out.push(['dup', `two ${k} share id ${x.id}`]); break; } seen.add(x.id); } }
    for (const k of ['log', 'flowLog', 'attempts', 'ilog', 'revLog', 'reviewLedger', 'wsHist']) sizes[k] = Array.isArray(L[k]) ? L[k].length : 0;
    try { const st = JSON.parse(localStorage.getItem('kg-cult-v1') || '{}'); sizes.ev = (st.ev || []).length; sizes.cultlog = (st.log || []).length; const s2 = new Set(); for (const e of st.ev || []) { if (s2.has(e.id)) { out.push(['dup', 'two Gu evidence entries share id ' + e.id]); break; } s2.add(e.id); } } catch (e) {}
    try { sizes.vit = (JSON.parse(localStorage.getItem('kg-vit-v1') || '{}').log || []).length; } catch (e) {} }
  // the due count is the same on the pinboard, the Due page and the Spaced reviews button
  try { if (window.KgDue && M) { const n = window.KgDue.count(); const pin = /🔁 (\d+) reviews? due/.exec(text), ord = /TODAY'S ORDER · (\d+) DUE/.exec(text); if (pin && +pin[1] !== n) out.push(['count', `pinboard says ${pin[1]} due, the due list has ${n}`]); if (ord && +ord[1] !== n) out.push(['count', `Due page says ${ord[1]} due, the due list has ${n}`]); } } catch (e) { out.push(['count', 'due count threw ' + e.message]); }
  // (13 Dec 2026) the quarters card's Spaced reviews button too, and no view on screen may be left stale by the desk bus once no field has focus
  try { if (window.KgDue && M) { const n = window.KgDue.count(), sr = /🔁 Spaced reviews · (\d+) due/.exec(text); if (sr && +sr[1] !== n) out.push(['count', `Spaced reviews button says ${sr[1]} due, the due list has ${n}`]); } } catch (e) {}
  try { const B = window.KgDesk, a = document.activeElement, typing = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); if (B && !typing && !document.hidden) { const vis = { lab: '#moon-lab', habit: '#habit-desk', sun: '#kqp-sun' }; for (const v of B.stale()) { const el = document.querySelector(vis[v] || '#none'); if (el && el.getClientRects().length) out.push(['count', `the ${v} view is on screen but was not redrawn after a desk change`]); } } } catch (e) {}
  const evn = sizes.ev || 0;
  return { out, errn, sizes, evn, xss: !!window.__xss, url: location.pathname + location.hash };
}
// the day's plan as the desk computes it now: the rules every planned block must keep
function planCheck() {
  const SP = window.StudyPlan, M = window.MoonLab; if (!SP || !M || !SP.templateDay) return [];
  const d = M.today(), dow = new Date(d + 'T12:00:00').getDay(), now = new Date(), m = now.getHours() * 60 + now.getMinutes(), out = [];
  let t; try { t = SP.templateDay(M.L, d, dow, m < 240 ? m + 1440 : m, SP.schedCtx ? SP.schedCtx(d) : {}); } catch (e) { return [['plan', 'templateDay threw: ' + e.message]]; }
  const rows = (t.rows || []).filter(r => r.e > r.s).sort((a, b) => a.s - b.s), study = rows.filter(r => r.kind === 'study');
  for (const r of study) if (r.e > 1320) out.push(['plan', `study block ends after 10 PM: ${String(r.title || '').slice(0, 40)} ${Math.floor(r.e / 60)}:${String(r.e % 60).padStart(2, '0')}`]);
  for (let i = 1; i < rows.length; i++) if (rows[i].s < rows[i - 1].e && (rows[i].kind === 'study' || rows[i - 1].kind === 'study') && !/overlap/i.test(rows[i].title + ' ' + rows[i - 1].title)) { out.push(['plan', `blocks overlap: ${String(rows[i - 1].title).slice(0, 30)} and ${String(rows[i].title).slice(0, 30)}`]); break; }
  const kind = SP.dayKind ? SP.dayKind(d) : {}, gentle = SP.gentleOf && SP.schedOf ? SP.gentleOf(SP.schedOf(M.L), d) : null;
  const mins = study.reduce((n, r) => n + r.e - r.s, 0);
  if (kind && kind.t === 'rest') { let real = []; try { real = (SP.fallbackRaw ? SP.fallbackRaw() : SP.fallback(dow)) || []; } catch (e) { return [['plan', 'the rest-day plan threw: ' + e.message]]; } const sm = real.filter(r => r[2] === 'study').reduce((n, r) => n + r[3], 0); if (sm > 0) out.push(['plan', `a rest day plans ${sm} min of study`]); return out; }
  if (!gentle && kind.t !== 'rest' && kind.t !== 'holiday' && !window.__kgOnBreak && t.hours && (t.hours < 6 || t.hours > 10)) out.push(['plan', `day size ${t.hours} h is outside 6 to 10 h`]);
  const meals = rows.filter(r => /breakfast|lunch|dinner|meal|food/i.test(r.title || '') && r.kind !== 'study');
  for (const r of meals) if (r.e - r.s < 15) out.push(['plan', `meal shortened to ${r.e - r.s} min: ${r.title}`]);
  // the revision fill takes each item once a day
  const seen = new Set(); for (const r of study) { const k = r.task && r.task.type === 'review' && r.task.id; if (k) { if (seen.has(k)) { out.push(['plan', 'the revision fill planned one item twice: ' + k]); break; } seen.add(k); } }
  return out;
}
// what a person can activate now: every visible control in the page, tagged with a run-local id
function candidates(limitTo) {
  const vis = el => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none'; };
  const root = (limitTo && document.querySelector(limitTo)) || document.body, out = [];
  for (const old of document.querySelectorAll('[data-rvid]')) old.removeAttribute('data-rvid');
  let k = 0; for (const el of root.querySelectorAll('button,[data-a],[data-tq],[data-tqf],[data-ws],summary,a[href^="#"],[role=button],input[type=checkbox],select')) {
    if (el.disabled || !vis(el) || el.closest('[hidden],[aria-hidden=true]')) continue; if (el.tagName === 'INPUT' && el.type === 'file') continue;
    const id = 'c' + (k++); el.setAttribute('data-rvid', id);
    const ds = el.dataset || {}, key = ds.a ? 'a:' + ds.a : ds.tq ? 'tq:' + ds.tq : ds.tqf ? 'tqf:' + ds.tqf : ds.ws ? 'ws:' + ds.ws : ds.sec ? 'nav:' + ds.sec : el.tagName === 'SUMMARY' ? 'summary' : el.tagName === 'SELECT' ? 'select:' + (el.name || el.id) : (el.id ? 'id:' + el.id : 'btn:' + (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24));
    out.push({ id, key, text: (el.textContent || el.getAttribute('aria-label') || el.value || '').trim().replace(/\s+/g, ' ').slice(0, 60), v: ds.v || ds.id || '', tag: el.tagName });
  }
  return out;
}
function fillForms(o) { // fills the visible forms and boxes with a value; returns how many forms it can submit
  const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, forms = [];
  for (const old of document.querySelectorAll('[data-rvform]')) old.removeAttribute('data-rvform');
  for (const f of document.querySelectorAll('#kg-main form, [role=dialog] form, body > form, claire-root form, main form')) { if (!vis(f) || f.closest('[hidden]') || f.closest('#kg-bar')) continue; let filled = 0;
    for (const el of f.querySelectorAll('input,textarea,select')) { if (el.disabled || el.readOnly) continue; const t = (el.type || '').toLowerCase();
      if (t === 'file' || t === 'hidden' || t === 'submit' || t === 'button') continue;
      if (el.tagName === 'SELECT') { const opts = [...el.options].filter(x => !x.disabled); if (opts.length) el.value = opts[Math.floor(Math.random() * opts.length)].value; }
      else if (t === 'checkbox' || t === 'radio') el.checked = Math.random() < 0.5;
      else if (t === 'number' || t === 'range') el.value = String(o.hostile && Math.random() < 0.3 ? -5 : Math.max(+el.min || 1, Math.min(+el.max || 90, 25 + Math.floor(Math.random() * 40))));
      else if (t === 'date') el.value = o.day;
      else if (t === 'time') el.value = '18:30';
      else if (t === 'url') el.value = 'https://example.invalid/x';
      else if (t === 'email') el.value = 'test@example.invalid';
      else el.value = o.text[Math.floor(Math.random() * o.text.length)] + (el.tagName === 'TEXTAREA' ? ' The main ideas, the formulas, two worked examples, and the step that confused me about signs. ' + o.mark : '');
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); filled++; }
    if (filled) { const id = 'f' + forms.length; f.setAttribute('data-rvform', id); forms.push({ id, name: f.dataset.f || f.dataset.tqf || f.id || f.className.split(' ')[0] || 'form', n: filled }); } }
  return forms;
}

// ---------- one run ----------
async function run(browser, S, PORT, room) {
  seed = S.seed; const t0 = Date.now(), ev = path.join(OUT, 'evidence', 'run-' + S.n); fs.mkdirSync(ev, { recursive: true });
  const findings = [], hits = {}, fail = {}, order = []; let netLog = [], consoleLog = [], curFeature = 'load';
  const DAY0 = '2026-12-16'; // a Wednesday
  let day = DAY0, clock = S.B;
  if (S.B === 'sunday') { day = '2026-12-20'; clock = '10:30'; } if (S.B === 'monday') { day = '2026-12-14'; clock = '10:30'; } if (S.B === 'special') clock = '11:00';
  if (clock < '04:00') day = '2026-12-17'; // after midnight: the study day is still the 16th
  const off = S.tz === 'UTC' ? '+00:00' : '+05:30', T0 = new Date(`${day}T${clock}:00${off}`);
  const [w, h] = S.C, phone = w <= 430 || h <= 430, zoom = S.E === 'keyboard';
  const ctxOpts = { serviceWorkers: 'block', timezoneId: S.tz, viewport: zoom ? { width: Math.round(w / 2), height: Math.round(h / 2) } : { width: w, height: h }, deviceScaleFactor: zoom ? 2 : 1, hasTouch: phone, isMobile: phone && w < 600, reducedMotion: S.E === 'keyboard' ? 'reduce' : 'no-preference', acceptDownloads: true };
  const bad = (sev, kind, msg, extra) => { const f = { sev, kind, feature: curFeature, msg: String(msg).slice(0, 400), at: Date.now() - t0, extra }; findings.push(f); fail[curFeature] = (fail[curFeature] || 0) + 1; return f; };
  const sync = new Map(); let aiK = 0, acceptAll = false, forceAI = null;
  const route = async (rt, who) => { const u = rt.request().url(), host = (/^https?:\/\/([^/]+)/.exec(u) || [])[1] || '';
    if (/^(localhost|127\.0\.0\.1)(:|$)/.test(host)) { if (S.D === 'offline' && !host.endsWith(':' + PORT)) return rt.abort('internetdisconnected'); return rt.continue(); }
    netLog.push({ who, m: rt.request().method(), u: u.replace(/key=[^&]+/, 'key=…').slice(0, 120) });
    if (S.D === 'offline') return rt.abort('internetdisconnected');
    if (S.D === 'slow') await new Promise(r => setTimeout(r, 800 + rnd() * 2500));
    if (/ame-bkend321\.vercel\.app\/api\/chat/.test(u)) { if (aiK < 3 || (forceAI && process.env.RV_DUMP)) try { fs.writeFileSync(path.join(ev, 'ai-req-' + aiK + '.txt'), String(rt.request().postData() || '').slice(0, 20000)); } catch (e) {} const r = aiReply(rt.request().postData(), S.D, aiK++, forceAI); return rt.fulfill({ status: r.status, contentType: 'application/json', body: r.body, headers: { 'access-control-allow-origin': '*' } }); }
    if (/ame-bkend321\.vercel\.app\/api\/sync/.test(u)) { const q = new URL(u); if (rt.request().method() === 'POST') { let b = {}; try { b = JSON.parse(rt.request().postData() || '{}'); } catch (e) {} sync.set(b.key, b.data); return rt.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}', headers: { 'access-control-allow-origin': '*' } }); }
      return rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: sync.get(q.searchParams.get('key')) || null }), headers: { 'access-control-allow-origin': '*' } }); }
    if (/youtube|ytimg|googlevideo/.test(host)) return rt.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>stub player</title>' });
    if (/fonts\.(googleapis|gstatic)/.test(host)) return rt.fulfill({ status: 200, contentType: 'text/css', body: '' });
    if (/ame-bkend321/.test(host)) return rt.fulfill({ status: 404, body: '{}' });
    return rt.abort(); };

  // ---- three people: Ayan (localhost), Ayan's second device (127.0.0.1), Claire (localhost, her own profile) ----
  const ctxA = await browser.newContext(ctxOpts), ctxA2 = await browser.newContext(Object.assign({}, ctxOpts, { viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false, deviceScaleFactor: 1 })), ctxC = await browser.newContext(Object.assign({}, ctxOpts, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }));
  for (const [c, who] of [[ctxA, 'ayan'], [ctxA2, 'ayan2'], [ctxC, 'claire']]) { await c.route('**/*', rt => route(rt, who)); await c.clock.install({ time: T0 });
    await c.addInitScript(([who]) => { try { localStorage.setItem('kd-who', who === 'claire' ? 'claire' : 'ayan'); localStorage.setItem('kd-planner-ayan-off', '1'); localStorage.setItem('kd-planner-claire-off', '1'); } catch (e) {} }, [who]); }
  const pages = {}, dialogs = []; let downloads = 0;
  const watch = (p, who) => { p.on('pageerror', e => { consoleLog.push(`${who} pageerror ${e.message}`); bad('S1', 'error', `${who}: uncaught ${String(e.message).split('\n')[0]}`, String(e.stack || '').split('\n').slice(0, 4).join(' | ')); });
    p.on('console', m => { if (m.type() !== 'error' && m.type() !== 'warning') return; const t = m.text(); consoleLog.push(`${who} ${m.type()} ${t.slice(0, 300)}`); if (m.type() !== 'error') return;
      const expected = /companion backend|Failed to load resource|net::ERR|ERR_INTERNET_DISCONNECTED|ERR_FAILED|status of 4\d\d|status of 50\d|CORS|EventSource|sync/i.test(t) && S.D !== 'normal' || /Failed to load resource: the server responded with a status of 404|net::ERR_FAILED|ERR_ABORTED|net::ERR_CONNECTION_REFUSED|companion backend/.test(t);
      if (!expected && !/invalid form control/.test(t)) bad('S2', 'console', `${who}: console error ${t.slice(0, 200)}`); });
    p.on('dialog', async d => { const m = d.message(); dialogs.push(`${who} ${d.type()}: ${m.slice(0, 100)}`);
      if (d.type() === 'alert' && /^[1-4]$/.test(m.trim())) bad('S1', 'xss', `${who}: script from typed text ran (alert ${m})`);
      try { if (acceptAll && d.type() !== 'prompt') { await d.accept(); return; } if (d.type() === 'prompt') await d.accept(S.E === 'hostile' ? pick(HOSTILE) : 'test answer'); else if (d.type() === 'confirm') { if (/erase|delete (all|every)|wipe|reset (all|every|the desk)|start over|replace (all|every)/i.test(m)) await d.dismiss(); else if (chance(S.E === 'careful' ? 0.7 : 0.5)) await d.accept(); else await d.dismiss(); } else await d.accept(); } catch (e) {} });
    p.on('download', dl => { downloads++; dl.path().catch(() => {}); }); p.on('filechooser', fc => fc.setFiles([]).catch(() => {})); };
  const open = async (ctx, who, url) => { const p = await ctx.newPage(); watch(p, who); pages[who] = p; await p.goto(url, { waitUntil: 'domcontentloaded' }).catch(e => bad('S1', 'load', `${who}: page did not load: ${e.message}`)); await p.waitForTimeout(900); await ctx.clock.runFor(1500).catch(() => {}); return p; };
  const A = `http://localhost:${PORT}`, A2 = `http://127.0.0.1:${PORT}`;
  // room memberships for this run's fresh room server
  const claim = async role => { const code = room.invite(role); const r = await fetch(`${room.url}/api/claim`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, as: role }) }); return (await r.json()).token; };
  const tokA = await claim('ayan'), tokC = await claim('partner');
  const pre = async (ctx, origin, who, extra) => { const p = await ctx.newPage(); await p.goto(origin + '/__blank'); await p.evaluate(([o]) => { for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); }, [extra]); await p.close(); };
  await pre(ctxA, A, 'ayan', { 'kg-universe-v1': JSON.stringify({ mid: 'ayan', server: room.url, token: tokA }) });
  await pre(ctxC, A, 'claire', { 'kg-universe-v1': JSON.stringify({ mid: 'partner', server: room.url, token: tokC }) });

  // ---- Ayan's desk: load, seed the data state, reload ----
  curFeature = 'load';
  let p = await open(ctxA, 'ayan', A + '/index.html');
  let corrupt = '';
  const seedIt = async page => { await page.evaluate(([st, ctx]) => (new Function('return ' + ctx.fn)())(st, ctx), [S.A === 'approvals' ? 'approvals' : S.A, { mark: MARK, all: S.n % 2 === 0, fn: seedState.toString() }]).catch(e => bad('S2', 'seed', 'seeding failed: ' + e.message)); };
  await seedIt(p);
  if (S.A === 'realistic') { const out = await p.evaluate(([fn, o]) => (new Function('return ' + fn)())(o), [require('./review-seed.cjs').seedRealistic.toString(), { missed: 2 + (S.n % 2), exam: true, mark: MARK }]).catch(e => ({ err: e.message })); if (out.err) bad('S4', 'seed', 'realistic seeding: ' + out.err); }
  if (S.A === 'corrupt') { corrupt = pick(['kg-lab-v1', 'kg-cult-v1', 'ame-habit-v1', 'kg-quarters-v1', 'kg-vit-v1', 'kg-last-tabs', 'ame-journal-v1', 'kg-sync']); await p.evaluate(k => localStorage.setItem(k, '{"broken": [1,2'), corrupt); }
  if (S.A === 'imported') { curFeature = 'backup.import'; acceptAll = true; const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }).catch(() => null), p.evaluate(() => window.MoonLab.fullBackup && window.MoonLab.fullBackup()).catch(e => bad('S2', 'backup', 'full backup threw ' + e.message))]);
    if (dl) { const txt = fs.readFileSync(await dl.path(), 'utf8'); await p.evaluate(t => window.MoonLab.fullRestore(new File([t], 'b.json', { type: 'application/json' })), txt).catch(e => bad('S2', 'backup', 'restore threw ' + e.message)); await p.waitForTimeout(1500); } acceptAll = false; }
  // special days for this run
  if (S.B === 'special') await p.evaluate(([k]) => { const M = window.MoonLab, d = M.today();
    try { if (k === 'rest') { M.L.dayTypes = Object.assign({}, M.L.dayTypes, { [d]: { t: 'rest', why: 'review harness' } }); localStorage.setItem('kg-lab-v1', JSON.stringify(M.L)); }
      if (k === 'gentle') { M.L.sched.gentle = { on: true, from: d, offAfter: M.add(d, 3) }; M.save(); }
      if (k === 'break' && M.FORMS.breakdate) M.FORMS.breakdate({ d }); } catch (e) { console.warn('special', e.message); } }, [S.special]).catch(() => {});
  await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(800); await ctxA.clock.runFor(3200).catch(() => {}); await p.waitForTimeout(150);

  const snapStore = page => page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; }).catch(() => ({}));
  let lastStore = await snapStore(p), lastErr = null, lastSizes = null, lastEv = 0;
  const evidence = async (page, f) => { const id = 'f' + findings.length; try { await page.screenshot({ path: path.join(ev, id + '.png') }); } catch (e) {}
    const now = await snapStore(page), diff = {}; for (const k of new Set([...Object.keys(now), ...Object.keys(lastStore)])) if (now[k] !== lastStore[k]) diff[k] = [String(lastStore[k] || '').length, String(now[k] || '').length];
    fs.writeFileSync(path.join(ev, id + '.json'), JSON.stringify({ finding: f, console: consoleLog.slice(-30), network: netLog.slice(-30), storageDiff: diff, order: order.slice(-15) }, null, 1)); f.evidence = path.relative(OUT, path.join(ev, id)); };
  const seenMsg = new Set();
  const check = async (page, who, label) => {
    await page.waitForLoadState('domcontentloaded').catch(() => {});
    let r; try { r = await page.evaluate(pageCheck, { phone, corrupt, }); } catch (e) { return; }
    for (const [kind, msg] of r.out) { const key = kind + msg.replace(/\d+/g, '#').slice(0, 90); if (seenMsg.has(key)) continue; seenMsg.add(key);
      const f = bad(kind === 'text' || kind === 'reach' || kind === 'count' || kind === 'dup' || kind === 'storage' ? 'S2' : kind === 'layout' ? 'S3' : 'S4', kind, `${who} ${label}: ${msg}`); if (kind !== 'tap') await evidence(page, f); }
    if (r.xss) { const f = bad('S1', 'xss', `${who} ${label}: injected script ran`); await evidence(page, f); }
    if (who === 'ayan') { if (lastErr != null && r.errn > lastErr && !seenMsg.has('errlog' + curFeature)) { seenMsg.add('errlog' + curFeature); const log = await page.evaluate(() => JSON.parse(localStorage.getItem('kg-errlog') || '[]').slice(-1)[0]).catch(() => null); const f = bad('S2', 'errlog', `new kg-errlog entry after ${label}: ${log && log.m}`); await evidence(page, f); } lastErr = r.errn;
      if (r.evn > lastEv && !/grade|iroha|guided|ws:|kgrev|kgws|import|restore/i.test(curFeature) && S.A !== 'imported') { const f = bad('S1', 'evidence', `Gu evidence grew ${lastEv}→${r.evn} after ${curFeature} (not an Iroha-checked answer)`); await evidence(page, f); }
      lastEv = r.evn; lastSizes = r.sizes; }
  };
  const planRules = async (page, label) => { const out = await page.evaluate(planCheck).catch(() => []); for (const [kind, msg] of out) { const key = kind + msg.replace(/\d+/g, '#').slice(0, 80); if (seenMsg.has(key)) continue; seenMsg.add(key); const f = bad(/threw/.test(msg) ? 'S1' : 'S1', 'plan', `${label}: ${msg}`); await evidence(page, f); } };
  await check(p, 'ayan', 'after load'); await planRules(p, 'after load');

  // ---- the crawl: every page, every tab, every control, in a shuffled order ----
  const SECS = await p.evaluate(() => Object.fromEntries(Object.entries(window.MoonLab.SECTIONS).map(([k, v]) => [k, v.map(t => t[0])]))).catch(() => ({}));
  const visits = shuffle(Object.entries(SECS).flatMap(([s, tabs]) => tabs.map(t => [s, t]))).concat([['today', 'today']]);
  const per = Math.max(4, Math.ceil(CLICKS / visits.length)), clicked = new Map(), pressed = new Set();
  const gotoTab = async (sec, tab) => { await p.evaluate(([s, t]) => { if (location.pathname.endsWith('index.html') || location.pathname === '/') { location.hash = '#' + s; window.MoonLab.show(s, t); } }, [sec, tab]).catch(() => {}); await p.waitForTimeout(120); };
  const back = async (sec, tab) => { if (!/\/index\.html$|\/$/.test(new URL(p.url()).pathname)) { order.push('← back to the desk'); await p.goto(A + '/index.html', { waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(700); await ctxA.clock.runFor(1200).catch(() => {}); } await gotoTab(sec, tab); };
  const fpAt = async (p, sel) => { const fp = await behaveFP(p); const skip = sel ? await p.evaluate(s => { const el = document.querySelector(s); return !!(el && (el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-checked') === 'true')); }, sel).catch(() => false) : false; return { fp, skip }; };
  const act = async (c, how) => { const sel = `[data-rvid="${c.id}"]`;
    const covered = await p.evaluate(s => { const el = document.querySelector(s); if (!el) return false; let r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth || r.bottom > innerHeight || r.right > innerWidth) { el.scrollIntoView({ block: 'center', inline: 'nearest' }); r = el.getBoundingClientRect(); } const x = Math.max(0, Math.min(innerWidth - 1, r.left + r.width / 2)), y = Math.max(0, Math.min(innerHeight - 1, r.top + r.height / 2)); const at = document.elementFromPoint(x, y); return !!(at && at !== el && !el.contains(at) && !at.contains(el)); }, sel).catch(() => false);
    try { if (covered) { await p.evaluate(s => { const el = document.querySelector(s); if (el) el.click(); }, sel); }
      else if (how === 'dbl' && c.tag !== 'INPUT') { await p.dblclick(sel, { timeout: 1500, force: true }); } // double-clicking a checkbox toggles it twice (net no-op), so inputs get a single click
      else if (how === 'key') { await p.focus(sel, { timeout: 1500 }); await p.keyboard.press(c.tag === 'SELECT' ? 'ArrowDown' : c.tag === 'INPUT' ? 'Space' : 'Enter'); }
      else if (how === 'tap' && phone) await p.tap(sel, { timeout: 1500, force: true });
      else if (c.tag === 'SELECT') await p.evaluate(s => { const el = document.querySelector(s); if (el && el.options.length) { el.selectedIndex = Math.floor(Math.random() * el.options.length); el.dispatchEvent(new Event('change', { bubbles: true })); } }, sel);
      else await p.click(sel, { timeout: 1500, force: true }); return true; } catch (e) { return false; } };
  // behaviour fingerprint: visible text, DOM classes/state, tab, open dialogs, storage sizes and L length — two equal prints mean a control had no observable effect
  const behaveFP = p => p.evaluate(() => { try { const M = window.MoonLab; let h = 0; const mix = s => { for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; };
    mix((document.body.innerText || '').replace(/\s+/g, ' ')); let ls = 0, lk = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), v = localStorage.getItem(k) || ''; lk++; ls += k.length * 31 + v.length; mix(k + '=' + v); }
    const L = M && M.L ? JSON.stringify(M.L).length : -1, st = []; for (const el of document.querySelectorAll('[class],[open],[hidden],[aria-pressed],[aria-checked],[aria-expanded],[value],input,select')) st.push(el.tagName + ':' + (typeof el.className === 'string' ? el.className : '') + ':' + (el.open ? 1 : 0) + (el.hidden ? 1 : 0) + (el.getAttribute('aria-pressed') || '') + (el.getAttribute('aria-checked') || '') + (el.getAttribute('aria-expanded') || '') + (el.value != null ? String(el.value).length : '') + (el.checked ? 1 : 0) + (el.tagName === 'SELECT' ? el.selectedIndex : ''));
    mix(st.join('|')); return [location.pathname, location.hash, M && M.section, M && M.tab, document.querySelectorAll('dialog[open],[aria-modal="true"]').length, lk, ls, L, h].join('|'); } catch (e) { return ''; } }).catch(() => '');
  const NOOP_SKIP = /copy|download|print|share|speak|audio|play|listen|open in|link|qr|photo|image|zoom|fullscreen|export|backup|restore|next|prev|back|close|leave|cancel|done|skip|later|undo|redo|theme|dark|light|mute|volume|sound|music|voice|filter|sort|search|\ba:summon\b|\ba:kgsrgo\b|\ba:stk\b|\ba:weekidea\b|\ba:qconf\b|\ba:kgcdir\b|\ba:verdict\b|\ba:watch\b|\ba:kgnotesclear\b|\ba:syncpush\b|\ba:syncpull\b/i; // the sync-code form handler already runs pull(), so the next Load from cloud re-shows the same message; summon on an active boss, re-picking the same qconf choice and clearing already-empty note filters are idempotent; Start reviews / stickers / week idea / verdict only give companion-bubble or AI feedback (silent when muted or offline); Choose folder needs the OS directory picker; screen watch needs the OS screen picker (headless Chromium rejects getDisplayMedia with NotSupportedError and startWatch swallows the cancel); Save to cloud now offline re-shows the identical Sync failed line left by the earlier push from Create a sync code
  let steps = 0;
  for (const [sec, tab] of visits) {
    curFeature = `tab:${sec}/${tab}`; order.push(curFeature); hits[curFeature] = (hits[curFeature] || 0) + 1;
    await back(sec, tab); await p.waitForTimeout(80); await check(p, 'ayan', curFeature);
    for (let i = 0; i < per && steps < CLICKS; i++) {
      const cover = await p.evaluate(() => { const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2), main = document.getElementById('kg-main'); if (!el || !main || main.contains(el)) return ''; let o = el; while (o.parentElement && o.parentElement !== document.body) o = o.parentElement; return o.id || o.className || o.tagName; }).catch(() => '');
      const cs = await p.evaluate(candidates, cover ? 'body' : chance(0.2) ? 'body' : '#kg-main').catch(() => []); if (!cs.length) break;
      if (cover && chance(0.5)) {
        const res = await p.evaluate(() => { const at = document.elementFromPoint(innerWidth / 2, innerHeight / 2), main = document.getElementById('kg-main'); if (!at || (main && main.contains(at))) return ''; let o = at; while (o.parentElement && o.parentElement !== document.body) o = o.parentElement; const id = o.id || o.className || o.tagName; if (o.matches('#kg-news,#kg-one,#fy-pop,[role=dialog],[aria-modal=true]')) { const bs = [...o.querySelectorAll('button,[role=button],[data-kgnews]')].filter(b => { const r = b.getBoundingClientRect(); return !b.disabled && r.width > 0 && r.height > 0; }); const pb = bs.find(b => /^(got it|ok|okay|close|dismiss|later|no thanks|not now|done|thanks|continue|×|✕)/i.test((b.textContent || '').trim())) || bs[bs.length - 1]; if (pb) { pb.click(); return id + ' → ' + (pb.textContent || '').trim().slice(0, 24); } } return id + ' → Escape'; }).catch(() => '');
        order.push('overlay ' + (res || cover));
        await p.waitForTimeout(150);
        const still = await p.evaluate(() => { const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2), main = document.getElementById('kg-main'); return !!(el && main && !main.contains(el)); }).catch(() => false);
        if (!res || /→ Escape$/.test(res) || still) await p.keyboard.press('Escape').catch(() => {});
        await p.waitForTimeout(150); continue;
      }
      const fresh = cs.filter(c => !clicked.has(c.key + '|' + c.v) && !/^nav:|^a:tab$|Back to desk|sign out|Sign out|forget this device|Switch to Claire|kd-who/i.test(c.key + c.text));
      const c = fresh.length ? pick(fresh) : chance(0.3) ? pick(cs) : null; if (!c) break;
      clicked.set(c.key + '|' + c.v, 1); curFeature = c.key; hits[c.key] = (hits[c.key] || 0) + 1; order.push(`${sec}/${tab} ${c.key} "${c.text.slice(0, 30)}"`); steps++;
      const how = S.E === 'rushed' && chance(0.5) ? 'dbl' : S.E === 'keyboard' ? 'key' : phone && chance(0.6) ? 'tap' : 'click';
      const repeat = pressed.has(c.key); pressed.add(c.key);
      const noopEligible = c.key.startsWith('a:') && c.key !== 'a:tab' && !repeat && !NOOP_SKIP.test(c.key + ' ' + c.text);
      const pre = noopEligible ? await fpAt(p, `[data-rvid="${c.id}"]`) : { fp: '', skip: true };
      const beforeFP = pre.skip ? '' : pre.fp;
      const dPre = dialogs.length;
      const acted = await act(c, how); if (!acted) order.push('click did not land: ' + c.key); await p.waitForTimeout(S.E === 'rushed' ? 30 : 160);
      if (S.E === 'rushed' && chance(0.3)) { const other = pick(visits); await gotoTab(other[0], other[1]); await gotoTab(sec, tab); }
      if (S.E === 'interrupted' && chance(0.12)) { order.push('reload'); await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(600); await ctxA.clock.runFor(1000).catch(() => {}); await back(sec, tab); }
      if (S.E === 'interrupted' && chance(0.05)) { order.push('back button'); await p.goBack().catch(() => {}); await p.waitForTimeout(300); await back(sec, tab); }
      if (beforeFP && acted) { await p.waitForTimeout(150); let afterFP = await behaveFP(p); if (afterFP === beforeFP) { await p.waitForTimeout(800); afterFP = await behaveFP(p); } if (S.D === 'slow' && afterFP === beforeFP) { for (let k = 0; k < 24 && afterFP === beforeFP; k++) { await p.waitForTimeout(400); afterFP = await behaveFP(p); } } if (afterFP && afterFP === beforeFP && dialogs.length === dPre) { const f = bad('S3', 'noop', `action ${c.key} "${c.text}" changed nothing on ${sec}/${tab} (same text, DOM, tab, dialog state and storage)`); await evidence(p, f); } }
      await check(p, 'ayan', `${sec}/${tab} ${c.key}`);
      // forms on this page: fill and send one
      if (chance(0.5)) { const fs2 = await p.evaluate(fillForms, { hostile: S.E === 'hostile', text: S.E === 'hostile' ? HOSTILE : NORMAL, day, mark: MARK }).catch(() => []);
        if (fs2.length) { const unused = fs2.filter(x => !hits['form:' + x.name]); const f = unused.length ? pick(unused) : pick(fs2); curFeature = 'form:' + f.name; hits[curFeature] = (hits[curFeature] || 0) + 1; order.push(`${sec}/${tab} form ${f.name}`);
          const invalid = await p.evaluate(id => { const el = document.querySelector(`[data-rvform="${id}"]`); return !el || !!(el.checkValidity && !el.checkValidity()); }, f.id).catch(() => true);
          const fd0 = dialogs.length, dl0 = downloads, fBefore = (/search|filter|find|query|sort/i.test(f.name) || invalid) ? '' : await behaveFP(p);
          await p.evaluate(([id, twice]) => { const el = document.querySelector(`[data-rvform="${id}"]`); if (!el) return; const go = () => { try { el.requestSubmit(); } catch (e) { el.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); } }; go(); if (twice) go(); }, [f.id, S.E === 'rushed']).catch(() => {});
          await p.waitForTimeout(300);
          if (fBefore && hits[curFeature] === 1) { let fAfter = await behaveFP(p); if (fAfter === fBefore) { await p.waitForTimeout(800); fAfter = await behaveFP(p); } if (fAfter && fAfter === fBefore && dialogs.length === fd0 && downloads === dl0) { const fd = bad('S3', 'form-noop', `form ${f.name} submitted on ${sec}/${tab} changed nothing (no text, DOM, storage, tab or dialog change)`); await evidence(p, fd); } }
          await check(p, 'ayan', `${sec}/${tab} form ${f.name}`); } }
      if (chance(0.15)) await planRules(p, `${sec}/${tab} ${c.key}`);
      if (new URL(p.url()).pathname !== '/index.html' && new URL(p.url()).pathname !== '/') { const where = new URL(p.url()).pathname; curFeature = 'page:' + where; hits[curFeature] = (hits[curFeature] || 0) + 1; await check(p, 'ayan', 'on ' + where); await back(sec, tab); }
    }
  }
  // ---- crossing midnight with the page open ----
  if (S.midnight) { curFeature = 'midnight'; hits.midnight = 1; order.push('cross midnight');
    const before = await p.evaluate(() => window.MoonLab.today()).catch(() => '');
    const tNow = await p.evaluate(() => Date.now()), mid = new Date(tNow); const target = new Date(`${before}T23:58:00${off}`).getTime() + 864e5 * 0; // the evening of the study day
    if (target > tNow) await ctxA.clock.fastForward(target - tNow).catch(() => {}); await ctxA.clock.runFor(6 * 60 * 1000).catch(() => {}); // through 4 AM? no: just past midnight
    await ctxA.clock.fastForward(4.2 * 3600 * 1000).catch(() => {}); await ctxA.clock.runFor(30000).catch(() => {});
    const after = await p.evaluate(() => window.MoonLab.today()).catch(() => ''); if (after === before) bad('S2', 'midnight', `study day did not change after 4 AM with the page open (still ${before})`);
    const pin = await p.evaluate(() => { const n = window.KgDue ? window.KgDue.count() : -1; const t = document.body.innerText; const m = /🔁 (\d+) reviews? due/.exec(t); return { n, shown: m ? +m[1] : null }; }).catch(() => ({}));
    await gotoTab('today', 'today'); await p.waitForTimeout(6000); await ctxA.clock.runFor(6000).catch(() => {});
    const pin2 = await p.evaluate(() => { const n = window.KgDue ? window.KgDue.count() : -1; const t = document.body.innerText; const m = /🔁 (\d+) reviews? due/.exec(t); return { n, shown: m ? +m[1] : null }; }).catch(() => ({}));
    if (pin2.shown != null && pin2.shown !== pin2.n) bad('S2', 'midnight', `after the day changed the pinboard shows ${pin2.shown} due, the list has ${pin2.n}`);
    await check(p, 'ayan', 'after midnight'); await planRules(p, 'after midnight'); }


  // ---- Iroha's review block, scripted: ask, answer, grade with each verdict, undo; evidence only from confident/hesitant ----
  if (['normal', 'slow', 'conflict'].includes(S.D) && S.A !== 'empty') { curFeature = 'iroha.review'; hits[curFeature] = 1; order.push('Iroha review block');
    const ev = () => p.evaluate(() => { let st = {}; try { st = JSON.parse(localStorage.getItem('kg-cult-v1') || '{}'); } catch (e) {} const ws = window.MoonLab.L.ws; return { ev: (st.ev || []).filter(e => e.kind === 'review' || e.kind === 'guided').map(e => e.id), ws: ws ? { id: ws.id, qs: ws.qs.map(q => ({ id: q.id, v: q.v || '', sk: q.sk })) } : null }; }).catch(() => null);
    forceAI = { v: null, sent: [], ask: true };
    await p.evaluate(() => window.KgIroha && window.KgIroha.start('')).catch(e => bad('S2', 'iroha', 'start threw ' + e.message));
    for (let k = 0; k < 80; k++) { await p.waitForTimeout(250); const x = await ev(); if (x && x.ws && x.ws.qs.length) break; }
    let x0 = await ev();
    if (!x0 || !x0.ws) order.push('no review block opened (nothing due?)');
    else if (!x0.ws.qs.length) bad('S2', 'iroha', 'the review block opened but no question was asked after Iroha\'s reply');
    else for (const v of shuffle(['confident', 'hesitant', 'hinted', 'guess', 'wrong']).slice(0, 4)) {
      forceAI.v = v; const before = await ev(); const open = before.ws && before.ws.qs.find(q => !q.v); if (!open) break;
      // typed into Iroha's own chat box and sent with Enter, as a person does (programmatic messages never count as answers)
      const typeAnswer = () => p.evaluate(t => { if (window.__irohaOpen) try { window.__irohaOpen(); } catch (e) {} const el = document.getElementById('iroha-input'); if (!el) return false; el.value = t; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true })); return true; }, 'My answer: energy is conserved because no external work is done, so the final speed is sqrt(2gh).').catch(() => false);
      if (!(await typeAnswer())) { bad('S4', 'iroha', 'harness: Iroha chat box not found'); break; }
      if (S.E === 'rushed') { await p.waitForTimeout(30); await typeAnswer(); }
      for (let k = 0; k < 60; k++) { await p.waitForTimeout(250); const y = await ev(); if (y && y.ws && y.ws.qs.find(q => q.id === open.id && q.v)) break; }
      const after = await ev(); if (!after) break; const grew = after.ev.filter(id => !before.ev.includes(id));
      const q = after.ws && after.ws.qs.find(q => q.id === open.id); order.push(`graded ${v}: question ${q ? q.v || 'ungraded' : 'gone'}, evidence +${grew.length}`); if (process.env.RV_DUMP) order.push('chat: ' + await p.evaluate(() => { try { return JSON.stringify(JSON.parse(localStorage.getItem('iroha-chat') || '[]').slice(-2)).slice(0, 700); } catch (e) { return 'n/a'; } }) + ' ilog: ' + await p.evaluate(() => JSON.stringify((window.MoonLab.L.ilog || []).slice(-3)).slice(0, 600)));
      if (new Set(after.ev).size !== after.ev.length) bad('S1', 'evidence', 'the same evidence id appears twice after a grade');
      if (grew.length && !['confident', 'hesitant'].includes(v)) { const f = bad('S1', 'evidence', `a "${v}" answer created Gu evidence`); await evidence(p, f); }
      if (grew.length > 1) bad('S1', 'evidence', `one "${v}" grade created ${grew.length} evidence entries`);
      // undo the grade now and then: the evidence goes with it
      if (chance(0.5)) { const u = await p.evaluate(() => { const b = [...document.querySelectorAll('[data-ws="undo"]')].pop(); if (!b) return false; b.click(); return true; }).catch(() => false);
        if (u) { await p.waitForTimeout(400); const y = await ev(); order.push('undo the grade'); if (y && grew.some(id => y.ev.includes(id))) { const f = bad('S1', 'evidence', `Undo after a "${v}" grade left its evidence`); await evidence(p, f); } } }
    }
    forceAI = null;
    await check(p, 'ayan', 'after the review block');
  }
  // ---- end of run: reload keeps everything; export and import into a fresh profile give the same desk ----
  curFeature = 'reload'; order.push('reload at the end');
  const keyState = page => page.evaluate(() => { const L = window.MoonLab && window.MoonLab.L; if (!L) return null; const pickK = ['lectures', 'skills', 'attempts', 'cards', 'doubts', 'log', 'sched', 'syl', 'inbox', 'saved']; const o = {}; for (const k of pickK) o[k] = JSON.stringify(L[k] || null); o.cult = localStorage.getItem('kg-cult-v1') || ''; return o; }).catch(() => null);
  await ctxA.clock.runFor(3200).catch(() => {}); await p.waitForTimeout(150); const k1 = await keyState(p); await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(900); await ctxA.clock.runFor(3200).catch(() => {}); await p.waitForTimeout(150); const k2 = await keyState(p);
  if (k1 && k2) for (const k of Object.keys(k1)) if (k1[k] !== k2[k] && k !== 'log') { const f = bad('S1', 'reload', `${k} changed across a reload (${k1[k].length} → ${k2[k].length} chars)`); await evidence(p, f); }
  if (S.A !== 'corrupt' || corrupt !== 'kg-lab-v1') { curFeature = 'backup.roundtrip'; hits[curFeature] = 1; order.push('export then import into a fresh profile');
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }).catch(() => null), p.evaluate(() => window.MoonLab.fullBackup && window.MoonLab.fullBackup()).catch(e => bad('S2', 'backup', 'full backup threw ' + e.message))]);
    if (dl) { const txt = fs.readFileSync(await dl.path(), 'utf8'); const ctxF = await browser.newContext({ serviceWorkers: 'block', timezoneId: S.tz }); await ctxF.route('**/*', rt => route(rt, 'fresh')); await ctxF.clock.install({ time: await p.evaluate(() => Date.now()) });
      await ctxF.addInitScript(() => { try { localStorage.setItem('kd-who', 'ayan'); localStorage.setItem('kd-planner-ayan-off', '1'); } catch (e) {} });
      acceptAll = true; const pf = await ctxF.newPage(); watch(pf, 'fresh'); await pf.goto(A + '/index.html', { waitUntil: 'domcontentloaded' }); await pf.waitForTimeout(1200);
      const d0 = dialogs.length; await pf.evaluate(t => { window.__rvOldPage = 1; return window.MoonLab.fullRestore(new File([t], 'b.json', { type: 'application/json' })); }, txt).catch(e => bad('S2', 'backup', 'restore threw ' + e.message));
      await pf.waitForFunction(() => !window.__rvOldPage, null, { timeout: 10000 }).catch(() => {});
      await pf.waitForTimeout(1200); await pf.waitForLoadState().catch(() => {}); await ctxF.clock.runFor(3200).catch(() => {}); await pf.waitForTimeout(200);
      const abortMsg = dialogs.slice(d0).find(x => /nothing was changed|couldn't be made|integrity check|recovery copy|storage may be full/i.test(x));
      if (abortMsg && await pf.evaluate(() => !!window.__rvOldPage).catch(() => true)) bad('S2', 'backup', 'restore was refused on the fresh profile: ' + abortMsg.slice(0, 180));
      else { const k3 = await keyState(pf); if (k2 && k3) for (const k of Object.keys(k2)) if (k2[k] !== k3[k] && k !== 'log' && !(k === 'cult' && corrupt === 'kg-cult-v1')) bad('S1', 'backup', `${k} differs after export and import into a fresh profile (${k2[k].length} → ${k3[k].length} chars)`); }
      await ctxF.close(); acceptAll = false; } else bad('S2', 'backup', 'the full backup produced no download'); }

  // ---- the second Ayan device: sync save on one, load on the other; both reviewed in between ----
  curFeature = 'sync.merge'; hits[curFeature] = 1; order.push('second device: save, review, load');
  if (S.D !== 'offline') {
    const p2 = await open(ctxA2, 'ayan2', A2 + '/index.html');
    const code = 'rv-sync-' + S.n;
    const setCode = (page) => page.evaluate(c => { const M = window.MoonLab; if (M.FORMS.synccode) M.FORMS.synccode({ code: c }); else localStorage.setItem('kg-sync', JSON.stringify({ code: c })); }, code).catch(e => bad('S2', 'sync', 'set code threw ' + e.message));
    await setCode(p); await setCode(p2);
    const push = page => page.evaluate(async () => { const a = window.MoonLab.ACTIONS; const k = Object.keys(a).find(x => /^(syncsave|syncpush|kgsyncsave|syncup)$/.test(x)); if (k) { await a[k](document.createElement('button')); return k; } return ''; }).catch(e => 'threw ' + e.message);
    const pull = page => page.evaluate(async () => { const a = window.MoonLab.ACTIONS; const k = Object.keys(a).find(x => /^(syncload|syncpull|kgsyncload|syncdown)$/.test(x)); if (k) { await a[k](document.createElement('button')); return k; } return ''; }).catch(e => 'threw ' + e.message);
    acceptAll = true; const r1 = await push(p); if (!r1) bad('S4', 'sync', 'no sync save action found by name (harness)'); await p.waitForTimeout(1200);
    // device 2 loads, makes a card; device 1 makes another card and removes one; device 2 saves; device 1 loads
    await pull(p2); await p2.waitForTimeout(2500).catch(() => {}); await p2.waitForLoadState().catch(() => {});
    const mk = (page, id) => page.evaluate(id => { const M = window.MoonLab; M.L.cards.push({ id, ch: '', q: 'sync card ' + id, a: 'a', st: 0, due: M.add(M.today(), 1), n: 0 }); M.save(); }, id).catch(() => {});
    await mk(p2, 'rvsync-dev2'); await p2.evaluate(() => { window.MoonLab.L.cards = window.MoonLab.L.cards.filter(c => c.id !== 'cdseed1'); window.MoonLab.save(); }).catch(() => {});
    await mk(p, 'rvsync-dev1'); await ctxA.clock.runFor(2000).catch(() => {});
    if (S.D === 'conflict') await Promise.all([push(p2), push(p)]); else { await push(p2); }
    await p2.waitForTimeout(1500); const cloud = (() => { try { const v = sync.get(code); return v ? require('zlib').gunzipSync(Buffer.from(v, 'base64')).toString() : ''; } catch (e) { return ''; } })(); await pull(p); await p.waitForTimeout(2500); await p.waitForLoadState().catch(() => {}); await ctxA.clock.runFor(2000).catch(() => {});
    const got = await p.evaluate(() => (window.MoonLab.L.cards || []).map(c => c.id)).catch(() => []);
    if (got.length && !got.includes('rvsync-dev1')) bad('S1', 'sync', 'a card made on this device since the last sync was lost when the other device\'s copy was loaded');
    const myDev = await p.evaluate(() => localStorage.getItem('kg-device')).catch(() => ''), fromOther = cloud && !cloud.includes('"device":"' + myDev + '"');
    if (got.length && fromOther && cloud.includes('rvsync-dev2') && !got.includes('rvsync-dev2')) bad('S2', 'sync', 'the other device\'s new card was in the cloud copy but did not arrive with Load');
    await check(p, 'ayan', 'after sync load'); acceptAll = false;
  }

  // ---- Claire: her own desk never shows Ayan's study data, notes or chats ----
  curFeature = 'claire'; hits.claire = 1; order.push('Claire desk');
  const pc = await open(ctxC, 'claire', A + '/claire.html'); await pc.waitForTimeout(1500);
  { const cs = await pc.evaluate(candidates, 'body').catch(() => []); for (const c of shuffle(cs).slice(0, 40)) { curFeature = 'claire:' + c.key; hits[curFeature] = (hits[curFeature] || 0) + 1; await pc.click(`[data-rvid="${c.id}"]`, { timeout: 1200, force: true }).catch(() => {}); await pc.waitForTimeout(120);
      if (!/claire\.html/.test(pc.url())) { await pc.goto(A + '/claire.html').catch(() => {}); await pc.waitForTimeout(600); }
      if (chance(0.3)) { const fs2 = await pc.evaluate(fillForms, { hostile: S.E === 'hostile', text: S.E === 'hostile' ? HOSTILE : NORMAL, day, mark: 'CLAIREOWN' }).catch(() => []); if (fs2.length) await pc.evaluate(id => { const el = document.querySelector(`[data-rvform="${id}"]`); try { el && el.requestSubmit(); } catch (e) {} }, fs2[0].id).catch(() => {}); }
      await check(pc, 'claire', 'claire ' + c.key); } }
  const leak = await pc.evaluate(m => document.body.innerText.includes(m) || [...Array(localStorage.length).keys()].some(i => (localStorage.getItem(localStorage.key(i)) || '').includes(m)), MARK).catch(() => false);
  if (leak) bad('S1', 'privacy', "Ayan's private text shows on Claire's desk");
  // the room: what reached the server from Ayan's desk
  const roomTxt = JSON.stringify(room.server.room()); if (roomTxt.includes(MARK)) bad('S1', 'privacy', "Ayan's private text reached the room server");

  const all = Object.keys(hits), failed = all.filter(k => fail[k]);
  for (const c of [ctxA, ctxA2, ctxC]) await c.close().catch(() => {});
  return { n: S.n, seed: S.seed, scenario: { A: S.A, B: S.B, C: S.C.join('×'), D: S.D, E: S.E, tz: S.tz, midnight: S.midnight, special: S.B === 'special' ? S.special : '' }, features: all.length, failed: failed.length, failedList: failed.slice(0, 40), findings, order, dialogs: dialogs.slice(0, 40), secs: Math.round((Date.now() - t0) / 1000) };
}

module.exports = { pageCheck, planCheck, seedState, candidates, fillForms, scenario };
if (require.main === module) (async () => {
  await new Promise(ok => stat.listen(0, ok)); const PORT = stat.address().port;
  process.env.OLU_ORIGINS = `http://localhost:${PORT},http://127.0.0.1:${PORT}`; process.env.OLU_DATA = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'olu-rv-')), 'room.json');
  process.env.OLU_PAGE = `http://localhost:${PORT}/universe.html`;
  const PS = require(path.join(ROOT, 'tools', 'pavilion-server.cjs')), O = require(path.join(ROOT, 'universe', 'core.js'));
  const launchOpts = { proxy: { server: 'http://127.0.0.1:9', bypass: 'localhost,127.0.0.1' }, args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] };
  let browser = await chromium.launch(launchOpts);
  for (let n = FROM; n <= TO; n++) {
    if (!browser.isConnected()) { try { await browser.close(); } catch (e) {} browser = await chromium.launch(launchOpts); }
    const S = scenario(n);
    const data = { room: O.blank(), auth: { tokens: {}, invites: {} } }, server = PS.makeServer({ data, persist: false, tickMs: 2000 });
    await new Promise(ok => server.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${server.address().port}`;
    const room = { server, url, invite: role => PS.invite(server.room(), role, Date.now()) };
    let res; try { res = await run(browser, S, PORT, room); } catch (e) { res = { n, seed: S.seed, scenario: S, crashed: String(e.stack || e).slice(0, 600), findings: [] }; }
    server.closeAll();
    res.hv = 3;
    fs.appendFileSync(path.join(OUT, 'runs.jsonl'), JSON.stringify(res) + '\n');
    console.log(`run ${n} ${S.A}/${S.B}/${S.C.join('x')}/${S.D}/${S.E}/${S.tz}: ${res.features || 0} features, ${res.failed || 0} failed, ${res.findings.length} findings, ${res.secs || '?'} s${res.crashed ? ' CRASHED ' + res.crashed.split('\n')[0] : ''}`);
  }
  await browser.close(); stat.close();
})().catch(e => { console.error(e); process.exit(2); });
