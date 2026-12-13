/* Our Little Universe: quick light games for two (12 Dec 2026). Pure rules over plain JSON, shared by the server and the page.
   This or That, Would You Rather, Mind Meld, Category Sprint, Twenty Questions, Rising Numbers, Fib or Fact, Emoji Riddle and
   Word of the Day. Anything one player must not see yet (picks, secret answers, hands) lives in r.secret or the owner's r.priv
   until it is revealed. All prompts are newly written. */
(function (g) {
  'use strict';
  const E = m => { const e = new Error(m); e.room = 1; throw e; };
  const other = (r, m) => m === r.A ? r.B : r.A;
  const shuffle = (rnd, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clean = (s, n = 80) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
  const norm = s => clean(s).toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  const finish = (r, w, text) => { r.data.winner = w || null; r.data.result = text; r.step = 'done'; r.turn = null; };
  const priv = (r, m) => (r.priv && (r.priv[m] = r.priv[m] || {})) || {};
  const common = (r, m, a, nm) => { if (a.do === 'resign' && r.step !== 'done') { finish(r, null, nm(m) + ' ends the game.'); return 1; } if (a.do === 'end' && r.step === 'done') return 2; return 0; };

  // ---------- content ----------
  const TT = [['Sunrise', 'Sunset'], ['Tea', 'Coffee'], ['Mountains', 'Sea'], ['Rain on the window', 'Snow outside'], ['Books', 'Films'], ['Cats', 'Dogs'], ['Sweet', 'Savoury'],
    ['Train journey', 'Road trip'], ['Early bird', 'Night owl'], ['Text', 'Call'], ['Museum', 'Theme park'], ['Pancakes', 'Waffles'], ['Stars', 'City lights'], ['Summer', 'Winter'],
    ['Cosy night in', 'Night out'], ['Plan everything', 'Go with the flow'], ['Window seat', 'Aisle seat'], ['Handwritten letter', 'Long voice note'], ['Old songs', 'New songs'],
    ['Breakfast for dinner', 'Dinner for breakfast'], ['Map', 'Get a little lost'], ['Forest cabin', 'Beach hut'], ['Big party', 'Small table of friends'], ['Spicy', 'Mild'],
    ['Cinema', 'Sofa and a film'], ['Morning walk', 'Midnight walk'], ['Bubble tea', 'Hot chocolate'], ['Board game', 'Video game'], ['Photos', 'Memories only'], ['Moon', 'Sun'],
      ['Ice cream', 'Cake'], ['Bath', 'Shower'], ['Sunrise call', 'Midnight call'], ['Rollercoaster', 'Ferris wheel'], ['Mountains at dawn', 'Beach at dusk'], ['Pizza', 'Pasta'], ['Library', 'Bookshop'], ['Thunderstorm', 'Snowfall'], ['Hug', 'Hand-holding'], ['Window open', 'Window closed'], ['Paper book', 'E-reader'], ['Comedy', 'Romance'], ['Dancing', 'Singing'], ['Picnic', 'Restaurant'], ['Socks in bed', 'No socks ever'], ['Chocolate', 'Crisps'], ['Big city', 'Small town'], ['Morning person', 'Afternoon person'], ['Puzzle', 'Video call game'], ['Plants', 'Pets'], ['Strawberry', 'Mango'], ['Mountains of pillows', 'One perfect pillow'], ['Fireworks', 'Candles'], ['Long walks', 'Long drives'], ['Homemade', 'Takeaway'], ['Surprise', 'Planned'], ['Polaroid', 'Phone photo'], ['Tea in a mug', 'Tea in a cup'], ['Sunglasses', 'Hat'], ['Moonlight', 'Fairy lights'], ['Holiday at home', 'Holiday abroad'], ['Old film', 'New film'], ['Cinnamon', 'Vanilla'], ['Knowing the ending', 'Being surprised'], ['Rain boots', 'Barefoot'], ['Postcard', 'Voice note'], ['Birthday cake', 'Birthday breakfast'], ['Sleep in', 'Watch the sunrise'], ['Ghost story', 'Fairy tale'], ['Stars', 'Clouds']];
  const WYR = [['live by the sea', 'live in the mountains'], ['always know the time without a clock', 'always know the way without a map'], ['have a pet dragon the size of a cat', 'have a cat the size of a dragon'],
    ['speak every language', 'play every instrument'], ['relive your best day once', 'see one day of your future'], ['never wait in a queue again', 'never be stuck in traffic again'],
    ['have a rewind button for 10 seconds', 'have a pause button for 10 minutes'], ['visit space for a day', 'visit the deep ocean for a day'], ['only whisper', 'only sing'],
    ['have a tiny garden on your balcony', 'have a huge library in your room'], ['be able to talk to animals', 'be able to read any book in a minute'], ['always have perfect hair', 'always have perfect shoes'],
    ['eat only noodles for a month', 'eat only rice for a month'], ['have a personal soundtrack everyone hears', 'have subtitles under everything you say'], ['travel back 100 years', 'travel forward 100 years'],
    ['have a teleport that only works once a day', 'a flying carpet that is very slow'], ['give up music', 'give up films'], ['live in a treehouse', 'live on a houseboat'],
    ['be famous for something silly', 'be unknown for something great'], ['meet your favourite character', 'live one day in their world'],
      ['have a garden that grows any food', 'have a kitchen that cooks anything'], ['live one year in a castle', 'live one year on a boat'], ['always have warm socks', 'always have a cold drink'], ['know every song’s lyrics', 'know every film’s plot'], ['have breakfast in Paris', 'have dinner in Tokyo'], ['be a famous chef', 'be a famous singer'], ['have a cat that talks', 'have a dog that writes poetry'], ['swim with dolphins', 'ride an elephant'], ['have endless free books', 'have endless free flights'], ['live without music', 'live without colour'], ['wake up at 5 a.m. every day', 'go to bed at 3 a.m. every day'], ['have a secret room', 'have a secret garden'], ['speak to the past', 'send a letter to the future'], ['only eat sweet food', 'only eat salty food'], ['see the northern lights', 'see a total eclipse'], ['live in a big city', 'live in a tiny village'], ['be invisible for a day', 'fly for a day'], ['have a perfect memory', 'be able to forget anything you choose'], ['always be early', 'never need to be anywhere'], ['get a handwritten letter every week', 'get a surprise call every week'], ['have a tiny house by the sea', 'a big house in the forest'], ['know what animals think', 'know what babies think'], ['live in a world of musicals', 'live in a world of cartoons'], ['have every holiday be a beach holiday', 'have every holiday be a snow holiday'], ['travel by hot-air balloon', 'travel by submarine'], ['have a robot butler', 'have a magical cat'], ['be the funniest person in the room', 'be the kindest'], ['be able to pause the rain', 'be able to pause the sun'], ['have a personal chef', 'have a personal driver'], ['skip winter', 'skip summer'], ['read minds once a day', 'see the future once a year'], ['have a theme park in your garden', 'have a cinema in your bedroom'], ['learn to draw anything', 'learn to dance anything'], ['have one perfect day repeat once a year', 'have a new surprise day every month'], ['live on the moon', 'live under the sea'], ['have a library of every book', 'have a wardrobe of every outfit'], ['meet a dinosaur', 'meet a dragon'], ['eat pizza for breakfast forever', 'eat cereal for dinner forever'], ['sing everything you say for a day', 'dance every time you walk for a day'], ['write a famous book', 'paint a famous painting']];
  const CATS = ['A food', 'An animal', 'A country or city', 'Something in a kitchen', 'A job', 'A colour or shade', 'A film or show', 'Something soft', 'A sport or game', 'A brand',
    'Something in the sky', 'A musical instrument', 'A body part', 'Something cold', 'A name', 'Something you pack for a trip', 'A school subject', 'A drink', 'A plant or flower', 'Something round',
      'A fruit', 'Something in a bathroom', 'A city', 'Something that makes noise', 'Something sweet', 'A hobby', 'Something in a school', 'A cartoon character', 'Something you wear', 'Something in a garden', 'An insect or bug', 'A breakfast food', 'A vehicle', 'A word that means happy', 'Something in the ocean', 'A dessert', 'A famous person', 'A board game', 'Something with wheels', 'A holiday or festival', 'Something in a bedroom', 'A smell', 'Something you find at the beach', 'A type of weather', 'Something tiny'];
  const LETTERS = 'ABCDEFGHILMNOPRSTW';
  const WOTD = ['lantern', 'harvest', 'blossom', 'compass', 'meadow', 'whisper', 'journey', 'orchard', 'velvet', 'galaxy', 'pillow', 'thunder', 'cinnamon', 'harbour', 'teapot', 'gravity',
    'pebble', 'crystal', 'kettle', 'sunrise', 'comet', 'lagoon', 'marble', 'picnic', 'puzzle', 'rainbow', 'scarf', 'shadow', 'violin', 'window', 'balloon', 'biscuit', 'candle', 'feather',
    'garden', 'island', 'jigsaw', 'ladder', 'magnet', 'nectar', 'origami', 'pocket', 'quartz', 'riddle', 'saddle', 'tunnel', 'umbrella', 'voyage', 'walnut', 'zipper', 'anchor', 'breeze',
    'castle', 'dragon', 'ember', 'falcon', 'glacier', 'hammock', 'iceberg', 'jungle'];
  const dayNo = t => Math.floor((t || Date.now()) / 864e5);

  // ---------- pick-and-reveal: This or That, Would You Rather ----------
  const pickGame = (list, n, predict) => ({
    start(r, rnd) { r.secret = { picks: [] }; r.data = { cards: shuffle(rnd, list).slice(0, n), i: 0, in: {}, shown: [], same: 0, guessed: { [r.A]: 0, [r.B]: 0 } }; r.step = 'pick'; r.turn = null; },
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; const d = r.data;
      if (a.do === 'finish' && r.step !== 'done') return void finish(r, leader(), summary());
      if (r.step !== 'pick' || a.do !== 'pick') E('not now'); const i = +a.i; if (i !== 0 && i !== 1) E('pick one side');
      const gs = predict ? +a.w : null; if (predict && gs !== 0 && gs !== 1) E('guess what your partner picked too');
      const sec = r.secret.picks[d.i] = r.secret.picks[d.i] || {}; sec[m] = { i, g: gs }; d.in[m] = true; priv(r, m).mine = i;
      if (!d.in[r.A] || !d.in[r.B]) return;
      const A = sec[r.A], B = sec[r.B], row = { c: d.cards[d.i], p: { [r.A]: A.i, [r.B]: B.i } };
      if (A.i === B.i) d.same++; if (predict) { if (A.g === B.i) d.guessed[r.A]++; if (B.g === A.i) d.guessed[r.B]++; row.g = { [r.A]: A.g, [r.B]: B.g }; }
      d.shown.push(row); d.in = {}; d.i++; [r.A, r.B].forEach(x => { delete priv(r, x).mine; });
      if (d.i >= d.cards.length) finish(r, leader(), summary());
      function leader() { return predict && d.guessed[r.A] !== d.guessed[r.B] ? (d.guessed[r.A] > d.guessed[r.B] ? r.A : r.B) : null; }
      function summary() { const t = `You matched on ${d.same} of ${d.shown.length}.`; if (!predict) return t; const ga = d.guessed[r.A], gb = d.guessed[r.B];
        return t + ` Guessed right: ${nm(r.A)} ${ga}, ${nm(r.B)} ${gb}.` + (ga === gb ? ' A tie.' : ' ' + nm(ga > gb ? r.A : r.B) + ' reads the other better.'); } }
  });
  const thisthat = pickGame(TT, 10, false), wyr = pickGame(WYR, 8, true);

  // ---------- Mind Meld: both say a word; keep going until you say the same one ----------
  const meld = {
    start(r) { r.secret = { w: {} }; r.data = { rounds: [], in: {}, max: 10 }; r.step = 'say'; r.turn = null; },
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; const d = r.data; if (r.step !== 'say' || a.do !== 'say') E('not now');
      const w = clean(a.text, 30); if (!norm(w)) E('type a word'); if (d.rounds.some(x => norm(x[r.A]) === norm(w) || norm(x[r.B]) === norm(w))) E('that word was already said');
      r.secret.w[m] = w; d.in[m] = true; priv(r, m).mine = w; if (!d.in[r.A] || !d.in[r.B]) return;
      const row = { [r.A]: r.secret.w[r.A], [r.B]: r.secret.w[r.B] }; d.rounds.push(row); d.in = {}; r.secret.w = {}; [r.A, r.B].forEach(x => { delete priv(r, x).mine; });
      if (norm(row[r.A]) === norm(row[r.B])) return void finish(r, null, `Mind meld! You both said “${row[r.A]}” in ${d.rounds.length} round${d.rounds.length === 1 ? '' : 's'}.`);
      if (d.rounds.length >= d.max) finish(r, null, `No meld in ${d.max} rounds this time. Closest pair: “${row[r.A]}” and “${row[r.B]}”.`); }
  };

  // ---------- Category Sprint: one letter, five categories, ninety seconds ----------
  const sprint = {
    start(r, rnd) { r.secret = { ans: {} }; r.data = { letter: LETTERS[Math.floor(rnd() * LETTERS.length)], cats: shuffle(rnd, CATS).slice(0, 5), in: {}, score: {} }; r.step = 'write'; r.turn = null; r.timer = { until: (r.at || Date.now()) + 90000, soft: true }; },
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; const d = r.data; if (r.step !== 'write' || a.do !== 'answers') E('not now');
      const f = (Array.isArray(a.fields) ? a.fields : []).slice(0, 5).map(x => clean(x, 40)); while (f.length < 5) f.push('');
      r.secret.ans[m] = f; d.in[m] = true; priv(r, m).mine = f; if (!d.in[r.A] || !d.in[r.B]) return;
      const L = d.letter.toLowerCase(), A = r.secret.ans[r.A], B = r.secret.ans[r.B], ok = s => norm(s).startsWith(L);
      d.answers = { [r.A]: A, [r.B]: B }; d.pts = { [r.A]: [], [r.B]: [] };
      for (let j = 0; j < 5; j++) { const same = ok(A[j]) && ok(B[j]) && norm(A[j]) === norm(B[j]); d.pts[r.A][j] = ok(A[j]) ? (same ? 1 : 2) : 0; d.pts[r.B][j] = ok(B[j]) ? (same ? 1 : 2) : 0; }
      [r.A, r.B].forEach(x => { d.score[x] = d.pts[x].reduce((n, v) => n + v, 0); delete priv(r, x).mine; }); r.timer = null;
      const sa = d.score[r.A], sb = d.score[r.B]; finish(r, sa === sb ? null : sa > sb ? r.A : r.B, `${nm(r.A)} ${sa}, ${nm(r.B)} ${sb}. Two points for each answer starting with ${d.letter}, one if you both wrote the same thing.` + (sa === sb ? ' A tie.' : '')); }
  };

  // ---------- Twenty Questions: one thinks of something, the other asks yes/no questions ----------
  const twenty = {
    start(r) { r.secret = {}; r.data = { thinker: r.A, qs: [], max: 20, guesses: 0 }; r.step = 'think'; r.turn = r.A; },
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; const d = r.data, asker = other(r, d.thinker);
      if (a.do === 'think' && r.step === 'think') { if (m !== d.thinker) E('your partner is thinking'); const w = clean(a.text, 40); if (!norm(w)) E('type the thing you are thinking of');
        r.secret.thing = w; priv(r, m).thing = w; r.step = 'ask'; r.turn = asker; return; }
      if (a.do === 'ask' && r.step === 'ask') { if (m !== asker) E('your partner is asking'); const q = clean(a.text, 120); if (!q) E('type a yes/no question'); d.qs.push({ q, a: null }); r.step = 'answer'; r.turn = d.thinker; return; }
      if (a.do === 'reply' && r.step === 'answer') { if (m !== d.thinker) E('not your question to answer'); const v = ['yes', 'no', 'sometimes', 'unknown'].includes(a.w) ? a.w : E('answer yes, no, sometimes or not sure');
        d.qs[d.qs.length - 1].a = v; if (d.qs.length >= d.max) return void finish(r, d.thinker, `Twenty questions used. It was “${r.secret.thing}”. ${nm(d.thinker)} wins.`); r.step = 'ask'; r.turn = asker; return; }
      if (a.do === 'guess' && (r.step === 'ask')) { if (m !== asker) E('your partner is guessing'); const w = clean(a.text, 40); if (!norm(w)) E('type your guess'); d.guesses++; d.qs.push({ q: 'Is it “' + w + '”?', a: null, guess: true });
        if (norm(w) === norm(r.secret.thing)) { d.qs[d.qs.length - 1].a = 'yes'; return void finish(r, asker, `${nm(asker)} got it in ${d.qs.length}: “${r.secret.thing}”.`); }
        r.step = 'answer'; r.turn = d.thinker; return; }
      if (a.do === 'reveal' && r.step === 'answer' && m === d.thinker) { const last = d.qs[d.qs.length - 1]; last.a = 'yes'; return void finish(r, asker, `Close enough! It was “${r.secret.thing}”. ${nm(asker)} wins.`); }
      E('not now'); }
  };

  // ---------- Rising Numbers: play your cards from 1–100 in rising order, together, without saying them ----------
  const rising = {
    start(r, rnd) { const deck = shuffle(rnd, Array.from({ length: 100 }, (_, i) => i + 1)), hand = { [r.A]: deck.slice(0, 3).sort((x, y) => x - y), [r.B]: deck.slice(3, 6).sort((x, y) => x - y) };
      r.secret = { hand }; [r.A, r.B].forEach(m => { priv(r, m).hand = hand[m].slice(); }); r.data = { pile: [], lives: 3, left: { [r.A]: 3, [r.B]: 3 }, lost: [] }; r.step = 'play'; r.turn = null; },
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; const d = r.data; if (r.step !== 'play' || a.do !== 'lay') E('not now');
      const h = r.secret.hand[m]; if (!h.length) E('your hand is empty'); const card = h.shift(); d.pile.push({ by: m, v: card });
      const o = other(r, m), lower = r.secret.hand[o].filter(v => v < card);
      if (lower.length) { d.lives--; d.lost.push({ card, under: lower.slice() }); r.secret.hand[o] = r.secret.hand[o].filter(v => v > card); lower.forEach(v => d.pile.push({ by: o, v, out: true })); }
      [r.A, r.B].forEach(x => { priv(r, x).hand = r.secret.hand[x].slice(); d.left[x] = r.secret.hand[x].length; });
      if (d.lives <= 0) return void finish(r, null, 'Out of lives this time. The numbers were closer than they looked.');
      if (!d.left[r.A] && !d.left[r.B]) finish(r, null, (d.lost.length ? `All the cards are down, with ${d.lives} ${d.lives === 1 ? 'life' : 'lives'} left.` : `All six played in rising order with ${d.lives} ${d.lives === 1 ? 'life' : 'lives'} left. In sync!`)); }
  };

  // ---------- Fib or Fact: tell something about yourself; your partner says fib or fact ----------
  const fib = {
    start(r) { r.secret = {}; r.data = { teller: r.A, rounds: [], max: 6, score: { [r.A]: 0, [r.B]: 0 } }; r.step = 'tell'; r.turn = r.A; },
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; const d = r.data, judge = other(r, d.teller);
      if (a.do === 'tell' && r.step === 'tell') { if (m !== d.teller) E('your partner is telling'); const s = clean(a.text, 160); if (s.length < 4) E('write a sentence about yourself'); if (a.w !== 'fact' && a.w !== 'fib') E('mark it fact or fib');
        r.secret.truth = a.w; priv(r, m).truth = a.w; d.line = s; r.step = 'judge'; r.turn = judge; return; }
      if (a.do === 'judge' && r.step === 'judge') { if (m !== judge) E('your partner is judging'); if (a.w !== 'fact' && a.w !== 'fib') E('fact or fib?');
        const right = a.w === r.secret.truth; if (right) d.score[judge]++; else d.score[d.teller]++; d.rounds.push({ teller: d.teller, line: d.line, truth: r.secret.truth, said: a.w });
        delete priv(r, d.teller).truth; r.secret = {}; d.line = null; d.teller = judge;
        if (d.rounds.length >= d.max) { const sa = d.score[r.A], sb = d.score[r.B]; return void finish(r, sa === sb ? null : sa > sb ? r.A : r.B, `${nm(r.A)} ${sa}, ${nm(r.B)} ${sb}.` + (sa === sb ? ' A tie.' : '')); }
        r.step = 'tell'; r.turn = d.teller; return; }
      E('not now'); }
  };

  // ---------- Emoji Riddle: spell a film, song, place or memory in emoji; three guesses ----------
  const emoji = {
    start(r) { r.secret = {}; r.data = { maker: r.A, rounds: [], max: 6, tries: 0, score: { [r.A]: 0, [r.B]: 0 } }; r.step = 'make'; r.turn = r.A; },
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; const d = r.data, guesser = other(r, d.maker);
      if (a.do === 'make' && r.step === 'make') { if (m !== d.maker) E('your partner is making one'); const f = Array.isArray(a.fields) ? a.fields : [], em = clean(f[0], 40), ans = clean(f[1], 60), hint = clean(f[2], 40);
        if (!em || /[a-z]{3,}/i.test(em)) E('use emoji only for the riddle'); if (!norm(ans)) E('write the answer (only you see it)');
        r.secret.answer = ans; priv(r, m).answer = ans; d.riddle = em; d.hint = hint || null; d.tries = 0; d.guesses = []; r.step = 'guess'; r.turn = guesser; return; }
      if (a.do === 'guess' && r.step === 'guess') { if (m !== guesser) E('your partner is guessing'); const w = clean(a.text, 60); if (!norm(w)) E('type a guess'); d.guesses.push(w); d.tries++;
        const ans = norm(r.secret.answer), gw = norm(w), hit = gw === ans || (gw.length >= 4 && ans.includes(gw)) || (ans.length >= 4 && gw.includes(ans));
        if (!hit && d.tries < 3) return; if (hit) d.score[guesser]++; d.rounds.push({ maker: d.maker, riddle: d.riddle, answer: r.secret.answer, got: hit, tries: d.tries });
        delete priv(r, d.maker).answer; r.secret = {}; d.riddle = null; d.hint = null; d.guesses = []; d.maker = guesser;
        if (d.rounds.length >= d.max) { const sa = d.score[r.A], sb = d.score[r.B]; return void finish(r, sa === sb ? null : sa > sb ? r.A : r.B, `Riddles solved: ${nm(r.A)} ${sa}, ${nm(r.B)} ${sb}.`); }
        r.step = 'make'; r.turn = d.maker; return; }
      if (a.do === 'skip' && r.step === 'guess' && m === guesser) { d.rounds.push({ maker: d.maker, riddle: d.riddle, answer: r.secret.answer, got: false, tries: d.tries }); delete priv(r, d.maker).answer; r.secret = {}; d.riddle = null; d.hint = null; d.guesses = []; d.maker = guesser; r.step = 'make'; r.turn = d.maker; return; }
      E('not now'); }
  };

  // ---------- Word of the Day: the same scrambled word for both of you all day; first to unscramble it wins ----------
  const scramble = {
    start(r, rnd) { const n = dayNo(r.at), w = WOTD[n % WOTD.length]; let s = w; for (let t = 0; t < 20 && s === w; t++) s = shuffle(rnd, w.split('')).join('');
      r.secret = { word: w }; r.data = { letters: s.toUpperCase(), len: w.length, tries: { [r.A]: [], [r.B]: [] }, hints: 0 }; r.step = 'play'; r.turn = null; },
    act(r, m, a, nm) { const k = common(r, m, a, nm); if (k) return k === 2; const d = r.data;
      if (a.do === 'hint' && r.step === 'play') { if (d.hints >= 2) E('no more hints'); d.hints++; d.hint = r.secret.word.slice(0, d.hints).toUpperCase(); return; }
      if (a.do === 'giveup' && r.step === 'play') return void finish(r, null, `The word was “${r.secret.word}”.`);
      if (a.do !== 'solve' || r.step !== 'play') E('not now'); const w = norm(a.text).replace(/ /g, ''); if (!w) E('type the word');
      if (w.length !== d.len) E('it has ' + d.len + ' letters'); if (d.tries[m].length >= 5) E('five tries used: wait for your partner, or give up');
      d.tries[m].push(w); if (w === r.secret.word) finish(r, m, `${nm(m)} unscrambles “${r.secret.word}” first!`); }
  };

  const RULES = { thisthat, wyr, meld, sprint, twenty, rising, fib, emoji, scramble };
  const API = { RULES, TT, WYR, CATS, WOTD };
  if (typeof module === 'object' && module.exports) module.exports = API; else g.OLU_LIGHT = API;
})(typeof self !== 'undefined' ? self : this);
