'use strict';
// Our Little Universe phone screens (13 Dec 2026 phone layout pass): away screen, evening start, wheel, a game, the menu and chat, both people.
// Was: Our Little Universe on a phone (13 Dec 2026 reliability pass): both people on 375×667 touch screens, a fresh room server on a temporary
// folder, every game started in turn. Each screen is checked for sideways scroll, controls off screen and tap targets under 44 px, and a
// screenshot is saved for each. Synthetic data only; every request outside localhost is refused.
//   node tools/review-room-screens.cjs [--out=DIR] [--w=375] [--h=667] [--only=chess,drop4]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v == null ? '1' : v]));
const ROOT = path.join(__dirname, '..'), OUT = path.resolve(args.out || path.join(os.tmpdir(), 'kg-room-phone')), W = +args.w || 375, H = +args.h || 667;
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', css: 'text/css', mp3: 'audio/mpeg' };
const stat = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(''); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
function check() { // in the page
  const out = [], vis = el => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0; };
  if (document.documentElement.scrollWidth > innerWidth + 2) out.push(['S3', `page scrolls sideways (${document.documentElement.scrollWidth}px on ${innerWidth}px)`]);
  const small = [], off = [];
  for (const el of document.querySelectorAll('#main button, #main [role=button], #main a[href], #main select, #main input:not([type=hidden]), #sheet button')) { if (!vis(el) || el.closest('[hidden]')) continue; const r = el.getBoundingClientRect();
    const inScroller = (() => { for (let a = el.parentElement; a; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if ((o === 'auto' || o === 'scroll') && a.scrollWidth > a.clientWidth + 1) return true; } return false; })();
    if ((r.right > innerWidth + 1 || r.left < -1) && !inScroller) off.push((el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 24));
    if ((r.width < 44 || r.height < 44) && !el.closest('.chips') && el.tagName !== 'INPUT') small.push((el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 20) + ` ${Math.round(r.width)}×${Math.round(r.height)}`); }
  if (off.length) out.push(['S3', `${off.length} control(s) run off the side: ${off.slice(0, 3).join(', ')}`]);
  if (small.length) out.push(['S4', `${small.length} tap target(s) under 44 px: ${small.slice(0, 4).join(', ')}`]);
  const t = document.body.innerText; for (const re of [/\bundefined\b/, /\bNaN\b/, /\[object Object\]/]) if (re.test(t)) out.push(['S2', 'shows ' + re.source]);
  return out;
}
(async () => {
  await new Promise(ok => stat.listen(0, '127.0.0.1', ok)); const PORT = stat.address().port, PAGE = `http://127.0.0.1:${PORT}`;
  process.env.OLU_DATA = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'olu-screens-')), 'room.json'); process.env.OLU_ORIGINS = `${PAGE},http://localhost:${PORT}`; process.env.OLU_PAGE = PAGE + '/universe.html';
  const PS = require('./pavilion-server.cjs'), O = require('../universe/core.js');
  const data = { room: O.blank(), auth: { tokens: {}, invites: {} } }, server = PS.makeServer({ data, persist: false, tickMs: 2000 });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok)); const RS = `http://127.0.0.1:${server.address().port}`;
  const post = async (p, tok, b) => { const r = await fetch(RS + p, { method: 'POST', headers: Object.assign({ 'content-type': 'application/json' }, tok ? { authorization: 'Bearer ' + tok } : {}), body: JSON.stringify(b) }); return { code: r.status, j: await r.json().catch(() => ({})) }; };
  const tok = {}; for (const m of ['ayan', 'partner']) tok[m] = (await post('/api/claim', null, { code: PS.invite(server.room(), m, Date.now()), as: m })).j.token;
  let k = 0; const act = (m, a) => post('/api/act', tok[m], { act: Object.assign({ id: 'sc' + (k++) + '-' + Date.now() }, a) });
  const browser = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: 'localhost,127.0.0.1' }, args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] }), pages = {}, findings = [];
  const open = async m => { const c = await browser.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: +args.dpr || 1, serviceWorkers: 'block' });
    await c.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => findings.push(['S1', m, 'page', 'uncaught ' + e.message])); p.on('dialog', d => d.dismiss().catch(() => {}));
    await p.goto(PAGE + '/__blank'); await p.evaluate(([s, t, m]) => localStorage.setItem('kg-universe-v1', JSON.stringify({ mid: m, server: s, token: t })), [RS, tok[m], m]);
    await p.goto(PAGE + '/universe.html?arrive=1', { waitUntil: 'domcontentloaded' }); pages[m] = p; };
  const shot = async (name, who = ['ayan', 'partner']) => { for (const m of who) { const p = pages[m]; if (!p) continue; await p.waitForTimeout(800); await p.screenshot({ path: path.join(OUT, `${name}-${m}.png`) }).catch(() => {});
      for (const [sev, msg] of await p.evaluate(check).catch(() => [])) findings.push([sev, m, name, msg]); } };
  await open('ayan'); await new Promise(r => setTimeout(r, 3000)); await act('ayan', { type: 'tour.leave' }).catch(() => {}); await act('ayan', { type: 'tour.later' }).catch(() => {});
  await shot('first-alone', ['ayan']);
  await open('partner'); await new Promise(r => setTimeout(r, 3000)); await act('partner', { type: 'tour.leave' }).catch(() => {}); await act('partner', { type: 'tour.later' }).catch(() => {});
  await pages.partner.close(); await new Promise(r => setTimeout(r, 2500)); await shot('away', ['ayan']);
  await open('partner'); await new Promise(r => setTimeout(r, 3000)); await shot('together');
  await act('ayan', { type: 'night.begin', target: 3 }); await shot('wheel'); if (args.debug) console.log(await pages.ayan.evaluate(() => `page ${document.documentElement.scrollWidth}px wide on ${innerWidth}px`));
  await act('ayan', { type: 'round.start', game: 'question' }); await shot('game-question');
  await act('ayan', { type: 'round.abandon' }); await act('ayan', { type: 'round.start', game: 'fib' }); await shot('game-fib');
  await act('ayan', { type: 'round.abandon' });
  for (const m of ['ayan', 'partner']) await pages[m].evaluate(() => { const b = document.querySelector('#menubtn'); if (b) b.click(); }).catch(() => {}); await shot('menu');
  for (const m of ['ayan', 'partner']) await pages[m].evaluate(() => { const d = document.querySelector('#sheet'); if (d && d.open) d.close(); const b = document.querySelector('#chatbtn'); if (b) b.click(); }).catch(() => {}); await shot('chat');
  await browser.close(); server.closeAll(); stat.close();
  console.log(`room screens ${W}×${H}: ${findings.length} findings`); for (const f of findings) console.log('  ' + f.join(' · '));
})().catch(e => { console.error(e); process.exit(2); });
