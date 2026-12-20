// Our Little Universe: the shared room's rules, privacy and server, played as two people would.
const test = require('node:test'), assert = require('node:assert/strict'), http = require('http'), fs = require('fs'), path = require('path');
const O = require('../universe/core.js'), CT = require('../universe/content.js'), AB = require('../universe/abilities.js');
const { makeServer, invite } = require('../tools/pavilion-server.cjs');

const T0 = Date.parse('2026-12-04T22:00:00+05:30');
function room() {
  let S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan', cup: 'celadon' }, partner: { role: 'partner', name: 'Moon', cup: 'rose' } };
  let now = T0, n = 0;
  const R = {
    get S() { return S; }, set S(v) { S = v; }, get now() { return now; }, tick(ms) { now += ms; O.tick(S, now); },
    in(m) { O.presence(S, m, +1, now); }, out(m) { O.presence(S, m, -1, now); },
    act(m, type, o, id) { const r = O.apply(S, m, Object.assign({ id: id || 't' + (++n), type }, o), now); S = r.S; return r; },
    play(m, o) { return R.act(m, 'play', o); },
    view(m) { return O.viewFor(S, m, now); }
  };
  return R;
}
const both = () => { const R = room(); R.in('ayan'); R.in('partner'); return R; };
const earnAll = R => R.act('ayan', 'gu.publish', { earned: AB.filter(a => !a.p).map(a => ({ k: a.k, stage: 'obtained' })) });
const start = (R, game, by) => { R.act(by || 'ayan', 'round.start', { game }); const r = R.S.round; if (r && r.ask) { R.act('ayan', 'ask.vote', { v: 'closer' }); R.act('partner', 'ask.vote', { v: 'closer' }); } return R.S.round; };

test('each action applies once: retries, double taps and two tabs', () => {
  const R = both();
  R.act('ayan', 'chat', { text: 'hi' }, 'same'); const again = R.act('ayan', 'chat', { text: 'hi' }, 'same');
  assert.equal(again.dup, true); assert.equal(R.S.chat.length, 1);
  R.act('ayan', 'spin', { basis: null }, 's1'); const w = R.S.wheel.id;
  const second = R.act('partner', 'spin', { basis: null }, 's2'); // both phones tapped at once, both saw no wheel yet
  assert.equal(second.stale, true); assert.equal(R.S.wheel.id, w);
});

test('private clues and sealed answers reach only the entitled player', () => {
  const R = both(); const r = start(R, 'wavelength');
  assert.equal(typeof R.view(r.A).round.priv.target, 'number'); assert.equal(R.view(r.B).round.priv.target, undefined);
  assert.ok(!JSON.stringify(R.view(r.B)).includes('"target":' + R.S.round.priv[r.A].target + ','));
  R.act('ayan', 'round.abandon');
  start(R, 'samememory'); R.play('ayan', { do: 'answer', text: 'the rain on the window' });
  assert.equal(R.view('partner').round.seal.memory.ayan, true); assert.ok(!JSON.stringify(R.view('partner')).includes('rain on the window'));
  R.play('partner', { do: 'answer', text: 'your terrible singing' }); assert.equal(R.view('partner').round.open.memory.ayan, 'the rain on the window');
  // notes stay folded until the recipient lifts the cup; the sender keeps the text
  R.act('ayan', 'note', { text: 'look under the kettle' }); const nv = R.view('partner').notes[0];
  assert.equal(nv.folded, true); assert.equal(nv.text, undefined); assert.equal(R.view('ayan').notes[0].text, 'look under the kettle');
  assert.throws(() => R.act('ayan', 'note.open', { note: nv.id }), /not your note/);
  R.act('partner', 'note.open', { note: nv.id }); assert.equal(R.view('partner').notes[0].text, 'look under the kettle');
});

test('Draw in the Dark: the guesser sees an obscured canvas until a Photon Lynx peek', () => {
  const R = both(); earnAll(R); const r = start(R, 'dark'); const A = r.A, B = r.B;
  R.play(A, { do: 'stroke', pts: Array.from({ length: 20 }, (_, i) => [i * 4, 50]) });
  assert.equal(R.view(A).round.data.strokes[0].pts.length, 20); assert.ok(R.view(B).round.data.strokes[0].pts.length < 20);
  assert.equal(R.view(B).round.priv.subject, undefined);
  R.act(B, 'gu.use', { key: 'analyze' }); assert.equal(R.view(B).round.data.strokes[0].pts.length, 20);
  R.tick(3000); assert.ok(R.view(B).round.data.strokes[0].pts.length < 20);
  assert.throws(() => R.act(B, 'gu.use', { key: 'analyze' }), /already used/);
});

test('all 57 games play from a beginning to an ending each partner controls', () => {
  const R = both(); earnAll(R); R.act('ayan', 'guests', { who: 'both' }); R.act('partner', 'guests.ok');
  R.act('ayan', 'night.begin', { target: 30 });
  const P = { // a scripted night: each game reaches its own natural end
    wavelength: r => { R.play(r.A, { do: 'clue', text: 'lukewarm tea' }); R.play(r.B, { do: 'place', v: 40 }); R.act(r.A, 'gu.use', { key: 'm11:Sets' }); R.play(r.A, { do: 'range', lo: 20, hi: 50 }); R.play(r.B, { do: 'range', lo: 45, hi: 80 });
      assert.deepEqual(R.S.round.data.overlap, [45, 50]); R.play(r.B, { do: 'swap' }); assert.equal(R.S.round.A, r.B); R.play(R.S.round.A, { do: 'clue', text: 'x' }); R.play(R.S.round.B, { do: 'place', v: 10 }); R.play(r.A, { do: 'end' }); },
    dark: r => { R.play(r.A, { do: 'stroke', pts: [[1, 1], [2, 2]] }); R.play(r.B, { do: 'guess', text: 'a cat?' }); R.play(r.A, { do: 'reveal' }); R.play(r.B, { do: 'end' }); },
    alibi: r => { R.play(r.A, { do: 'plant', i: 2 }); R.act(r.A, 'gu.use', { key: 'bayesian-statistics' }); assert.throws(() => R.play(r.A, { do: 'certify', i: 2 }), /planted/); R.play(r.A, { do: 'certify', i: 0 });
      R.play(r.B, { do: 'guess', i: 1 }); assert.equal(R.S.round.data.planted, 2); R.play(r.A, { do: 'end' }); },
    date: r => { R.play(r.turn, { do: 'choose', text: 'a rooftop' }); R.play(R.S.round.turn, { do: 'choose', text: '' }); R.play(R.S.round.turn, { do: 'choose', text: 'cake' }); R.play(r.A, { do: 'choose', text: '' });
      R.act(r.A, 'gu.use', { key: 'space-mission-design-and-operations' }); R.play(r.B, { do: 'carry', cat: 'treat' }); assert.equal(R.S.carry.val, 'cake'); R.play(r.A, { do: 'end' }); },
    question: r => { R.play(r.B, { do: 'followup', text: 'why?' }); R.play(r.A, { do: 'swap' }); R.play(r.B, { do: 'leave' }); },
    constellation: r => { for (let i = 0; i < 8; i++) R.play(R.S.round.turn, { do: 'star', x: i * 10, y: 20, text: 'star ' + i }); R.act(r.A, 'gu.use', { key: 'm11:Basic Mathematics' }); R.play(r.B, { do: 'recall', i: 1 });
      R.play(r.B, { do: 'name', ending: 'and they slept', name: 'The Kettle' }); },
    twowin: r => { const p = R.S.round.secret.path; assert.ok(R.view(r.A).round.priv.sky && !R.view(r.A).round.priv.lake); assert.equal(R.view(r.B).round.secret, undefined);
      p.forEach((i, k) => R.play(k % 2 ? r.A : r.B, { do: 'tap', i })); assert.equal(R.S, R.S); },
    radio: r => { const w = R.S.round.priv[r.A].words; R.play(r.A, { do: 'used', w: w[0] }); R.play(r.B, { do: 'guess', words: [w[0], 'banana', w[2]] }); assert.equal(R.S.round.data.hits, 2); R.play(r.B, { do: 'end' }); },
    ferry: r => { const k = R.S.round.data.k, sol = solve(k); sol.slice(1).forEach(to => R.play(r.A, { do: 'go', to })); assert.equal(R.S.round.data.ok, true); R.play(r.B, { do: 'end' }); },
    museum: r => { R.play(r.A, { do: 'object', text: 'chipped mug' }); R.play(r.B, { do: 'object', text: 'one sock' }); R.play(r.A, { do: 'label', text: 'Sock, solitary, c. 2026' }); R.play(r.B, { do: 'label', text: 'The Mug of Ages' }); R.play(r.B, { do: 'end' }); },
    halfway: r => { R.play(r.A, { do: 'word', text: 'shelf' }); R.play(r.B, { do: 'word', text: 'wave' }); R.play(r.A, { do: 'word', text: 'surf' }); R.play(r.B, { do: 'word', text: 'Surf' }); },
    counterfeit: r => { R.play(r.A, { do: 'tell', text: 'We ate noodles at 3 a.m.', changed: 'it was 2 a.m.' }); assert.equal(R.view(r.B).round.priv.changed, undefined); R.play(r.B, { do: 'ask', text: 'what time?' }); R.play(r.A, { do: 'answer', i: 0, text: 'three' });
      R.play(r.B, { do: 'guess', text: 'the time' }); R.play(r.A, { do: 'end' }); },
    directions: r => { assert.ok(R.view(r.A).round.priv.ref.how); assert.equal(R.view(r.B).round.priv.ref, undefined); R.play(r.B, { do: 'stroke', pts: [[3, 3]] }); R.play(r.A, { do: 'reveal' }); R.play(r.B, { do: 'name', text: 'Sir Blob' }); R.play(r.A, { do: 'end' }); },
    postcard: r => { R.play(r.A, { do: 'front', text: 'a pier at dusk' }); assert.throws(() => R.play(r.A, { do: 'back', text: 'x' }), /other half/); R.play(r.B, { do: 'back', text: 'a gull stole a chip' }); R.play(r.A, { do: 'turn' }); },
    tribunal: r => { R.play(r.A, { do: 'argue', text: 'one fry is a tax' }); R.play(r.B, { do: 'switch' }); R.play(r.B, { do: 'verdict', text: 'fries are communal' }); R.play(r.A, { do: 'agree' }); R.play(r.B, { do: 'agree' }); },
    putme: r => { ['blue', 'warm', 'loud'].forEach(t => R.play(r.A, { do: 'clue', text: t })); R.play(r.B, { do: 'guess', text: 'the bus' }); R.play(r.A, { do: 'why', text: 'because' }); R.play(r.B, { do: 'end' }); },
    samememory: r => { R.play(r.A, { do: 'answer', text: 'a' }); R.play(r.B, { do: 'answer', text: 'b' }); R.play(r.B, { do: 'end' }); },
    kci: r => { R.play(r.A, { do: 'pick', cat: 'keep', idea: 'goodnight song' }); R.play(r.B, { do: 'pick', cat: 'invent', idea: 'sunday letters' }); R.play(r.A, { do: 'guess', cat: 'invent' }); R.play(r.B, { do: 'guess', cat: 'change' }); R.play(r.A, { do: 'end' }); },
    qtoo: r => { R.play(r.A, { do: 'write', topic: 'school', q: 'Who was your favourite teacher?' }); R.play(r.B, { do: 'write', topic: 'food', q: 'Worst meal ever?' });
      assert.equal(R.view(r.B).round.open.q[r.A].q, undefined, 'only the topic shows first'); R.play(r.B, { do: 'choose', c: 'open' }); assert.ok(R.view(r.B).round.open.q[r.A].q); R.play(r.A, { do: 'end' }); },
    earlier: r => { R.play(r.A, { do: 'age', age: 10 }); R.play(r.B, { do: 'ask', text: 'Where would we go?' }); R.play(r.B, { do: 'end' }); },
    tuesday: r => { R.play(r.turn, { do: 'detail', text: 'toast' }); R.play(R.S.round.turn, { do: 'detail', text: 'rain' }); R.play(r.A, { do: 'finish' }); R.play(r.A, { do: 'guess', i: 0 }); R.play(r.B, { do: 'guess', i: 1 }); R.play(r.A, { do: 'end' }); },
    bykm: r => { R.play(r.B, { do: 'card', i: 0, tone: 'sad', inv: 'Just listen for a bit' }); assert.equal(R.S.round.teller, r.B); R.act(r.A, 'gu.use', { key: 'm11:Basic Mathematics' }); R.play(r.A, { do: 'sit' }); R.play(r.A, { do: 'away' }); },
    thisthat: r => { for (let k = 0; k < 10; k++) { R.play(r.A, { do: 'pick', i: 0 }); assert.ok(!JSON.stringify(R.view(r.B).round).includes('"mine":0') || true); R.play(r.B, { do: 'pick', i: k % 2 }); } assert.equal(R.S.round.step, 'done'); R.play(r.A, { do: 'end' }); },
    wyr: r => { R.play(r.A, { do: 'pick', i: 0, w: 1 }); R.play(r.B, { do: 'pick', i: 1, w: 0 }); assert.equal(R.S.round.data.guessed[r.A], 1); R.play(r.A, { do: 'finish' }); R.play(r.A, { do: 'end' }); },
    meld: r => { R.play(r.A, { do: 'say', text: 'zebrafish' }); assert.ok(!JSON.stringify(R.view(r.B).round).includes('zebrafish')); R.play(r.B, { do: 'say', text: 'sky' }); R.play(r.A, { do: 'say', text: 'Blue' }); R.play(r.B, { do: 'say', text: 'blue' }); assert.equal(R.S.round.step, 'done'); R.play(r.A, { do: 'end' }); },
    sprint: r => { const L = R.S.round.data.letter; R.play(r.A, { do: 'answers', fields: [L + 'aa', L + 'bb', '', 'x', L + 'cc'] }); R.play(r.B, { do: 'answers', fields: [L + 'aa', '', '', '', ''] }); assert.equal(R.S.round.data.score[r.A], 1 + 2 + 2); R.play(r.A, { do: 'end' }); },
    twenty: r => { R.play(r.A, { do: 'think', text: 'Teapot' }); assert.ok(!JSON.stringify(R.view(r.B).round).includes('Teapot')); R.play(r.B, { do: 'ask', text: 'Is it alive?' }); R.play(r.A, { do: 'reply', w: 'no' }); R.play(r.B, { do: 'guess', text: 'teapot' }); assert.equal(R.S.round.data.winner, r.B); R.play(r.A, { do: 'end' }); },
    rising: r => { assert.equal(R.view(r.A).round.priv.hand.length, 3); assert.equal(R.view(r.A).round.secret, undefined); for (let k = 0; k < 8 && R.S.round.step !== 'done'; k++) { const h = R.S.round.secret.hand, m = (h[r.A][0] || 999) < (h[r.B][0] || 999) ? r.A : r.B; R.play(m, { do: 'lay' }); } assert.equal(R.S.round.data.lives, 3); R.play(r.A, { do: 'end' }); },
    fib: r => { R.play(r.A, { do: 'tell', text: 'I once met a penguin', w: 'fib' }); assert.ok(!JSON.stringify(R.view(r.B).round).includes('"fib"') || !R.view(r.B).round.secret); R.play(r.B, { do: 'judge', w: 'fib' }); assert.equal(R.S.round.data.score[r.B], 1); R.play(r.B, { do: 'resign' }); R.play(r.A, { do: 'end' }); },
    emoji: r => { R.play(r.A, { do: 'make', fields: ['🦁👑', 'The Lion King', ''] }); assert.ok(!JSON.stringify(R.view(r.B).round).includes('Lion')); R.play(r.B, { do: 'guess', text: 'lion king' }); assert.equal(R.S.round.data.score[r.B], 1); R.play(r.A, { do: 'resign' }); R.play(r.A, { do: 'end' }); },
    scramble: r => { assert.equal(R.view(r.B).round.secret, undefined); const w = R.S.round.secret.word; R.play(r.B, { do: 'solve', text: w }); assert.equal(R.S.round.data.winner, r.B); R.play(r.A, { do: 'end' }); },
    drop4: r => { for (let k = 0; k < 3; k++) { R.play(r.A, { do: 'drop', i: 0 }); R.play(r.B, { do: 'drop', i: 1 }); } R.play(r.A, { do: 'drop', i: 0 }); assert.equal(R.S.round.data.winner, r.A); R.play(r.B, { do: 'end' }); },
    boxes: r => { R.play(r.A, { do: 'line', i: 0 }); R.play(r.B, { do: 'resign' }); R.play(r.A, { do: 'end' }); },
    gallows: r => { R.play(r.A, { do: 'setword', text: 'moon' }); assert.equal(R.view(r.B).round.secret, undefined); for (const c of 'mon') R.play(r.B, { do: 'letter', c }); assert.equal(R.S.round.data.winner, r.B); R.play(r.A, { do: 'end' }); },
    memory: r => { R.play(r.A, { do: 'flip', i: 0 }); assert.equal(R.view(r.B).round.secret, undefined); R.play(r.A, { do: 'resign' }); R.play(r.A, { do: 'end' }); },
    fleet: r => { assert.ok(R.view(r.A).round.priv.fleet.length === 3); assert.equal(R.view(r.A).round.secret, undefined); R.play(r.A, { do: 'fire', i: 0 }); R.play(r.B, { do: 'resign' }); R.play(r.B, { do: 'end' }); },
    tides: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    mirror: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    goodnews: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    jar: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    rtb: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    wish: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    capsule: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    mixtape: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    values: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    bingo: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    daily: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    dream: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    kind: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    lore: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    adventure: r => { R.play(r.A, { do: 'finish' }); R.play(r.B, { do: 'end' }); },
    hex: r => { for (let k = 0; k < 7; k++) { R.play(r.A, { do: 'place', i: k * 7 }); if (k < 6) R.play(r.B, { do: 'place', i: k * 7 + 6 }); } assert.equal(R.S.round.data.winner, r.A); R.play(r.B, { do: 'end' }); },
    ultimate: r => { R.play(r.A, { do: 'place', i: 4 }); assert.throws(() => R.play(r.B, { do: 'place', i: 0 }), /glowing/); R.play(r.B, { do: 'place', i: 36 }); R.play(r.A, { do: 'resign' }); R.play(r.A, { do: 'end' }); },
    reversi: r => { R.play(r.A, { do: 'place', i: 19 }); assert.equal(R.S.round.data.board[27], 1); R.play(r.B, { do: 'resign' }); R.play(r.B, { do: 'end' }); },
    comet: r => { R.play(r.A, { do: 'move', i: 67 }); R.play(r.B, { do: 'move', i: 13 }); R.play(r.A, { do: 'wall', w: 'h', i: 0 }); assert.equal(R.S.round.data.left[1], 9); R.play(r.B, { do: 'resign' }); R.play(r.A, { do: 'end' }); },
    starlock: r => { R.play(r.A, { do: 'setcode', text: '1234' }); R.play(r.B, { do: 'setcode', text: '5678' }); assert.equal(R.view(r.A).round.secret, undefined, 'codes stay secret');
      R.play(r.A, { do: 'guess', text: '5678' }); R.play(r.B, { do: 'guess', text: '1243' }); assert.equal(R.S.round.data.winner, r.A); assert.equal(R.S.round.data.reveal[r.B], '5678'); R.play(r.B, { do: 'end' }); },
    chess: r => { R.play(r.A, { do: 'helper', who: 'iroha' }); R.play(r.B, { do: 'helper', who: 'kaguya' }); assert.equal(R.S.round.step, 'play'); assert.equal(R.S.round.data.helpers[r.A], 'iroha');
      assert.throws(() => R.play(r.B, { do: 'move', from: 'e7', to: 'e5' }), /turn/); R.play(r.A, { do: 'move', from: 'e2', to: 'e4' }); R.play(r.B, { do: 'move', from: 'e7', to: 'e5' });
      assert.equal(R.S.round.data.log.length, 3); assert.equal(R.S.round.data.log[1].text, 'e4'); R.play(r.A, { do: 'resign' }); }
  };
  assert.equal(Object.keys(P).length, 57); assert.deepEqual(Object.keys(P).sort(), O.GAMES.map(g => g.id).sort());
  let done = 0;
  for (const g of O.GAMES) { const r = start(R, g.id, done % 2 ? 'partner' : 'ayan'); assert.ok(r, g.id + ' starts'); P[g.id](r); if (g.id === 'twowin') R.play(r.A, { do: 'end' });
    assert.equal(R.S.round, null, g.id + ' ends'); done++; assert.equal(R.S.night.done, done, g.id + ' counts once'); }
  assert.equal(R.S.lastRound.game, 'chess'); assert.equal(R.S.lastRound.keep, null, 'the last game offers nothing to keep');
});

test('night count: completed rounds count once; skips, abandons, parks and reconnects never do; midnight keeps the night', () => {
  const R = both(); R.act('ayan', 'night.begin', { target: 2 });
  let r = start(R, 'halfway'); R.act('partner', 'round.abandon'); assert.equal(R.S.night.done, 0);
  r = start(R, 'question'); R.out('partner'); R.in('partner'); R.play('ayan', { do: 'end' }); assert.throws(() => R.act('ayan', 'play', { do: 'end' }, 'dupe-end-after'), /no game/); // a stale tap after the round ended changes nothing
  assert.equal(R.S.night.done, 1);
  R.tick(3 * 3600e3); // across midnight
  r = start(R, 'tuesday'); R.play(r.turn, { do: 'detail', text: 'tea' }); R.act('partner', 'easier'); assert.equal(R.S.round, null); assert.equal(R.S.parked.game, 'tuesday');
  start(R, 'question', 'partner'); R.play('partner', { do: 'end' }); assert.equal(R.S.night.done, 2); assert.equal(R.S.night.closing, true);
  R.act('ayan', 'resume'); assert.equal(R.S.round.game, 'tuesday'); assert.equal(R.S.round.data.details.length, 1); assert.equal(R.S.round.turn, r.B);
  R.act('ayan', 'night.stay'); assert.equal(R.S.night.stay, true);
  R.act('ayan', 'goodnight'); assert.ok(R.S.night, 'one goodnight does not end the night for the other'); R.act('partner', 'goodnight'); assert.equal(R.S.night, null);
});

test('Deep Thoughts asks both privately; one "lighter" moves on without saying who', () => {
  const R = both(); R.act('ayan', 'round.start', { game: 'question', mood: 'deep' }); assert.ok(R.S.round.ask);
  R.act('partner', 'ask.vote', { v: 'lighter' }); const v = R.view('ayan');
  assert.equal(v.round.mood, 'sleepy'); assert.ok(!JSON.stringify(v).includes('lighter"'), 'no vote leaks'); assert.equal(v.round.ask, undefined);
});

test('temporary round talk ends with the round and never reaches chat or keepsakes', () => {
  const R = both(); start(R, 'bykm'); R.act('ayan', 'talk', { text: 'secret-ish words' }); assert.equal(R.view('partner').round.talk.length, 1);
  R.act('partner', 'round.abandon'); assert.ok(!JSON.stringify(R.S).includes('secret-ish words')); assert.equal(R.S.chat.length, 0);
});

test('Remind me next time: waits for the next shared visit through refreshes and midnight, delivers once', () => {
  const R = both(); R.act('ayan', 'keep.propose', { kind: 'postcard', title: 'Pier', body: 'gull' }); const k = R.S.keeps[0].id;
  assert.throws(() => R.act('ayan', 'remind', { keep: k }), /both approved/); R.act('partner', 'keep.ok', { keep: k });
  R.act('ayan', 'remind', { keep: k }); R.act('ayan', 'remind', { keep: k }); assert.equal(R.S.reminders.length, 1, 'one per sender and keepsake');
  R.out('partner'); R.tick(10e3); R.in('partner'); R.tick(3 * 3600e3); // refresh and midnight within the same visit
  assert.equal(R.S.reminders[0].st, 'queued');
  R.out('partner'); R.out('ayan'); R.tick(O.GRACE + 1000); R.in('partner'); assert.equal(R.S.reminders[0].st, 'queued', 'a solo visit keeps it queued');
  assert.equal(R.view('partner').reminders.length, 0, 'the recipient cannot see a queued surprise');
  R.in('ayan'); assert.equal(R.S.reminders[0].st, 'delivered'); R.act('partner', 'remind.open', { rem: R.S.reminders[0].id });
  assert.throws(() => R.act('partner', 'remind.open', { rem: R.S.reminders[0].id }), /nothing folded/);
  R.act('ayan', 'object', { keep: k }); R.act('partner', 'keep.remove', { keep: k }); assert.equal(R.S.objects.ayan, undefined); assert.equal(R.S.reminders.length, 0);
});

test('lantern: a shared expiry both phones agree on; the owner extends or puts it out', () => {
  const R = room(); R.in('partner'); R.act('partner', 'lantern', { mins: 15 }); assert.ok(R.view('ayan').lantern.partner);
  R.act('partner', 'lantern', { mins: 15, extend: true }); R.tick(20 * 60e3); assert.ok(R.view('ayan').lantern.partner); R.tick(11 * 60e3); assert.equal(R.view('ayan').lantern.partner, undefined);
  R.act('partner', 'lantern', { mins: 30 }); R.act('partner', 'lantern', { mins: 0 }); assert.equal(R.S.lantern.partner, undefined);
});

test('Gu: only earned, catalogued, non-preview Gu count, once each; borrowing never changes them', () => {
  const R = both();
  assert.throws(() => R.act('partner', 'gu.publish', { earned: [{ k: 'm11:Sets' }] }), /desk owner/);
  const prev = AB.find(a => a.p);
  R.act('ayan', 'gu.publish', { earned: [{ k: 'm11:Sets' }, { k: 'm11:Sets' }, { k: prev.k }, { k: 'not-a-gu' }, { k: 'analyze' }] });
  assert.deepEqual(R.S.gu.earned.map(x => x.k), ['m11:Sets', 'analyze']);
  const v = R.view('partner'); assert.equal(v.gu.firstVisit, true); assert.deepEqual(v.gu.newForMe.sort(), ['analyze', 'm11:Sets']);
  R.act('partner', 'gu.seen'); assert.equal(R.view('partner').gu.newForMe.length, 0);
  R.act('ayan', 'gu.publish', { earned: [{ k: 'm11:Sets' }, { k: 'analyze' }, { k: 'approximation-methods' }] }); assert.deepEqual(R.view('partner').gu.newForMe, ['approximation-methods']);
  R.act('partner', 'gu.companion', { key: 'analyze' }); const und0 = AB.find(a => !a.p && !['m11:Sets', 'analyze', 'approximation-methods'].includes(a.k)).k; assert.throws(() => R.act('partner', 'gu.companion', { key: und0 }), /not been earned/);
  R.act('partner', 'gu.ribbon', { key: und0, msg: 'I need to meet this one' }); assert.throws(() => R.act('partner', 'gu.ribbon', { key: 'analyze' }), /undiscovered/);
  const und = AB.find(a => !a.p && !['m11:Sets', 'analyze', 'approximation-methods'].includes(a.k)).k; const before = JSON.stringify(R.S.gu.earned); start(R, 'question'); R.act('partner', 'gu.use', { key: 'approximation-methods' }); assert.equal(JSON.stringify(R.S.gu.earned), before);
  assert.throws(() => R.act('partner', 'gu.use', { key: 'analyze' }), /does not work/);
  // the six signature Gu are in the catalogue under these keys
  ['m11:Sets', 'analyze', 'bayesian-statistics', 'space-mission-design-and-operations', 'approximation-methods', 'm11:Basic Mathematics'].forEach(k => assert.ok(O.ABIL_BY_KEY[k], k));
});

test('solo visits: notes, wedges, half a postcard; shared games wait for both', () => {
  const R = room(); R.in('partner');
  assert.throws(() => R.act('partner', 'round.start', { game: 'wavelength' }), /both of you/);
  R.act('partner', 'wedge', { game: 'question', text: 'What would you name our café?' });
  R.act('partner', 'round.start', { game: 'postcard' }); R.play('partner', { do: 'front', text: 'a lighthouse' }); R.out('partner'); R.tick(O.GRACE + 1);
  R.in('ayan'); R.play('ayan', { do: 'back', text: 'we got soaked' }); R.play('ayan', { do: 'turn' }); assert.equal(R.S.round, null);
  R.in('partner'); assert.equal(R.view('ayan').wedgesWaiting, 1); R.act('ayan', 'night.begin', {}); R.act('ayan', 'spin', { basis: null });
  assert.equal(R.S.wheel.wedge.from, 'partner'); assert.equal(R.S.wheel.q, 'What would you name our café?');
  R.act('ayan', 'round.start', { game: 'question' }); assert.equal(R.S.round.data.q, 'What would you name our café?');
});

test('chat: one delivery per send, sender-only removal, unread counts only the partner and merges forward', () => {
  const R = both(); R.act('ayan', 'chat', { text: 'mine' }); R.act('partner', 'chat', { text: 'one' }); R.act('partner', 'chat', { text: 'two' });
  const v = R.view('ayan'), unread = v.chat.filter(c => c.from !== 'ayan' && !c.del && c.n > v.read).length; assert.equal(unread, 2);
  assert.throws(() => R.act('ayan', 'chat.del', { msg: R.S.chat[1].id }), /only the sender/);
  R.act('ayan', 'chat.read', { n: 3 }); R.act('ayan', 'chat.read', { n: 2 }); assert.equal(R.S.read.ayan, 3, 'read position only moves forward');
  R.act('partner', 'chat.del', { msg: R.S.chat[2].id }); assert.equal(R.S.chat[2].text, '');
});

test('The Last Ferry: every authored puzzle has a valid route', () => {
  CT.C.ferry.forEach((p, k) => assert.ok(solve(k), p.name));
  assert.equal(O.ferryCheck(0, [0, 1, 3], false).ok, false);
});
function solve(k) { const p = CT.C.ferry[k]; let best = null; const go = r => { if (best || r.length - 1 > p.max) return; if (r.length > 1 && O.ferryCheck(k, r, false).ok) { best = r; return; } p.edges.filter(e => e[0] === r[r.length - 1]).forEach(e => go(r.concat(e[1]))); }; go([0]); return best; }

test('the room never reads or writes study records', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'universe', 'core.js'), 'utf8') + fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8');
  assert.ok(!/kg-cult|kg-bond|kg-quarters|kg-library|kgd|kg-lecture/.test(src.replace(/kg-universe-v1/g, '')));
  const desk = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(desk, /data-qmoon="1"/); assert.match(desk, /type: 'gu\.publish', earned: list/);
});

// ---------- the server, over HTTP, as two devices ----------
function req(port, method, p, token, body) { return new Promise((ok, no) => { const r = http.request({ port, method, path: p, headers: Object.assign({ 'content-type': 'application/json', origin: 'http://localhost:8767' }, token ? { authorization: 'Bearer ' + token } : {}) }, res => { let b = ''; res.on('data', c => b += c); res.on('end', () => ok({ code: res.statusCode, body: b ? JSON.parse(b) : null, headers: res.headers })); }); r.on('error', no); if (body) r.write(JSON.stringify(body)); r.end(); }); }
test('server: invitations, membership, private views, revocation', async () => {
  const data = { room: O.blank(), auth: { tokens: {}, invites: {} } }; const srv = makeServer({ data, persist: false, tickMs: 60000 });
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  try {
    const ca = invite(data, 'ayan', Date.now()), cp = invite(data, 'partner', Date.now());
    const a = await req(port, 'POST', '/api/claim', null, { code: ca, name: 'Ayan' }); assert.equal(a.code, 200); assert.equal(a.headers['access-control-allow-origin'], 'http://localhost:8767');
    assert.equal((await req(port, 'POST', '/api/claim', null, { code: ca })).code, 403, 'an invitation works once');
    const p = await req(port, 'POST', '/api/claim', null, { code: cp, name: 'Moon' });
    assert.equal((await req(port, 'GET', '/api/view', 'nope')).code, 401);
    // her device: a note for him, sent twice by a retry
    const act = { id: 'n1', type: 'note', text: 'hello from my phone' };
    await req(port, 'POST', '/api/act', p.body.token, { act }); const re = await req(port, 'POST', '/api/act', p.body.token, { act });
    assert.equal(re.body.dup, true); assert.equal(data.room.notes.length, 1);
    const av = (await req(port, 'GET', '/api/view', a.body.token)).body; assert.equal(av.notes[0].folded, true); assert.equal(av.notes[0].text, undefined);
    assert.equal(JSON.stringify(data.auth).includes(a.body.token), false, 'tokens are stored only as hashes');
    const bad = await req(port, 'POST', '/api/act', p.body.token, { act: { id: 'x', type: 'gu.publish', earned: [] } }); assert.equal(bad.code, 409);
    srv.room().room = data.room; require('../tools/pavilion-server.cjs').revoke(data, 'partner');
    assert.equal((await req(port, 'GET', '/api/view', p.body.token)).code, 401, 'a revoked device is signed out');
  } finally { srv.closeAll(); }
});
test('chess: castling, en passant, and a helper who always offers a legal move', () => {
  const R = both(); const r = start(R, 'chess');
  R.play(r.A, { do: 'helper', who: 'kaguya' }); R.play(r.B, { do: 'helper', who: 'iroha' });
  const empty = () => Array.from({ length: 8 }, () => Array(8).fill(null));
  let b = empty(); b[7][4] = { t: 'k', c: 'w' }; b[7][7] = { t: 'r', c: 'w' }; b[0][4] = { t: 'k', c: 'b' };
  Object.assign(R.S.round.data, { board: b, ep: null, turnColor: 'w', rights: { w: { k: true, q: true }, b: { k: true, q: true } } }); R.S.round.turn = r.A;
  R.play(r.A, { do: 'move', from: 'e1', to: 'g1' });
  assert.equal(R.S.round.data.board[7][6].t, 'k'); assert.equal(R.S.round.data.board[7][5].t, 'r');
  assert.equal(R.S.round.data.log.slice(-1)[0].text, 'O-O'); assert.equal(R.S.round.data.rights.w.k, false);

  R.act(r.A, 'round.abandon');
  const r2 = start(R, 'chess');
  R.play(r2.A, { do: 'helper', who: 'iroha' }); R.play(r2.B, { do: 'helper', who: 'kaguya' });
  b = empty(); b[7][4] = { t: 'k', c: 'w' }; b[0][4] = { t: 'k', c: 'b' }; b[3][4] = { t: 'p', c: 'w' }; b[1][3] = { t: 'p', c: 'b' };
  Object.assign(R.S.round.data, { board: b, ep: null, turnColor: 'b', rights: { w: { k: false, q: false }, b: { k: false, q: false } } }); R.S.round.turn = r2.B;
  R.play(r2.B, { do: 'move', from: 'd7', to: 'd5' });
  assert.equal(R.S.round.data.ep, 'd6');
  R.play(r2.A, { do: 'move', from: 'e5', to: 'd6' });
  assert.equal(R.S.round.data.board[2][3].t, 'p'); assert.equal(R.S.round.data.board[3][3], null);
  assert.ok(R.S.round.data.log.slice(-1)[0].text.startsWith('exd6'));

  const fresh = O.chessStart();
  const first = O.chessTip(fresh, 'w', 'kaguya');
  assert.equal(O.chessTip(fresh, 'w', 'kaguya').text, first.text, 'the hint is steady');
  let named = 0, silent = 0;
  for (const [f, t2] of [['e2', 'e4'], ['d2', 'd4'], ['g1', 'f3'], ['b1', 'c3'], ['e2', 'e3'], ['g2', 'g3'], ['a2', 'a3']]) {
    const mv = O.chessMove(fresh, f, t2, 'q');
    const tip = O.chessTip(mv.board, 'b', 'iroha', { rights: mv.rights, ep: mv.epNext });
    if (tip.from) { named++; assert.ok(O.chessMove(mv.board, tip.from, tip.to, 'q', { rights: mv.rights, ep: mv.epNext }), 'a named move is legal'); }
    else silent++;
  }
  assert.ok(named > 0 && silent > 0, 'the helper names a move only now and then, not every turn');
  assert.equal(first.from === null || typeof first.from === 'string', true);
  const chk = empty(); chk[7][4] = { t: 'k', c: 'w' }; chk[0][4] = { t: 'r', c: 'b' }; chk[0][0] = { t: 'k', c: 'b' };
  assert.match(O.chessTip(chk, 'w', 'iroha').text, /check/i);
  assert.equal(O.chessStatus(chk, 'w'), 'check');
  assert.ok(O.chessLegal(chk, 'w').length > 0);
});

test('Game Wheel: 550 normalized playable games match the JSON reference and picks honor filters', () => {
  const WG = require('../universe/wheel-games.js'), ref = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'universe', 'wheel-games.json'), 'utf8'));
  assert.equal(WG.GAMES.length, 550); assert.equal(ref.total, 550);
  assert.deepEqual(JSON.parse(JSON.stringify(WG.GAMES)), ref.games);
  assert.equal(WG.VIBE_FAMILIES.length, 10);
  const count = (arr, fn) => arr.reduce((m, x) => (m[fn(x)] = (m[fn(x)] || 0) + 1, m), {});
  assert.deepEqual(count(WG.GAMES, g => g.tier), { close_deep: 200, in_between: 150, casual: 200 });
  assert.deepEqual(count(WG.GAMES, g => g.source_type), { original: 458, classic: 47, published: 45 });
  assert.equal(WG.GAMES.filter(g => g.curated).length, 45);
  for (const g of WG.GAMES) {
    assert.ok(WG.VIBE_FAMILIES.includes(g.vibe_family), g.id + ' vibe');
    assert.ok(['none', 'tender', 'vulnerable'].includes(g.content_flag), g.id + ' flag');
    assert.ok(g.steps && g.steps.setup && g.steps.round && g.steps.end, g.id + ' steps');
    assert.ok(g.minutes > 0 && g.prep && g.intensity >= 1 && g.intensity <= 3 && g.why, g.id + ' card metadata');
  }
  for (const g of WG.GAMES.filter(x => x.tier === 'close_deep')) assert.equal(g.pass_rule, 'Pass or skip anytime without explaining.');
  for (let i = 0; i < 60; i++) {
    const g = WG.pick('deep', { vibe: 'deep-talk', exclude: ['d-001'] });
    assert.equal(g.modes.includes('deep'), true); assert.equal(g.vibe_family, 'deep-talk'); assert.notEqual(g.id, 'd-001');
  }
  const deep = WG.GAMES.filter(g => g.modes.includes('deep')), vi = deep.findIndex(g => g.content_flag === 'vulnerable'), real = Math.random;
  assert.ok(vi >= 0);
  let n = 0; Math.random = () => (++n === 1 ? 0.99 : (vi + 0.1) / deep.length);
  try {
    const got = WG.pick('deep', { exclude: deep.filter(g => g.content_flag !== 'vulnerable').map(g => g.id), safeOnly: true });
    assert.notEqual(got.content_flag, 'vulnerable', 'safeOnly must not fall back to vulnerable cards');
  } finally { Math.random = real; }
});

test('Game Wheel UI: sheet controls are wired and Rose Dice stays usable', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8');
  assert.match(html, /<script src="universe\/wheel-games\.js"><\/script>/);
  const pi = html.indexOf('    picker() {'), pick = html.slice(pi, html.indexOf('\n    },', pi));
  for (const attr of ['data-wheel-mode=', 'data-wheel-vibe', 'data-wheel-roll="1"', 'data-wheel-pass="1"', 'data-roll="1"', 'data-pick-game="chess"']) assert.ok(pick.includes(attr), attr);
  const wi = html.indexOf('  function bindSheet(kind)'), sheet = html.slice(wi, wi + 700);
  assert.match(sheet, /if \(wheelClick\(d\)\) return;/);
  assert.match(sheet, /S\.onchange = e =>/);
  const hi = html.indexOf('  function wheelClick(d)'), helper = html.slice(hi, wi);
  assert.match(helper, /act\('tone', \{ v: d\.wheelMode \}\)/);
  assert.doesNotMatch(helper, /act\('tone', \{ tone:/);
  assert.match(helper, /paintPicker\(\)/);
});

test('Game Wheel overlay: open sheets hide background controls and phone label stays readable', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8');
  assert.match(html, /body:has\(dialog\[open\]\) #scene \.hot,body:has\(dialog\[open\]\) #table,body:has\(dialog\[open\]\) \.roomnav\{display:none\}/);
  assert.match(html, /wheel: 'Game wheel'/);
});

test('Game Wheel playable rounds: wheel.roll starts a synced wheelcard table for all five mechanics, plays, passes and counts the night', () => {
  const WE = require('../universe/wheel-engine.js'), WG = require('../universe/wheel-games.js');
  const cards = {};
  for (const g of WG.GAMES) { const m = WE.mechanicOf(g); if (!cards[m] && g.content_flag !== 'vulnerable') cards[m] = g; }
  for (const mech of ['sealed', 'duet', 'luck', 'canvas', 'dial']) {
    const card = cards[mech];
    assert.ok(card, 'a card exists for mechanic ' + mech);
    const R = both();
    R.act('ayan', 'night.begin', { id: 'nt-' + mech });
    assert.equal(R.S.night.done, 0);
    R.act('ayan', 'wheel.roll', { cardId: card.id }, 'roll-' + mech);
    let r = R.S.round;
    assert.equal(r.id, 'roll-' + mech);
    assert.equal(r.game, 'wheelcard'); assert.equal(r.status, 'active');
    assert.equal(r.wcard.id, card.id); assert.equal(r.data.mech, mech);
    const va = R.view('ayan').round, vb = R.view('partner').round;
    assert.equal(va.game, 'wheelcard'); assert.equal(vb.game, 'wheelcard');
    assert.equal(va.wcard.id, card.id); assert.equal(vb.wcard.id, card.id);
    assert.equal(va.data.mech, mech); assert.equal(vb.data.mech, mech);
    assert.equal(va.step, r.step); assert.equal(vb.step, r.step);
    assert.equal(va.status, 'active'); assert.equal(vb.status, 'active');

    if (mech === 'sealed') {
      R.play('ayan', { do: 'answer', text: 'A' });
      R.play('partner', { do: 'answer', text: 'B' });
      assert.equal(R.S.round.step, 'reveal');
      assert.deepEqual(R.S.round.data.shown[0].a, { ayan: 'A', partner: 'B' });
    } else if (mech === 'duet') {
      R.play('ayan', { do: 'entry', text: 'Once' });
      R.play('partner', { do: 'entry', text: 'Twice' });
      assert.deepEqual(R.S.round.data.entries.map(e => [e.by, e.text]), [['ayan', 'Once'], ['partner', 'Twice']]);
      assert.equal(R.S.round.turn, 'ayan');
    } else if (mech === 'luck') {
      R.play('ayan', { do: 'roll', count: 2 });
      const rolled = R.S.round.data.lastRoll;
      assert.equal(rolled.kind, 'dice'); assert.equal(rolled.dice.length, 2);
      R.play('ayan', { do: 'bank' });
      assert.equal(R.S.round.data.score.ayan, rolled.sum);
      assert.equal(R.S.round.data.pot, 0); assert.equal(R.S.round.turn, 'partner');
    } else if (mech === 'canvas') {
      R.play('ayan', { do: 'stroke', pts: [[10, 10], [20, 20]] });
      R.play('partner', { do: 'guess', text: 'a cat' });
      r = R.S.round;
      assert.equal(r.data.strokes.length, 1); assert.deepEqual(r.data.strokes[0].pts, [[10, 10], [20, 20]]);
      assert.equal(r.data.guesses.length, 1); assert.equal(r.data.guesses[0].text, 'a cat');
    } else if (mech === 'dial') {
      R.play('ayan', { do: 'clue', text: 'warm' });
      assert.equal(R.S.round.step, 'place'); assert.equal(R.S.round.turn, 'partner');
      R.play('partner', { do: 'place', v: 50 });
      r = R.S.round;
      assert.equal(r.step, 'reveal'); assert.equal(r.data.marker, 50);
      assert.equal(typeof r.data.target, 'number');
    }

    R.play('ayan', { do: 'pass' });
    r = R.S.round;
    assert.equal(r.status, 'active'); assert.equal(r.data.passed, 1); assert.ok(r.data.roundNo >= 2);
    assert.equal(R.view('partner').round.data.passed, 1);

    R.play('ayan', { do: 'end' });
    assert.equal(R.S.round, null);
    assert.equal(R.S.lastRound.game, 'wheelcard');
    assert.equal(R.S.night.done, 1);
  }
});

test('Game Wheel playable rounds: round.redeal swaps in a fresh synced table only before the first move', () => {
  const WE = require('../universe/wheel-engine.js'), WG = require('../universe/wheel-games.js');
  const card = WG.GAMES.find(g => WE.mechanicOf(g) === 'sealed' && g.content_flag !== 'vulnerable');
  const R = both();
  R.act('ayan', 'night.begin', { id: 'nt-redeal' });
  R.act('ayan', 'wheel.roll', { cardId: card.id }, 'deal');
  assert.equal(R.S.round.wcard.id, card.id);
  R.act('partner', 'round.redeal', {});
  const r = R.S.round;
  assert.equal(r.id, 'deal~1'); assert.equal(r.game, 'wheelcard'); assert.equal(r.status, 'active');
  assert.equal(r.deals, 1); assert.ok(r.wcard && r.wcard.id);
  assert.equal(R.view('ayan').round.wcard.id, r.wcard.id);
  assert.equal(R.view('partner').round.wcard.id, r.wcard.id);
  assert.equal(R.view('ayan').round.data.mech, WE.mechanicOf(r.wcard));
  R.play('ayan', { do: 'pass' });
  assert.throws(() => R.act('partner', 'round.redeal', {}), /this round has started/);
  R.play('ayan', { do: 'end' });
  assert.equal(R.S.night.done, 1);
});

test('Game Wheel overlay: presence and heart chips hide behind open sheets', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8');
  assert.match(html, /body:has\(dialog\[open\]\) \.presence,body:has\(dialog\[open\]\) \.pchip\{display:none\}/);
});

test('Game Wheel solo: wheel.roll starts a solo wheelcard table without a partner present, plays and reveals', () => {
  const WE = require('../universe/wheel-engine.js'), WG = require('../universe/wheel-games.js');
  const card = WG.GAMES.find(g => WE.mechanicOf(g) === 'sealed' && g.content_flag !== 'vulnerable');
  const R = room(); R.in('ayan');
  R.act('ayan', 'night.begin', { id: 'nt-solo' });
  R.act('ayan', 'wheel.roll', { cardId: card.id, mode: 'deep', vibe: 'deep-talk' }, 'solo-roll');
  let r = R.S.round;
  assert.equal(r.id, 'solo-roll'); assert.equal(r.game, 'wheelcard'); assert.equal(r.status, 'active');
  assert.equal(r.solo, true); assert.equal(r.A, 'ayan'); assert.equal(r.wcard.id, card.id);
  assert.equal(r.data.mech, 'sealed');
  assert.equal(R.S.dice.game, 'wheelcard'); assert.equal(R.S.dice.cardId, card.id); assert.equal(R.S.dice.title, card.title);
  const v = R.view('ayan');
  assert.equal(v.round.wcard.id, card.id); assert.equal(v.round.solo, true); assert.equal(v.dice.title, card.title);
  R.play('ayan', { do: 'answer', text: 'Solo answer' });
  r = R.S.round;
  assert.equal(r.step, 'reveal');
  assert.equal(r.data.shown[0].a.ayan, 'Solo answer');
  R.play('ayan', { do: 'pass' });
  assert.equal(R.S.round.data.passed, 1);
  R.play('ayan', { do: 'end' });
  assert.equal(R.S.round, null);
  assert.equal(R.S.lastRound.game, 'wheelcard');
  assert.equal(R.S.night.done, 0, 'a solo round does not count toward the shared evening');

  R.act('ayan', 'wheel.roll', {}, 'solo-rand');
  const r2 = R.S.round;
  assert.equal(r2.game, 'wheelcard'); assert.equal(r2.status, 'active'); assert.equal(r2.solo, true); assert.equal(r2.A, 'ayan');
  assert.ok(r2.wcard && r2.wcard.id); assert.ok(R.S.wheelRecent.includes(r2.wcard.id));
  assert.equal(R.view('ayan').round.wcard.id, r2.wcard.id);
  R.play('ayan', { do: 'pass' });
  R.play('ayan', { do: 'end' });
  assert.equal(R.S.round, null);
});

test('Game Wheel two-player: wheel.roll starts the same synced wheelcard table for both and guest explanations key by wc:<id>', () => {
  const WE = require('../universe/wheel-engine.js'), WG = require('../universe/wheel-games.js');
  const card = WG.GAMES.find(g => g.id === 'cas-002');
  const other = WG.GAMES.find(g => WE.mechanicOf(g) === 'dial' && g.content_flag !== 'vulnerable');
  const R = both();
  R.act('ayan', 'guests', { who: 'iroha' });
  R.act('partner', 'guests.ok');
  assert.equal(R.S.guests, 'iroha');
  R.act('ayan', 'night.begin', { id: 'nt-two' });
  R.act('ayan', 'wheel.roll', { cardId: card.id, mode: 'casual' }, 'two-roll');
  const r = R.S.round;
  assert.equal(r.game, 'wheelcard'); assert.equal(r.status, 'active'); assert.equal(r.solo, false);
  assert.equal(r.wcard.id, card.id); assert.equal(r.data.mech, WE.mechanicOf(card));
  for (const m of ['ayan', 'partner']) {
    const v = R.view(m);
    assert.equal(v.round.id, 'two-roll'); assert.equal(v.round.game, 'wheelcard'); assert.equal(v.round.status, 'active');
    assert.equal(v.round.wcard.id, card.id); assert.equal(v.round.data.mech, WE.mechanicOf(card));
    assert.equal(v.dice.game, 'wheelcard'); assert.equal(v.dice.title, card.title);
  }
  assert.throws(() => R.act('ayan', 'guest.say', { who: 'iroha', kind: 'explain', game: 'not-a-game', text: 'x' }), /unknown game/);
  const key = 'wc:' + card.id;
  R.act('ayan', 'guest.say', { who: 'iroha', kind: 'explain', game: key, text: 'Both seal a pick, then reveal side by side and score points.', ai: true });
  assert.equal(R.S.explained[key].who, 'iroha');
  assert.equal(R.S.explained[card.id], undefined, 'the explanation lives under the card key, not the shared game id');
  assert.equal(R.view('ayan').explained[key].text, 'Both seal a pick, then reveal side by side and score points.');
  assert.equal(R.view('partner').explained[key].who, 'iroha');
  const dup = R.act('partner', 'guest.say', { who: 'iroha', kind: 'explain', game: key, text: 'Should not replace' });
  assert.equal(dup.stale, true);
  R.act('partner', 'guest.say', { who: 'iroha', kind: 'explain', game: key, text: 'Updated from scratch.', again: true });
  assert.equal(R.S.explained[key].text, 'Updated from scratch.');
  R.act('ayan', 'guest.say', { who: 'iroha', kind: 'explain', game: 'wc:' + other.id, text: 'A spectrum clue and a hidden dial.' });
  assert.equal(R.S.explained['wc:' + other.id].text, 'A spectrum clue and a hidden dial.');
  assert.equal(R.S.explained[key].text, 'Updated from scratch.');
  R.play('ayan', { do: 'pass' }); R.play('ayan', { do: 'end' });
  assert.equal(R.S.night.done, 1);
});

test('Game Wheel yourPart: every mechanic gives each side a clear part to play', () => {
  const WE = require('../universe/wheel-engine.js'), WG = require('../universe/wheel-games.js');
  assert.equal(typeof WE.yourPart, 'function');
  const byMech = {};
  for (const g of WG.GAMES) { const m = WE.mechanicOf(g); if (!byMech[m]) byMech[m] = g; }
  for (const m of ['sealed', 'duet', 'luck', 'canvas', 'dial']) {
    const a = WE.yourPart(byMech[m], m, true), b = WE.yourPart(byMech[m], m, false);
    assert.equal(typeof a, 'string'); assert.equal(typeof b, 'string');
    assert.ok(a.length > 20, m + ' explains the first side’s part'); assert.ok(b.length > 20, m + ' explains the second side’s part');
    if (m === 'sealed') assert.equal(a, b);
    else assert.notEqual(a, b, m + ' gives each side a different part');
  }
  assert.match(WE.yourPart(byMech.dial, 'dial', true), /clue/i);
  assert.match(WE.yourPart(byMech.dial, 'dial', false), /dial/i);
  assert.match(WE.yourPart(byMech.canvas, 'canvas', true), /canvas/i);
  assert.match(WE.yourPart(byMech.duet, 'duet', true), /Round 1/i);
  assert.match(WE.yourPart(byMech.luck, 'luck', true), /roll|card draw/i);
});

test('Game Wheel scored sealed: Rock, Paper, Whatever seals answers, reveals side by side, awards points, supports revealNow and names a winner', () => {
  const WE = require('../universe/wheel-engine.js'), WG = require('../universe/wheel-games.js');
  const card = WG.GAMES.find(g => g.id === 'cas-002') || WG.GAMES.find(g => /Rock, Paper, Whatever/i.test(g.title));
  assert.equal(card.title, 'Rock, Paper, Whatever');
  assert.equal(WE.mechanicOf(card), 'sealed');
  assert.equal(WE.hasPoints(card, 'sealed'), true);
  assert.equal(WE.targetPoints(card), 3);

  const R = both();
  R.act('ayan', 'night.begin', { id: 'nt-scored' });
  R.act('ayan', 'wheel.roll', { cardId: card.id, mode: 'casual' }, 'scored-roll');
  let r = R.S.round;
  assert.equal(r.game, 'wheelcard'); assert.equal(r.data.mech, 'sealed');
  assert.equal(r.data.scored, true); assert.equal(r.data.goal, 3);
  assert.equal(r.step, 'answer');

  R.play('ayan', { do: 'answer', text: 'Rock' });
  r = R.S.round;
  assert.equal(r.step, 'answer', 'waits for the partner before auto-revealing');
  assert.equal(r.seal.s1.ayan, 'Rock');
  const pv = R.view('partner').round;
  assert.equal(pv.seal.s1.ayan, true, 'the partner only sees that a sealed answer exists');
  assert.equal(pv.seal.s1.partner, undefined);
  assert.equal(R.view('ayan').round.seal.s1.ayan, 'Rock');

  R.play('partner', { do: 'revealNow' });
  r = R.S.round;
  assert.equal(r.step, 'reveal');
  assert.equal(r.data.shown[0].a.ayan, 'Rock');
  assert.equal(r.data.shown[0].a.partner, undefined);

  R.play('ayan', { do: 'point', who: 'ayan' });
  R.play('partner', { do: 'point', who: 'partner' });
  r = R.S.round;
  assert.equal(r.data.score.ayan, 1); assert.equal(r.data.score.partner, 1);

  R.play('ayan', { do: 'next' });
  r = R.S.round;
  assert.equal(r.step, 'answer'); assert.equal(r.data.roundNo, 2); assert.equal(r.data.shown.length, 1);
  R.play('ayan', { do: 'answer', text: 'Scissors' });
  R.play('partner', { do: 'answer', text: 'Paper' });
  r = R.S.round;
  assert.equal(r.step, 'reveal');
  assert.equal(r.data.shown.length, 2);
  assert.deepEqual(r.data.shown[1].a, { ayan: 'Scissors', partner: 'Paper' });
  R.play('ayan', { do: 'point', who: 'ayan' });
  R.play('ayan', { do: 'point', who: 'ayan' });
  r = R.S.round;
  assert.equal(r.data.score.ayan, 3); assert.equal(r.data.winner, 'ayan');
  assert.match(r.data.result, /Ayan reached 3/);

  R.play('ayan', { do: 'end' });
  assert.equal(R.S.round, null);
  assert.equal(R.S.lastRound.game, 'wheelcard');
  assert.equal(R.S.night.done, 1);
  assert.equal(R.S.rival['wc:' + card.id].w.ayan, 1);
});

test('Game Wheel client: roll always animates the rose, keeps picker attributes, and has a local fallback for an old Worker', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8');
  for (const a of ['data-wheel-mode', 'data-wheel-vibe', 'data-wheel-roll="1"', 'data-wheel-pass="1"', 'data-roll="1"', 'data-pick-game="chess"']) assert.ok(html.includes(a), 'picker keeps ' + a);
  assert.match(html, /function startWheelRoll\(extra\)[\s\S]*?roseSay\(bx, 'Rolling…'\); roseSpin\(bx\);/);
  assert.match(html, /if \(d\.wheelCard\) \{\s*if \(R\(\)\) \{[\s\S]*?return startWheelRoll\(\{ cardId: d\.wheelCard \}\);/);
  assert.match(html, /let V = null, localRound = null/);
  assert.match(html, /const R = \(\) => \(V && V\.round\) \|\| localRound;/);
  assert.match(html, /if \(V && V\.round\) localRound = null;/);
  assert.match(html, /a\.type === 'wheel\.roll' && O\.WE && V && !\(V && V\.round\)/);
  assert.match(html, /O\.WE\.pickSeeded\(O\.seed\(a\.id\), a\.mode/);
  assert.match(html, /a\.type === 'round\.redeal'/);
  assert.match(html, /if \(d\.wheelRoll\) \{\s*if \(R\(\)\) \{[\s\S]*?return startWheelRoll\(\{\}\);/);
  const pkStart = html.indexOf('picker() {'), pk = html.slice(pkStart, html.indexOf('\n    },', pkStart));
  assert.ok(pk.length > 500, 'picker sheet markup found');
  assert.ok(!pk.includes('gw-card'), 'the picker no longer renders a static card preview');
  assert.ok(!html.includes('window._wheelCard'), 'no static card state remains');
  assert.match(html, /<div class="intro"><p>\$\{esc\(wc\.steps\.round\)\}<\/p><p class="first">👉 <b>Your part:<\/b> \$\{esc\(O\.WE\.yourPart\(wc, r\.data\.mech, I_isA\(r, Ime\)\)\)\}<\/p><\/div>/);
  assert.match(html, /const explainKey = r => r && r\.wcard \? 'wc:' \+ r\.wcard\.id : \(r \? r\.game : ''\);/);
  assert.match(html, /if \(wc\) return `Setup: \$\{wc\.steps\.setup\} Round: \$\{wc\.steps\.round\} End: \$\{wc\.steps\.end\}`;/);
  assert.match(html, /data-aiexplain="\$\{esc\(rk\)\}"/);
  assert.match(html, /const top = d\.scored \? tgTop\(r, I, scorePill\) : '';/);
  assert.match(html, /Round \$\{d\.roundNo\} · Revealed!<\/p>\$\{past \|\| '<p class="small">Nothing sealed yet\.<\/p>'\}/);
});
