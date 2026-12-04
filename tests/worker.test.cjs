// Our Little Universe on Cloudflare: the Worker and its Durable Object, run in Node with an in-memory storage stand-in.
const test = require('node:test'), assert = require('node:assert/strict');

function harness() {
  const mem = new Map(); let alarm = null;
  const state = { storage: { get: async k => mem.has(k) ? structuredClone(mem.get(k)) : undefined, put: async (k, v) => { mem.set(k, structuredClone(v)); }, setAlarm: async t => { alarm = t; } } };
  const env = { ADMIN_KEY: 'a-long-test-admin-phrase-0123', OLU_ORIGINS: 'https://example.test', OLU_PAGE: 'https://example.test/universe.html' };
  return { mem, state, env, get alarm() { return alarm; } };
}
const H = (o = {}) => ({ 'content-type': 'application/json', origin: 'https://example.test', ...o });
const call = async (w, env, path, init = {}) => { const r = await w.fetch(new Request('https://room.example.workers.dev' + path, init), env); const t = r.headers.get('content-type') || ''; return { r, j: t.includes('json') ? await r.json() : null }; };

test('Worker room: invitations, claims, private views, idempotent actions, live view, revocation', async () => {
  const { default: worker, Room } = await import('../worker/pavilion-worker.mjs');
  const h = harness(); const room = new Room(h.state, h.env);
  const env = Object.assign({}, h.env, { ROOM: { idFromName: n => n, get: () => ({ fetch: req => room.fetch(req) }) } });

  assert.equal((await call(worker, env, '/api/admin/invite', { method: 'POST', headers: H({ 'x-admin-key': 'wrong-key-wrong-key' }), body: '{"role":"ayan"}' })).r.status, 403);
  const inv = async role => (await call(worker, env, '/api/admin/invite', { method: 'POST', headers: H({ 'x-admin-key': h.env.ADMIN_KEY }), body: JSON.stringify({ role }) })).j.link;
  const la = await inv('ayan'), lp = await inv('partner');
  assert.match(la, /^https:\/\/example\.test\/universe\.html#join=[\w-]+@https%3A%2F%2Froom\.example\.workers\.dev$/);
  const code = l => l.split('#join=')[1].split('@')[0];
  const a = await call(worker, env, '/api/claim', { method: 'POST', headers: H(), body: JSON.stringify({ code: code(la), name: 'Ayan' }) });
  assert.equal(a.r.status, 200); assert.equal(a.r.headers.get('access-control-allow-origin'), 'https://example.test');
  assert.equal((await call(worker, env, '/api/claim', { method: 'POST', headers: H(), body: JSON.stringify({ code: code(la) }) })).r.status, 403, 'an invitation works once');
  const p = await call(worker, env, '/api/claim', { method: 'POST', headers: H(), body: JSON.stringify({ code: code(lp), name: 'Moon' }) });
  assert.ok(!JSON.stringify([...h.mem.values()]).includes(a.j.token), 'tokens are stored only as hashes');

  // one shared link asks "Ayan or Claire?" and signs in any number of devices; a personal link refuses the other name
  const ls = await inv('either'), cs = code(ls), claimAs = as => call(worker, env, '/api/claim', { method: 'POST', headers: H(), body: JSON.stringify({ code: cs, as }) });
  assert.equal((await claimAs()).r.status, 403, 'a shared link needs a choice');
  const c1 = await claimAs('partner'), c2 = await claimAs('partner'), c3 = await claimAs('ayan');
  assert.deepEqual([c1.j.mid, c2.j.mid, c3.j.mid], ['partner', 'partner', 'ayan']); assert.notEqual(c1.j.token, c2.j.token);
  assert.equal((await call(worker, env, '/api/view', { headers: H({ authorization: 'Bearer ' + c2.j.token }) })).j.members.partner.name, 'Claire');
  const lx = await inv('ayan'); const wrong = await call(worker, env, '/api/claim', { method: 'POST', headers: H(), body: JSON.stringify({ code: code(lx), as: 'partner' }) });
  assert.equal(wrong.r.status, 403); assert.match(wrong.j.err, /for Ayan/);
  await call(worker, env, '/api/admin/revoke', { method: 'POST', headers: H({ 'x-admin-key': h.env.ADMIN_KEY }), body: '{"role":"either"}' });
  assert.equal((await claimAs('ayan')).r.status, 403, 'a cancelled shared link stops working');

  // her phone opens the live view; his presence and her note arrive through it
  const ev = await call(worker, env, '/api/events?t=' + encodeURIComponent(p.j.token)); assert.equal(ev.r.headers.get('content-type'), 'text/event-stream');
  const rd = ev.r.body.getReader(), dec = new TextDecoder(); const first = dec.decode((await rd.read()).value); assert.match(first, /^event: view/);
  assert.ok(h.alarm > Date.now(), 'an alarm keeps grace periods and lanterns moving');
  const act = { id: 'n1', type: 'note', text: 'hello from the cloud' }, auth = t => H({ authorization: 'Bearer ' + t });
  await call(worker, env, '/api/act', { method: 'POST', headers: auth(p.j.token), body: JSON.stringify({ act }) });
  const again = await call(worker, env, '/api/act', { method: 'POST', headers: auth(p.j.token), body: JSON.stringify({ act }) }); assert.equal(again.j.dup, true);
  const av = (await call(worker, env, '/api/view', { headers: auth(a.j.token) })).j; assert.equal(av.notes.length, 1); assert.equal(av.notes[0].folded, true); assert.equal(av.notes[0].text, undefined);
  assert.match(dec.decode((await rd.read()).value), /event: view/);
  assert.equal((await call(worker, env, '/api/act', { method: 'POST', headers: auth(p.j.token), body: JSON.stringify({ act: { id: 'x', type: 'gu.publish', earned: [] } }) })).r.status, 409);

  // the room survives the object restarting (fresh instance, same storage)
  const room2 = new Room(h.state, h.env); const v2 = await room2.fetch(new Request('https://r/api/view', { headers: auth(a.j.token) })); assert.equal((await v2.json()).notes.length, 1);
  // no stream survives a restart, so nobody stays "here" forever
  assert.ok(h.mem.get('d').room.pres.partner.on > 0); assert.equal(room2.d.room.pres.partner.on, 0, 'a restart counts everyone out');
  // a phone that vanishes (a failed write) is counted out once
  const gone = { mid: 'partner', w: { write: () => Promise.reject(new Error('gone')), close() {} } }; room.d.room.pres.partner.on = 1; room.streams.add(gone);
  room.push(); await new Promise(r => setTimeout(r, 10)); assert.equal(room.streams.has(gone), false); assert.equal(room.d.room.pres.partner.on, 0);

  // a malformed action is refused (dropped by the page), not retried forever
  assert.equal((await call(worker, env, '/api/act', { method: 'POST', headers: auth(a.j.token), body: '{"act":{"type":"note"}}' })).r.status, 400);
  assert.equal((await call(worker, env, '/api/act', { method: 'POST', headers: auth(a.j.token), body: 'not json' })).r.status, 400);

  // leaving or signing out on one device leaves her other device in the room
  const phone = c1.j.token, laptop = c2.j.token, evL = await call(worker, env, '/api/events?t=' + encodeURIComponent(laptop)); evL.r.body.getReader();
  const evP = await call(worker, env, '/api/events?t=' + encodeURIComponent(phone)); evP.r.body.getReader();
  await call(worker, env, '/api/leave', { method: 'POST', headers: auth(phone) }); assert.equal(room.d.room.pres.partner.gone, null, 'one device leaving does not mark her gone');
  await call(worker, env, '/api/signout', { method: 'POST', headers: auth(phone) });
  assert.equal((await call(worker, env, '/api/view', { headers: auth(phone) })).r.status, 401, 'a signed-out device loses its token');
  assert.equal((await call(worker, env, '/api/view', { headers: auth(laptop) })).r.status, 200, 'her other device stays signed in');
  assert.equal(room.d.room.pres.partner.gone, null); assert.ok([...room.streams].some(s => s.mid === 'partner'));

  const ev2 = await call(worker, env, '/api/events?t=' + encodeURIComponent(p.j.token)); ev2.r.body.getReader();
  const shared = code(await inv('either'));
  await call(worker, env, '/api/admin/revoke', { method: 'POST', headers: H({ 'x-admin-key': h.env.ADMIN_KEY }), body: '{"role":"partner"}' });
  assert.equal([...room.streams].filter(s => s.mid === 'partner').length, 0); assert.equal(room.d.room.pres.partner.on, 0, 'a revoked person is counted out');
  assert.equal(require('../universe/core.js').viewFor(room.d.room, 'ayan', Date.now()).here.partner.here, false, 'with no grace minute');
  assert.equal((await call(worker, env, '/api/claim', { method: 'POST', headers: H(), body: JSON.stringify({ code: shared, as: 'partner' }) })).r.status, 403, 'revoking a person cancels shared links too');
  assert.equal((await call(worker, env, '/api/view', { headers: auth(p.j.token) })).r.status, 401, 'a revoked phone is signed out');
  assert.equal((await call(worker, env, '/api/view', { headers: auth(a.j.token) })).r.status, 200);
});
