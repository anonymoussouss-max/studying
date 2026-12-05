// Upgraded games (Midnight Radio, Before You Knew Me, Tribunal) and shared memory for the assistants. Synthetic data only.
const test = require('node:test'), assert = require('node:assert/strict');
const O = require('../universe/core.js'), CT = require('../universe/content.js');
function room(guests) { const S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } }; if (guests) S.guests = guests; O.presence(S, 'ayan', +1, 1); O.presence(S, 'partner', +1, 1); O.tick(S, 2); return S; }
const go = (S, m, act, t) => O.apply(S, m, act, t).S;
const play = (S, m, a, t) => go(S, m, Object.assign({ id: 'p' + Math.random(), type: 'play' }, a), t);

test('every game has an opening explanation with a first action for each role', () => {
  for (const g of O.GAMES) { const i = CT.INTRO[g.id]; assert.ok(i && i.about && i.A && i.B, g.id); assert.ok(i.about.length < 220, g.id + ' fits a phone'); }
});
test('a second tap on the same game, or a late accept, joins the round instead of failing', () => {
  let S = room(); S = go(S, 'ayan', { id: 's1', type: 'round.start', game: 'radio' }, 10);
  const r = O.apply(S, 'partner', { id: 's2', type: 'round.start', game: 'radio' }, 11); assert.equal(r.stale, true); assert.equal(r.S.round.id, 's1');
});
test('Midnight Radio: formats, an own premise, the host’s words and ticks stay hidden from the caller until the reveal, swap keeps the format', () => {
  let S = room(); S = go(S, 'ayan', { id: 'r1', type: 'round.start', game: 'radio' }, 10);
  S = play(S, 'ayan', { do: 'format', f: 'weather' }, 11); assert.equal(S.round.data.format, 'weather');
  assert.ok(CT.C.radioFormats.find(f => f.id === 'weather').premises.includes(S.round.data.problem));
  S = play(S, 'partner', { do: 'problem', text: 'Will it rain on my tiny parade?' }, 12);
  const w = S.round.priv.ayan.words; S = play(S, 'ayan', { do: 'used', w: w[0] }, 13);
  const caller = O.viewFor(S, 'partner', 14).round; assert.deepEqual(caller.priv, {}); assert.equal(JSON.stringify(caller).includes(w[0]), false, 'no word leaks to the caller');
  assert.deepEqual(O.viewFor(S, 'ayan', 14).round.priv.used, [w[0]]);
  S = play(S, 'partner', { do: 'guess', words: [w[0], 'x', 'y'] }, 15); const d = O.viewFor(S, 'partner', 16).round.data;
  assert.equal(d.hits, 1); assert.deepEqual(d.words, w); assert.deepEqual(d.used, [w[0]]);
  S = play(S, 'ayan', { do: 'swap' }, 17); assert.equal(S.round.A, 'partner'); assert.equal(S.round.data.format, 'weather'); assert.equal(O.viewFor(S, 'ayan', 18).round.priv.words, undefined);
});
test('Before You Knew Me: pass before sharing, tell, reply, switch, finish; nothing kept automatically', () => {
  let S = room(); S = go(S, 'ayan', { id: 'b1', type: 'round.start', game: 'bykm' }, 10); if (S.round.ask) { S = go(S, 'ayan', { id: 'v1', type: 'ask.vote', v: 'closer' }, 11); S = go(S, 'partner', { id: 'v2', type: 'ask.vote', v: 'closer' }, 11); }
  const before = S.round.data.cards; S = play(S, 'partner', { do: 'pass' }, 12); assert.equal(S.round.step, 'choose'); assert.notDeepEqual(S.round.data.cards, before);
  S = play(S, 'ayan', { do: 'card', i: 0, tone: 'Something joyful', inv: 'Ask me one question' }, 13); assert.equal(S.round.teller, 'ayan'); assert.equal(S.round.data.tone, 'Something joyful');
  assert.throws(() => play(S, 'partner', { do: 'told' }, 14));
  S = play(S, 'ayan', { do: 'told' }, 14); S = play(S, 'partner', { do: 'reply', i: 0 }, 15); assert.equal(S.round.data.reply, 'I’m glad you told me');
  S = play(S, 'ayan', { do: 'switch' }, 16); assert.equal(S.round.data.next, 'partner'); assert.equal(S.round.step, 'choose');
  S = play(S, 'partner', { do: 'end' }, 17); assert.equal(S.round, null); assert.equal(S.lastRound.keep, null);
});
test('Tribunal: needs both guests, Exhibit B stays secret until the midpoint, sides swap once, then a joint verdict', () => {
  let S = room('kaguya'); assert.throws(() => go(S, 'ayan', { id: 't0', type: 'round.start', game: 'tribunal' }, 10));
  S = room('both'); S = go(S, 'ayan', { id: 't1', type: 'round.start', game: 'tribunal' }, 10);
  const v = O.viewFor(S, 'partner', 11).round; assert.equal(v.data.twist, null); assert.equal(v.secret, undefined); assert.deepEqual(v.data.sides, { ayan: 'For', partner: 'Against' });
  S = play(S, 'ayan', { do: 'argue', text: 'Crumbs prove nothing.' }, 12);
  assert.throws(() => play(S, 'ayan', { do: 'verdict', text: 'Guilty' }, 13), /Exhibit B/);
  S = play(S, 'partner', { do: 'twist' }, 13); assert.ok(S.round.data.twist); assert.deepEqual(S.round.data.sides, { ayan: 'Against', partner: 'For' });
  S = play(S, 'partner', { do: 'twist' }, 14); assert.deepEqual(S.round.data.sides, { ayan: 'Against', partner: 'For' }, 'only once');
  S = play(S, 'ayan', { do: 'verdict', text: 'Biscuits are shared property' }, 15); S = play(S, 'ayan', { do: 'agree' }, 16); S = play(S, 'partner', { do: 'agree' }, 17);
  assert.equal(S.round, null); assert.match(S.lastRound.keep.body, /Verdict: Biscuits are shared property/);
});
test('shared memory: a quote needs both, edits need both again, declined, forgotten and deleted sources lose their text', () => {
  let S = room();
  S = go(S, 'ayan', { id: 'c1', type: 'chat', text: 'Radio tonight: you made me say volcano three times' }, 10);
  S = go(S, 'partner', { id: 'c2', type: 'chat', text: 'And you never guessed kettle' }, 11);
  S = go(S, 'partner', { id: 'm1', type: 'mem.propose', msgs: ['c2', 'c1'] }, 12); S = go(S, 'partner', { id: 'm1', type: 'mem.propose', msgs: ['c2', 'c1'] }, 13);
  assert.equal(S.mems.length, 1, 'one record per excerpt, retries included'); assert.equal(S.mems[0].text, 'Ayan: Radio tonight: you made me say volcano three times\nClaire: And you never guessed kettle');
  assert.equal(S.mems[0].st, 'pending');
  assert.throws(() => go(S, 'ayan', { id: 'o0', type: 'mem.ok', mem: 'm1', rev: 9 }, 14), /changed/);
  S = go(S, 'ayan', { id: 'o1', type: 'mem.ok', mem: 'm1', rev: 1 }, 14); assert.equal(S.mems[0].st, 'approved');
  S = go(S, 'ayan', { id: 'e1', type: 'mem.edit', mem: 'm1', text: 'Midnight Radio: volcano three times; kettle never guessed.' }, 15); assert.equal(S.mems[0].st, 'pending'); assert.deepEqual(S.mems[0].ok, { ayan: true });
  S = go(S, 'partner', { id: 'o2', type: 'mem.ok', mem: 'm1', rev: 2 }, 16); assert.equal(S.mems[0].st, 'approved');
  S = go(S, 'ayan', { id: 'm2', type: 'mem.propose', text: 'We decided Sir Leafington keeps his name.' }, 17); S = go(S, 'partner', { id: 'd2', type: 'mem.decline', mem: 'm2' }, 18);
  assert.equal(O.viewFor(S, 'ayan', 19).mems.find(x => x.id === 'm2').text, '');
  S = go(S, 'ayan', { id: 'm3', type: 'mem.propose', msgs: ['c1'] }, 20); S = go(S, 'partner', { id: 'o3', type: 'mem.ok', mem: 'm3' }, 21);
  S = go(S, 'ayan', { id: 'x1', type: 'chat.del', msg: 'c1' }, 22); assert.equal(S.mems.find(x => x.id === 'm3').st, 'invalid'); assert.equal(S.mems.find(x => x.id === 'm3').text, '');
  assert.equal(S.mems.find(x => x.id === 'm1').st, 'invalid', 'it quoted the deleted message too');
  S = go(S, 'partner', { id: 'm4', type: 'mem.propose', msgs: ['c2'] }, 23); S = go(S, 'ayan', { id: 'o4', type: 'mem.ok', mem: 'm4' }, 24);
  S = go(S, 'ayan', { id: 'f4', type: 'mem.forget', mem: 'm4' }, 25); assert.equal(S.mems.find(x => x.id === 'm4').text, '');
  assert.equal(O.viewFor(S, 'partner', 26).mems.filter(x => x.st === 'approved').length, 0);
  assert.throws(() => go(S, 'ayan', { id: 'm5', type: 'mem.propose', msgs: ['c1'] }, 27), /still in the chat/);
});
test('Radio: the same right word guessed three times still counts once', () => {
  let S = room(); S = go(S, 'ayan', { id: 'r9', type: 'round.start', game: 'radio' }, 10); const w = S.round.priv.ayan.words;
  S = play(S, 'partner', { do: 'guess', words: [w[0], w[0], w[0]] }, 11); assert.equal(S.round.data.hits, 1);
});
test('a memory proposed during or just after a game is tagged with it, so the desk finds "our last radio game"', async () => {
  let S = room(); S = go(S, 'ayan', { id: 'r8', type: 'round.start', game: 'radio' }, 10);
  S = go(S, 'partner', { id: 'c1', type: 'chat', text: '[synthetic] I hid volcano three times' }, 11);
  const cid = S.chat[S.chat.length - 1].id;
  S = go(S, 'partner', { id: 'm1', type: 'mem.propose', msgs: [cid] }, 12); assert.equal(S.mems[0].game, 'Midnight Radio');
  S = go(S, 'ayan', { id: 'm2', type: 'mem.ok', mem: 'm1', rev: 1 }, 13);
  const V = O.viewFor(S, 'ayan', 14); assert.equal(V.mems[0].game, 'Midnight Radio');
  const html = require('fs').readFileSync(__dirname + '/../index.html', 'utf8'), src = html.split('// ===== Shared memory for Iroha and Kaguya (Dec 2026) =====')[1].split('</script>')[0];
  const window = {}, localStorage = { getItem: () => JSON.stringify({ server: 'x', token: 't' }) }, fetch = async () => ({ ok: true, json: async () => ({ view: V }) });
  new Function('window', 'localStorage', 'fetch', 'AbortController', src)(window, localStorage, fetch, AbortController);
  await window.__kgMemFresh(); const n = window.__kgSharedMemNote('iroha', 'What do you remember about our last radio game?');
  assert.match(n, /volcano three times/); assert.match(n, /during Midnight Radio/);
  await window.__kgMemFresh(); assert.match(window.__kgSharedMemNote('iroha', 'do you remember the picnic?'), /none of the memories/);
});
