'use strict';
// Chess in Our Little Universe, played by tapping in two real browser pages (ayan = White, partner = Black) on a fresh room server
// with a temporary folder. Synthetic data only; every request outside localhost is refused.
//   node tools/play-room-chess.cjs [--w=390] [--h=844] [--out=DIR] [--moves=e2e4,e7e5,...] [--pick=g1] [--starter=partner]
// Each move is two taps (piece, then a marked square); a fifth letter picks the promotion piece. --pick taps one more square and saves *-pick.png.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v == null ? '1' : v]));
const ROOT = path.join(__dirname, '..'), OUT = path.resolve(args.out || path.join(os.tmpdir(), 'kg-room-chess')), W = +args.w || 390, H = +args.h || 844;
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', css: 'text/css', mp3: 'audio/mpeg' };
const stat = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(''); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(ok => stat.listen(0, '127.0.0.1', ok)); const PORT = stat.address().port, PAGE = `http://127.0.0.1:${PORT}`;
  process.env.OLU_DATA = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'olu-chess-')), 'room.json'); process.env.OLU_ORIGINS = `${PAGE},http://localhost:${PORT}`; process.env.OLU_PAGE = PAGE + '/universe.html';
  const PS = require('./pavilion-server.cjs'), O = require('../universe/core.js');
  const data = { room: O.blank(), auth: { tokens: {}, invites: {} } }, server = PS.makeServer({ data, persist: false, tickMs: 2000 });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok)); const RS = `http://127.0.0.1:${server.address().port}`;
  const post = async (p, tok, b) => { const r = await fetch(RS + p, { method: 'POST', headers: Object.assign({ 'content-type': 'application/json' }, tok ? { authorization: 'Bearer ' + tok } : {}), body: JSON.stringify(b) }); return { code: r.status, j: await r.json().catch(() => ({})) }; };
  const tok = {}; for (const m of ['ayan', 'partner']) tok[m] = (await post('/api/claim', null, { code: PS.invite(server.room(), m, Date.now()), as: m })).j.token;
  let k = 0; const act = (m, a) => post('/api/act', tok[m], { act: Object.assign({ id: 'ch' + (k++) + '-' + Date.now() }, a) });
  const browser = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9', bypass: 'localhost,127.0.0.1' }, args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] }), pages = {}, problems = [];
  for (const m of ['ayan', 'partner']) { const c = await browser.newContext({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: W < 700, serviceWorkers: 'block' });
    await c.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => problems.push(m + ' page error: ' + e.message)); p.on('dialog', d => d.dismiss().catch(() => {}));
    p.on('console', msg => { if (msg.type() === 'error') problems.push(m + ' console: ' + msg.text().slice(0, 200)); });
    await p.goto(PAGE + '/__blank'); await p.evaluate(([s, t, m]) => localStorage.setItem('kg-universe-v1', JSON.stringify({ mid: m, server: s, token: t })), [RS, tok[m], m]);
    await p.goto(PAGE + '/universe.html?arrive=1', { waitUntil: 'domcontentloaded' }); pages[m] = p; }
  await new Promise(r => setTimeout(r, 3500));
  for (const m of ['ayan', 'partner']) { await act(m, { type: 'tour.leave' }).catch(() => {}); await act(m, { type: 'tour.later' }).catch(() => {}); }
  const STARTER = args.starter === 'partner' ? 'partner' : 'ayan'; const st = await act(STARTER, { type: 'round.start', game: 'chess' }); if (st.code !== 200) throw new Error('start: ' + JSON.stringify(st.j));

  const shot = n => Promise.all(['ayan', 'partner'].map(m => pages[m].screenshot({ path: path.join(OUT, `${m}-${n}.png`) }).catch(() => {})));
  await pages.ayan.waitForTimeout(1500);
  for (const [m, who] of [['ayan', 'kaguya'], ['partner', 'iroha']]) { const b = pages[m].locator(`#table [data-do="helper"][data-who="${who}"]`); if (!(await b.count())) { problems.push(m + ': no helper button'); continue; } await b.first().click(); await pages[m].waitForTimeout(1200); }
  await shot('after-helpers');
  const moves = (args.moves || 'e2e4,e7e5,g1f3,b8c6,f1c4,g8f6,e1g1').split(',');
  let ok = 0; const plyCount = () => { const R0 = server.room().room.round; return R0 && R0.data && R0.data.plies ? R0.data.plies.length : -1; };
  for (let i = 0; i < moves.length; i++) { const RR = server.room().room.round || { A: 'ayan', B: 'partner' }, m = i % 2 ? RR.B : RR.A, p = pages[m], mv = moves[i], from = mv.slice(0, 2), to = mv.slice(2, 4), promo = mv[4];
    const sq = s => p.locator(`#table [data-chesssq="${s}"]`), n0 = plyCount();
    try { await sq(from).click({ timeout: 4000 }); await p.waitForTimeout(150);
      const marked = await p.evaluate(s => { const t = document.querySelector(`#table [data-chesssq="${s}"]`); return !!(t && t.classList.contains('target')); }, to);
      if (!marked) problems.push(`${mv}: ${to} not marked after tapping ${from}`);
      await sq(to).click({ timeout: 4000 });
      if (promo) { await p.locator(`#table [data-chesspromo="${promo}"]`).click({ timeout: 3000 }); }
    } catch (e) { problems.push(`${mv}: tap failed: ${e.message.split('\n')[0]}`); await shot('stuck-' + i); break; }
    for (let t = 0; t < 40 && plyCount() === n0; t++) await p.waitForTimeout(100);
    if (plyCount() === n0) { problems.push(`${mv}: tapping ${from} then ${to} did not make the move`); await shot('stuck-' + i); break; }
    ok++; if (i === 2) await shot('mid'); }
  const R1 = server.room().room.round || null; const LR = server.room().room.lastRound; if (R1) console.log('result:', R1.step, R1.data.result || '', (R1.data.plies || []).map(x => x.san).join(' '));
  if (args.pick) { const RR = server.room().room.round || { A: 'ayan', B: 'partner' }, m = moves.length % 2 ? RR.B : RR.A; await pages[m].locator(`#table [data-chesssq="${args.pick}"]`).click().catch(() => {}); await pages[m].waitForTimeout(300); await shot('pick'); }
  await shot('end');
  console.log(JSON.stringify({ W, H, ok, of: moves.length, problems }, null, 1));
  await browser.close(); server.closeAll(); stat.close();
})().catch(e => { console.error(e); process.exit(2); });
