const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const DK = require('../universe/desk.js');
// 9 Dec 2026, Ayan approved server changes: versioned settings, ordered plans, required session ids, unread suggestions kept,
// sanitised errors, the token in a URL only for the event stream.
const t = 1e12, B = [{ id: 'a', t: 'A', from: 600, to: 625 }];
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');

test('an older sharing choice arriving late never replaces a newer one', () => {
  const D = DK.blank();
  DK.apply(D, 'partner', { op: 'plan', perm: 'none', permAt: t + 100 }, t + 100);          // the laptop: "Can't see it"
  DK.apply(D, 'partner', { op: 'plan', perm: 'edit', permAt: t + 50, d: '2026-12-09', blocks: B }, t + 200); // the phone's older "edit"
  assert.equal(D.plan.perm, 'none'); assert.deepEqual(DK.view(D, 'ayan', t + 201).plan, { perm: 'none' });
  DK.apply(D, 'partner', { op: 'plan', perm: 'suggest', permAt: t + 300, d: '2026-12-09', blocks: B }, t + 300);
  assert.equal(D.plan.perm, 'suggest', 'a newer choice wins');
});

test('hiding is versioned per person; an old device\'s leftover flag (at 0) never overrides a later choice', () => {
  const D = DK.blank();
  DK.apply(D, 'ayan', { op: 'hide', on: false, at: t + 10 }, t + 10);
  DK.apply(D, 'ayan', { op: 'hide', on: true, at: 0 }, t + 20);
  assert.equal(D.hide.ayan, false);
  DK.apply(D, 'ayan', { op: 'hide', on: true, at: t + 30 }, t + 30); assert.equal(D.hide.ayan, true);
});

test('plans arrive in order: an earlier plan or day never replaces a newer one', () => {
  const D = DK.blank();
  DK.apply(D, 'partner', { op: 'plan', perm: 'edit', d: '2026-12-09', at: t + 100, blocks: [{ id: 'new', t: 'New', from: 600, to: 650 }] }, t + 100);
  DK.apply(D, 'partner', { op: 'plan', d: '2026-12-09', at: t + 50, blocks: [{ id: 'old', t: 'Old', from: 600, to: 650 }] }, t + 200);
  DK.apply(D, 'partner', { op: 'plan', d: '2026-12-08', at: t + 300, blocks: [{ id: 'yday', t: 'Y', from: 600, to: 650 }] }, t + 300);
  assert.deepEqual(D.plan.blocks.map(x => x.id), ['new']);
  DK.apply(D, 'partner', { op: 'plan', d: '2026-12-10', at: t + 10, blocks: [{ id: 'tom', t: 'T', from: 600, to: 650 }] }, t + 400);
  assert.deepEqual(D.plan.blocks.map(x => x.id), ['tom'], 'a new day always wins');
});

test('plan input is checked: rest only when true, an end never before its start, an id names one item', () => {
  const D = DK.blank();
  DK.apply(D, 'partner', { op: 'plan', perm: 'edit', d: '2026-12-09', blocks: [{ rest: 'false', id: 'x', t: 'X', from: 700, to: 600 }, { id: 'x', t: 'X2', from: 710, to: 720 }, null] }, t);
  assert.deepEqual(D.plan.blocks, [{ id: 'x', t: 'X', from: 700, to: 700 }, { id: '', t: 'X2', from: 710, to: 720 }]);
});

test('session answers need the session id; unread suggestions are never pushed out; suggestions answer the plan Ayan saw', () => {
  const D = DK.blank();
  DK.apply(D, 'ayan', { op: 'invite', mode: 'quiet', minutes: 60 }, t);
  assert.throws(() => DK.apply(D, 'partner', { op: 'join' }, t + 1), e => e.status === 409);
  DK.apply(D, 'partner', { op: 'join', sid: D.together.sid }, t + 2);
  DK.apply(D, 'partner', { op: 'plan', perm: 'suggest', d: '2026-12-09', blocks: B }, t + 3);
  for (let i = 0; i < 20; i++) DK.apply(D, 'ayan', { op: 'suggest', text: 'note ' + i, d: '2026-12-09' }, t + 10 + i);
  assert.throws(() => DK.apply(D, 'ayan', { op: 'suggest', text: 'one more' }, t + 40), e => e.status === 429);
  assert.equal(D.notes.filter(x => x.status === 'new').length, 20, 'all 20 unread are still there');
  assert.throws(() => DK.apply(D, 'ayan', { op: 'suggest', text: 'x', d: '2026-12-08' }, t + 41), e => e.status === 409);
  DK.apply(D, 'partner', { op: 'plan', perm: 'none' }, t + 50);
  assert.equal(D.notes.length, 20, 'stopping sharing keeps her unread suggestions');
  assert.deepEqual(DK.view(D, 'ayan', t + 51).notes, []);
});

test('servers: only the desk\'s own refusals reach the page, the token is read from a URL only for the event stream, 64 KB bodies', () => {
  const w = read('worker/pavilion-worker.mjs'), s = read('tools/pavilion-server.cjs');
  assert.match(w, /\{ err: e\.status \? e\.message : 'bad request' \}/);
  assert.match(w, /\(u\.pathname === '\/api\/events' \? u\.searchParams\.get\('t'\) : ''\)/);
  assert.match(s, /\(u\.pathname === '\/api\/events' \? u\.searchParams\.get\('t'\) : ''\)/);
  assert.match(s, /size \+= c\.length; b \+= c; if \(size > 65536\)/);
  const c = read('claire.html'), i = read('index.html');
  assert.match(c, /permAt: Math\.round\(\(\+S\.permChoiceAt \|\| Date\.now\(\)\) - sk\)/);
  assert.match(i, /desk\(\{ op: 'hide', on: true, at: 0 \}\)/);
  assert.match(i, /op: 'suggest', text, d: P\.d \|\| ''/);
});

test('Claire\'s task titles reach Ayan\'s AI Planner only with her separate yes', () => {
  const D = DK.blank();
  DK.apply(D, 'partner', { op: 'plan', perm: 'suggest', d: '2026-12-09', blocks: B }, t);
  assert.equal(DK.view(D, 'ayan', t + 1).plan.ai, false, 'ordinary sharing: Ayan sees the plan, the AI may not');
  DK.apply(D, 'partner', { op: 'plan', d: '2026-12-09', blocks: B, ai: true }, t + 2);
  assert.equal(DK.view(D, 'ayan', t + 3).plan.ai, true);
  const i = read('index.html'), c = read('claire.html');
  assert.match(i, /clairePlanToday: P\.perm && P\.perm !== 'none' && P\.ai === true && P\.d === today\(\)/);
  assert.match(c, /aiShare: false \};/); assert.match(c, /ai: S\.routine\.aiShare === true/);
});
