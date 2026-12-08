// The two desks together: presence, shared study, and Claire's plan only as she allows (universe/desk.js and the servers)
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const DK = require('../universe/desk.js'), C = require('../claire/core.js');
const root = path.join(__dirname, '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), claire = fs.readFileSync(path.join(root, 'claire.html'), 'utf8');

test('presence: each sees only "here" and "studying" about the other, and hiding turns it off', () => {
  const D = DK.blank(), t = 1e12;
  DK.apply(D, 'ayan', { op: 'beat', studying: true, subject: 'Maths', minutes: 99 }, t);
  const v = DK.view(D, 'partner', t + 1000);
  assert.deepEqual(v.other, { here: true, studying: true });
  assert.ok(!JSON.stringify(v).includes('Maths') && !JSON.stringify(D).includes('Maths'), 'nothing else is kept or sent');
  assert.equal(DK.view(D, 'partner', t + DK.HERE_MS + 1).other.here, false, 'a desk that stops checking in is gone');
  DK.apply(D, 'ayan', { op: 'beat', studying: true, hide: true }, t + 2000);
  assert.deepEqual(DK.view(D, 'partner', t + 3000).other, { here: false, studying: false });
  assert.throws(() => DK.apply(D, 'someone', { op: 'beat' }, t), /not a member/);
});

test('shared study: invite, join, a shared synchronized clock, finish together, and expiry', () => {
  const D = DK.blank(), t = 1e12;
  DK.apply(D, 'partner', { op: 'invite', mode: 'sync', minutes: 60, work: 25, rest: 5 }, t);
  assert.throws(() => DK.apply(D, 'ayan', { op: 'invite', mode: 'quiet' }, t), /already an invitation/);
  DK.apply(D, 'ayan', { op: 'join', sid: D.together && D.together.sid }, t + 60000);
  const T = DK.view(D, 'ayan', t + 60000).together;
  assert.equal(T.start, t + 60000);
  assert.deepEqual(DK.phase(T, T.start + 10 * 60000), { work: true, round: 1, left: 15 * 60000 });
  assert.deepEqual(DK.phase(T, T.start + 27 * 60000), { work: false, round: 1, left: 3 * 60000 });
  assert.deepEqual(DK.phase(T, T.start + 61 * 60000), { over: true });
  DK.apply(D, 'ayan', { op: 'leave', sid: D.together && D.together.sid }, t + 2 * 60000);
  assert.ok(D.together.ended);
  // finish together ends only when both have finished
  DK.apply(D, 'ayan', { op: 'invite', mode: 'finish', minutes: 90 }, t + 3 * 60000);
  DK.apply(D, 'partner', { op: 'join', sid: D.together && D.together.sid }, t + 4 * 60000);
  DK.apply(D, 'partner', { op: 'done', sid: D.together && D.together.sid }, t + 5 * 60000); assert.ok(!D.together.ended);
  DK.apply(D, 'ayan', { op: 'done', sid: D.together && D.together.sid }, t + 6 * 60000); assert.ok(D.together.ended);
  // an unanswered invitation clears itself after half an hour
  DK.apply(D, 'partner', { op: 'invite', mode: 'quiet' }, t + 20 * 60000);
  DK.apply(D, 'ayan', { op: 'beat' }, t + 51 * 60000); assert.equal(D.together, null);
  assert.match(DK.ui(DK.view(D, 'partner', t), { name: 'Ayan', btn: 'b', pri: 'p', small: 's' }, t), /Invite: Synchronized/);
});

test('Claire\'s plan reaches Ayan only as she allows; Ayan\'s order needs "can change it" and an unlocked plan', () => {
  const D = DK.blank(), t = 1e12, blocks = [{ id: 'a', t: 'Essay', from: 600, to: 625 }, { rest: true, from: 625, to: 630 }, { id: 'b', t: 'Practical', from: 630, to: 655 }];
  DK.apply(D, 'partner', { op: 'plan', perm: 'none', blocks }, t);
  assert.deepEqual(DK.view(D, 'ayan', t).plan, { perm: 'none' });
  assert.ok(!JSON.stringify(D).includes('Essay'), 'not even stored when she isn\'t sharing');
  assert.throws(() => DK.apply(D, 'ayan', { op: 'suggest', text: 'hi' }, t), /isn't sharing/);
  assert.throws(() => DK.apply(D, 'ayan', { op: 'plan', perm: 'edit', blocks }, t), /Only Claire/);

  DK.apply(D, 'partner', { op: 'plan', perm: 'suggest', blocks }, t);
  assert.equal(DK.view(D, 'ayan', t).plan.blocks[0].t, 'Essay');
  assert.throws(() => DK.apply(D, 'ayan', { op: 'suggest', text: 'swap', order: ['b', 'a'] }, t), /suggestions only/);
  DK.apply(D, 'ayan', { op: 'suggest', text: 'Practical first? It\'s due sooner.' }, t);
  assert.equal(DK.view(D, 'partner', t).notes.length, 1);
  assert.throws(() => DK.apply(D, 'partner', { op: 'suggest', text: 'x' }, t), /Only Ayan/);
  DK.apply(D, 'partner', { op: 'seen', n: 1, ok: false }, t);
  assert.equal(DK.view(D, 'partner', t).notes.length, 0); assert.equal(DK.view(D, 'ayan', t).notes[0].status, 'dismissed');

  DK.apply(D, 'partner', { op: 'plan', perm: 'edit', lock: true, blocks }, t);
  assert.throws(() => DK.apply(D, 'ayan', { op: 'suggest', order: ['b', 'a'] }, t), /locked/);
  DK.apply(D, 'partner', { op: 'plan', perm: 'edit', lock: false, blocks }, t);
  DK.apply(D, 'ayan', { op: 'suggest', order: ['b', 'zzz', 'a'] }, t);
  assert.deepEqual(DK.view(D, 'partner', t).notes[0].order, ['b', 'a'], 'only her own task ids');
  // her planner follows an accepted order, and keeps it through later re-plans
  const S = { routine: { start: 600, end: 720, mode: 'pomodoro' }, todos: [{ id: 'a', t: 'Essay', size: 1, due: '2026-12-08' }, { id: 'b', t: 'Practical', size: 1, due: '2026-12-20' }] };
  const p = C.planDay(S, 600, { order: ['b', 'a'], today: '2026-12-07' });
  assert.equal(p.blocks[0].id, 'b'); assert.deepEqual(p.order, ['b', 'a']);
  assert.equal(C.planDay(S, 600, { today: '2026-12-07' }).blocks[0].id, 'a', 'without it, due first');
});

test('both servers answer /api/desk for signed-in members only', async () => {
  const { default: worker, Room } = await import('../worker/pavilion-worker.mjs');
  const mem = new Map(); const state = { storage: { get: async k => mem.has(k) ? structuredClone(mem.get(k)) : undefined, put: async (k, v) => { mem.set(k, structuredClone(v)); }, setAlarm: async () => {} } };
  const env0 = { ADMIN_KEY: 'a-long-test-admin-phrase-0123', OLU_ORIGINS: 'https://example.test', OLU_PAGE: 'https://example.test/universe.html' };
  const room = new Room(state, env0), env = Object.assign({}, env0, { ROOM: { idFromName: n => n, get: () => ({ fetch: req => room.fetch(req) }) } });
  const H = (o = {}) => ({ 'content-type': 'application/json', origin: 'https://example.test', ...o });
  const call = async (p, init = {}) => { const r = await worker.fetch(new Request('https://room.example.workers.dev' + p, init), env); return { r, j: await r.json() }; };
  const inv = async role => (await call('/api/admin/invite', { method: 'POST', headers: H({ 'x-admin-key': env0.ADMIN_KEY }), body: JSON.stringify({ role }) })).j.link.split('#join=')[1].split('@')[0];
  const tok = async role => (await call('/api/claim', { method: 'POST', headers: H(), body: JSON.stringify({ code: await inv(role) }) })).j.token;
  const a = await tok('ayan'), c = await tok('partner');
  assert.equal((await call('/api/desk', { headers: H() })).r.status, 401);
  await call('/api/desk', { method: 'POST', headers: H({ authorization: 'Bearer ' + a }), body: JSON.stringify({ op: 'beat', studying: true }) });
  const v = await call('/api/desk', { headers: H({ authorization: 'Bearer ' + c }) });
  assert.equal(v.r.status, 200); assert.deepEqual(v.j.other, { here: true, studying: true }); assert.equal(v.r.headers.get('access-control-allow-origin'), 'https://example.test');
  assert.equal((await call('/api/desk', { method: 'POST', headers: H({ authorization: 'Bearer ' + a }), body: JSON.stringify({ op: 'plan', perm: 'edit' }) })).r.status, 403);
  // the local test server has the same route
  assert.match(fs.readFileSync(path.join(root, 'tools', 'pavilion-server.cjs'), 'utf8'), /u\.pathname === '\/api\/desk'[\s\S]*DK\.apply\(d\.desk, mid,[\s\S]*DK\.view\(d\.desk, mid, now\)/);
});

test('the pages: the lamp lights for the other person, and Ayan\'s desk sends only yes/no about studying', () => {
  const g = claire.match(/cd-glow\$\{[^\n]*?pct\((\d+), (\d+), (\d+), (\d+)\)/);
  const [x, y, w, h] = g.slice(1).map(Number);
  assert.ok(x < 1652 && x + w > 1652 && y < 700 && y + h > 700, 'covers the oil lamp on Claire\'s desk');
  const d = claire.match(/cd-glow[^\n]*: pct\((\d+), (\d+), (\d+), (\d+)\)/).slice(1).map(Number);
  assert.ok(d[0] < 1324 && d[0] + d[2] > 1324 && d[1] < 590 && d[1] + d[3] > 590, 'covers the lamp in the day painting');
  assert.match(index, /lp\.setAttribute\('class', 'kdl-lamp' \+ \(V\.other\.studying \? ' on studying' : V\.other\.here \? ' on' : ''\)\)/);
  assert.match(index, /const fl = document\.querySelector\('#kg-scene \.kq-flame'\)/, 'the glow sits on the painted lantern');
  assert.doesNotMatch(index, /#kdl-pill i\.here/, 'no separate online dot');
  assert.match(claire, /companion: 'none'[ ,]/, 'her plan is private until she shares it');
  const s = index.match(/<script id="kd-desk-link-script">([\s\S]*?)<\/script>/)[1];
  assert.match(s, /c\.mid === 'ayan'/);
  assert.match(s, /op: 'beat', studying: studying\(\) \}/); assert.match(s, /op: 'hide', on: !hide\(\)/);
  assert.match(s, /return !!\(a && a\.running\)/);
  assert.ok(index.indexOf('src="universe/desk.js"') < index.indexOf('id="kd-desk-link-script"'));
});
