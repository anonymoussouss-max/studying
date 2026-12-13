/* Our Little Universe: fifteen games for growing closer (12 Dec 2026). Pure rules over plain JSON, shared by the server and the page.
   Built on what the closeness research says does the work: sharing that deepens step by step, taken in turns, answers kept sealed until
   both are in, and a moment to respond to what the other said. Comfort is part of the state: unlimited passes that are never counted,
   answers you can take back before the reveal, the deepest tier only when both opt in, and "I'll read it later" is always a fine reply.
   Every prompt here is original. Answers wait in r.secret (never sent to the other person) until both are in. */
(function (g) {
  'use strict';
  const E = m => { const e = new Error(m); e.room = 1; throw e; };
  const txt = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
  const other = (r, m) => m === r.A ? r.B : r.A;
  const pickN = (rnd, a, n) => { const b = a.slice(), o = []; while (b.length && o.length < n) o.push(b.splice(Math.floor(rnd() * b.length), 1)[0]); return o; };

  // ---------------- prompts (original) ----------------
  const P = {
    breeze: ['What tiny thing made today a little better?', 'Which smell takes you straight back somewhere?', 'What would your perfect lazy morning look like?', 'What is a song you never skip?',
      'If you could be very good at one random skill overnight, which?', 'What did you want to be when you were small, and why?', 'Which snack would you defend to the end?', 'What is a word you love the sound of?',
      'What is a tiny thing that always makes you laugh?', 'Which word do you say too often?', 'What is the best thing you ate this week?', 'What is your favourite sound in the morning?', 'What would your theme song be today?', 'Which colour feels like your mood right now?', 'What small luxury do you never regret?', 'What is a show you could quote for hours?', 'Which emoji do you use the most, and why?', 'What is a hobby you would try if nobody watched?', 'What is the best nap you have ever had?', 'What is a place nearby you have never been to?'],
    current: ['When do you feel most like yourself?', 'What is something you changed your mind about in the last few years?', 'What kind of help is easy for you to accept, and what kind is hard?',
      'What is a small habit of someone you love that you secretly treasure?', 'Which moment from this year would you keep if you could keep only one?', 'What are you quietly proud of that few people know?',
      'What does a good day together look like to you?', 'What is something you are still learning to be gentle with yourself about?',
      'What is taking up most of your thinking lately?', 'What are you looking forward to, quietly?', 'What is something that drained you this week?', 'Which small win are you not giving yourself credit for?', 'What would make the next month feel good?', 'What do you need more of from me right now?', 'What are you proud of this week?', 'Which friendship do you want to put more into?', 'What is a boundary you are practising?', 'What would you like to stop worrying about?', 'What helped you most recently?', 'What is something you keep meaning to do?'],
    deep: ['What is a fear you have carried for a long time, at whatever depth you like?', 'Which part of you do you hope people notice, even if you never say it?', 'What did an old hurt teach you that you still use?',
      'What do you need more of when life gets heavy?', 'When did you last feel truly understood, and by what?', 'What would you like to be forgiven for, or to forgive?',
      'What do you hope stays the same about us, whatever changes?', 'What is something you have never quite said out loud to me?',
      'What part of yourself do you protect most?', 'When did you feel truly safe as a child?', 'What is a version of you that you left behind?', 'What do you wish you had been told at sixteen?', 'What would you do if you knew you could not fail?', 'What do you hope I always remember about you?', 'Which moment changed the direction of your life?', 'What does home feel like when it isn’t a place?', 'What is the kindest thing you have done that nobody knows about?', 'What do you find hard to ask for?', 'What is something you forgive yourself for, slowly?', 'What do you hope we build together?'],
    closing: ['What is one thing you appreciated about tonight?', 'Name one small thing you are looking forward to.', 'What made you smile in this conversation?',
      'What would you like to remember from tonight?', 'What is one thing you will take into tomorrow?', 'Which moment tonight felt most like us?', 'What is one word for how you feel now?', 'What do you want to say before we sleep?'],
    mirror: ['What would I order at a café I have never been to?', 'What would I do with a free, empty Sunday?', 'Which season do I like best?', 'What would I save first in a (safe, cosy) fire drill: an object, not a person?',
      'What is my go-to comfort food?', 'Which superpower would I pick?', 'What do I do first when I am stressed?', 'Which place would I visit tomorrow if travel were free?', 'What is my favourite way to be cheered up?',
      'Which film or series could I rewatch forever?', 'What time would I wake up if nothing were scheduled?', 'What small thing annoys me more than it should?', 'What would my ideal birthday be?', 'Which animal am I most like?',
      'What is my favourite way to spend a rainy day?', 'Which subject would I teach if I were a teacher?', 'What would I name a pet goldfish?', 'What is my secret talent?', 'Which food would I never share?', 'Where would I sit in a cinema?', 'What would I buy first with a surprise gift card?', 'What do I do when I can’t sleep?', 'Which holiday do I love most?', 'What do I notice first about a new place?', 'What would my perfect sandwich be?', 'Which song do I sing when nobody is listening?', 'What would I wear to a fancy dinner?', 'Which chore do I secretly not mind?'],
    goodnews: ['Something that went well today, however small', 'A little win from this week', 'Something you are excited about soon', 'A moment you felt proud of yourself lately', 'Something kind that happened to you',
      'Something that made you laugh today', 'A message that made your day', 'A task you finally finished', 'Something that went better than you expected', 'A small thing you bought or found', 'Something you learned this week', 'A moment someone was kind to you', 'A plan you are looking forward to', 'Something you did for yourself', 'A moment you felt calm', 'A compliment you got', 'Something that grew, at home or in you', 'A problem that got smaller', 'A tasty thing you ate', 'Something you made'],
    jar: ['A moment this week when you noticed something I did, and what it meant', 'A thing about me you are thankful for today', 'A time I made something easier for you', 'Something I said that stayed with you',
      'A time I made you laugh when you didn’t expect it', 'Something I did that made you feel looked after', 'A habit of mine you like', 'A message from me you reread', 'A time I listened well', 'Something I taught you', 'A moment you felt proud to be with me', 'A time I was patient with you', 'Something I remember that you didn’t expect', 'A way I make hard days easier', 'A small surprise I gave you', 'Something I said that made you braver', 'A thing I do without thinking that you love', 'A memory of us you are grateful for'],
    mixtape: ['A song for a rainy afternoon together', 'A song that sounds like your childhood', 'A song you want me to hear on a bad day', 'A song that sounds like us', 'A song for driving at night', 'A song you would play at our silly dance party', 'A song that makes you feel brave', 'A song for falling asleep',
      'A song for the morning after good news', 'A song that reminds you of a friend', 'A song you loved at fourteen', 'A song for cooking together', 'A song that feels like a hug', 'A song with a lyric you want me to notice', 'A song for a long train ride', 'A song you would play at our first dance', 'A song that you discovered this year', 'A song that always makes you dance', 'A song for missing someone', 'A song for a road we have never driven'],
    dream: ['A place you want to see one day', 'A skill you would love to learn', 'A silly thing you want to do at least once', 'Something you want to make with your hands', 'A food you want to try', 'A tiny adventure for a free weekend', 'Something you want to do for someone else', 'A someday dream you rarely mention',
      'A city you want to wander with no plan', 'A dish you want to cook together', 'A view you want to wake up to', 'A festival you want to go to', 'A language you want to learn', 'A small business you would run', 'An animal you want to see in the wild', 'A book you want to write or read', 'A room you want to design', 'A sport you want to try once', 'A night sky you want to see', 'Something you want to do on your sixtieth birthday'],
    lore: ['Add one law to our universe.', 'What is today’s weather forecast in our universe?', 'Name a holiday that only exists here, and how it is celebrated.', 'What creature lives under the pavilion?', 'What is the official snack of our universe?',
      'What does the lantern do at midnight?', 'Invent a constellation and its story in one line.', 'What is written on the sign at the entrance?', 'What is the punishment for being too cute here?', 'Which sound means “everything is okay” in our universe?', 'What grows in the valley this time of year?', 'Name our universe’s national sport.',
      'What do the stars do when we are not looking?', 'Name the river that runs past the pavilion and what lives in it.', 'What is the currency of our universe?', 'What is the first thing a visitor must do here?', 'Which song is our universe’s anthem?', 'What happens if someone forgets to say goodnight?', 'Name a tiny festival that happens every Tuesday.', 'What does the moon eat for breakfast here?', 'Which object in the pavilion is secretly alive?', 'What is the most common pet in our universe?', 'What do people do here when it rains?', 'Name a legendary hero of our universe and their one deed.'],
    daily: ['What made you laugh recently?', 'What are you looking forward to this week?', 'What is a small comfort you leaned on today?', 'What would you tell your morning self?', 'What did you notice outside today?', 'What is on your mind right now?',
      'What is one thing you would like to do together soon?', 'Which tiny luxury would you treat yourself to?', 'What did you learn today, even something small?', 'Who was kind to you lately?', 'What song is stuck in your head?', 'What are you grateful for right now?',
      'What is the best thing that happened since we last talked?', 'What did you eat today that you liked?', 'Which moment of today would you replay?', 'What made today hard, if anything?', 'What are you wearing right now, and why?', 'What did you do for yourself today?', 'What would make tomorrow a good day?', 'What did you notice about the sky today?', 'Which person did you think about today?', 'What are you procrastinating on?', 'What is the last photo you took?', 'What is your energy level, from teacup to volcano?'],
    adventure: ['Learn five words of a language neither of you speaks, then hold a ten-line conversation with them.', 'Invent a secret handshake on camera and perform it three times in a row.', 'Each draw the other from memory in two minutes, without looking, then swap and explain.',
      'Make up a short jingle for something on your desk and sing it together.', 'Find three things of the same colour near you and tell their stories.', 'Plan an imaginary trip with only a train and a picnic: where, what, and one rule.',
      'Teach each other one thing in three minutes each: a fact, a trick, or a fold.', 'Build the tallest tower you can from what is near you, side by side on camera.', 'Write a four-line poem together, one line at a time, about the last thing you ate.', 'Invent a new word for a feeling you both know and use it in a sentence.',
      'Each find the oldest thing in your room and give it a museum label in one minute.', 'Swap phones-off for five minutes and describe what you see out of your window like a nature show.', 'Invent a dish from three things in your kitchen and name it like a fancy restaurant would.', 'Draw a map of an island you both live on, one landmark each, taking turns.', 'Each pick a random song, then act out its music video for thirty seconds.', 'Make a two-minute radio advert for your favourite mug.', 'Play hide and seek with an object on camera: one hides it, the other guesses where.', 'Write each other a three-line fortune and open them at the same time.', 'Speak only in questions for three minutes. Whoever answers first loses.', 'Each build a tiny scene from five objects and let the other guess the story.', 'Make paper hats and wear them for the rest of the call.', 'Find the funniest photo on your phone from this year and tell its story in one sentence.']
  };
  const VALUES = ['Kindness', 'Honesty', 'Adventure', 'Security', 'Creativity', 'Family', 'Freedom', 'Learning', 'Calm', 'Loyalty', 'Humour', 'Faith', 'Health', 'Fairness', 'Beauty', 'Growth'];
  const BIDS = ['Asked a follow-up about my day', 'Noticed I was tired or off', 'Sent me something that made me smile', 'Remembered a small detail I mentioned', 'Made time for me when busy', 'Laughed at my joke (even a bad one)',
    'Said thank you for something small', 'Checked in before a hard thing', 'Celebrated a little win of mine', 'Listened without fixing', 'Shared something about their day first', 'Said something kind out of nowhere', 'Was patient when I was not', 'Told me they missed me'];
  const CHIPS = { listen: ['Tell me more?', 'That makes sense because…', 'I relate', 'Thank you for telling me', 'I’ll read it again later'],
    good: ['Wait, how did it happen?', 'That’s amazing, tell me everything', 'I’m so proud of you', 'How did it feel?', 'We should celebrate'],
    jar: ['That made my day', 'I didn’t know you noticed', 'Thank you', 'I’ll keep this one'],
    thorn: ['I’m here for the thorn', 'Tell me about the bud', 'Your rose made me happy', 'I’ll read it later'],
    kind: ['I needed that', 'I didn’t see that in myself', 'This made me shy', 'I’ll read it later'],
    dream: ['★ Ours too', 'Let’s actually do it', 'Tell me why', 'Lovely'],
    lore: ['Mine is canon', 'Yours is canon', 'Both are canon now', 'Ha!'],
    song: ['On repeat now', 'New to me, I like it', 'This is so you', 'Saving it'] };
  const SCORE = ['Close', 'Kind of', 'Way off'];

  // ---------------- the games ----------------
  // kind 'both': each card, both answer (sealed) → reveal together → each responds → next card
  // fields: labels for the text boxes; multi: a list to choose from (n options shown, pick up to max)
  const CFG = {
    tides: { kind: 'both', fields: ['Your answer'], chips: 'listen', tiers: true },
    goodnews: { kind: 'both', deck: 'goodnews', cards: 2, fields: ['Your good news'], chips: 'good', keep: 'Good news we shared' },
    jar: { kind: 'both', deck: 'jar', cards: 1, fields: ['Your thank-you note'], chips: 'jar', keep: 'From the thank-you jar' },
    rtb: { kind: 'both', cards: 1, fixed: 'Your rose, thorn and bud for this week', fields: ['Rose: something good', 'Thorn: something hard', 'Bud: something growing'], chips: 'thorn' },
    kind: { kind: 'both', cards: 1, fixed: 'Three things I see in you that you might not see', fields: ['First', 'Second', 'Third'], chips: 'kind', keep: 'Kind mirror' },
    mixtape: { kind: 'both', deck: 'mixtape', cards: 3, fields: ['Song (title or link)', 'One line about why'], chips: 'song', keep: 'Our mixtape' },
    dream: { kind: 'both', deck: 'dream', cards: 3, fields: ['Your wish'], chips: 'dream', keep: 'Dream map' },
    lore: { kind: 'both', deck: 'lore', cards: 3, fields: ['Your answer'], chips: 'lore', keep: 'Universe lore' },
    daily: { kind: 'both', deck: 'daily', cards: 1, daily: true, fields: ['Your answer'], chips: 'listen' },
    values: { kind: 'both', cards: 1, fixed: 'Pick the three values that matter most to you right now', multi: { from: VALUES, max: 3, exact: true }, chips: 'listen' },
    bingo: { kind: 'both', cards: 1, fixed: 'This week, which of these did your partner do for you? Only you can mark your own card.', multi: { from: BIDS, n: 9, max: 9 }, chips: 'jar' },
    adventure: { kind: 'both', cards: 1, fixed: 'Best moment of the adventure, in one line', fields: ['Best moment'], chips: 'listen', adventure: true },
    mirror: { kind: 'mirror' }, wish: { kind: 'wish' }, capsule: { kind: 'capsule' }
  };

  function deal(r, rnd, id, day) { const c = CFG[id], d = r.data;
    if (c.tiers) { d.cards = pickN(rnd, P.breeze, 2).concat(pickN(rnd, P.current, 2)); d.deepPool = pickN(rnd, P.deep, 4); d.reserve = { breeze: P.breeze.filter(x => !d.cards.includes(x)), current: P.current.filter(x => !d.cards.includes(x)) }; return; }
    if (c.fixed) { d.cards = [c.fixed]; if (c.multi) d.opts = c.multi.n ? pickN(rnd, c.multi.from, c.multi.n) : c.multi.from.slice(); return; }
    if (c.daily) { const a = P[c.deck]; d.cards = [a[(day || 0) % a.length]]; return; }
    const pool = pickN(rnd, P[c.deck], P[c.deck].length); d.cards = pool.slice(0, c.cards); d.reserve = pool.slice(c.cards); }

  function start(r, rnd, id, now) { const c = CFG[id]; r.secret = { ans: {} }; r.data = { i: 0, shown: [], in: {}, resp: {} };
    const d = r.data;
    if (c.kind === 'mirror') { d.cards = pickN(rnd, P.mirror, 4); d.meter = 0; r.step = 'answer'; return; }
    if (c.kind === 'wish') { d.tell = 0; d.rounds = []; r.step = 'write'; return; }
    if (c.kind === 'capsule') { r.step = 'write'; return; }
    deal(r, rnd, id, Math.floor((now || 0) / 864e5)); if (c.adventure) { d.options = pickN(rnd, P.adventure, 2); r.step = 'choose'; return; } r.step = 'answer'; }

  const cur = d => d.cards[d.i];
  const roleOf = (r, m) => (r.data.i % 2 === 0 ? r.A : r.B) === m ? 'subject' : 'guesser'; // Mind Mirror: who is being guessed alternates

  function readAnswer(c, a, d) {
    if (c.multi) { const l = [...new Set((Array.isArray(a.picks) ? a.picks : []).map(x => Math.round(+x)).filter(x => Number.isInteger(x) && x >= 0 && x < d.opts.length))];
      if (c.multi.exact && l.length !== c.multi.max) E('pick exactly ' + c.multi.max); if (l.length > c.multi.max) E('too many'); return { picks: l.sort((x, y) => x - y) }; }
    const f = (Array.isArray(a.fields) ? a.fields : [a.text]).slice(0, (c.fields || [1]).length).map(x => txt(x, 1200)); if (!f.some(Boolean)) E('write something first, or pass'); return { f }; }

  function reveal(r) { const d = r.data; d.shown.push({ p: cur(d), a: { [r.A]: r.secret.ans[r.A], [r.B]: r.secret.ans[r.B] }, r: {} }); r.secret.ans = {}; d.in = {}; r.step = 'respond'; }
  function nextCard(r, c) { const d = r.data; d.i++;
    if (c.tiers && d.i === 4 && !d.gateDone) { r.step = 'gate'; d.gate = {}; return; }
    if (d.i >= d.cards.length) { r.step = 'done'; return; } r.step = 'answer'; }

  function keepOf(r, c) { const d = r.data; if (!c.keep || !d.shown.length) return null;
    const body = d.shown.map(s => s.p + '\n' + [r.A, r.B].map(m => { const x = s.a[m]; return x ? '· ' + (x.picks ? x.picks.map(k => d.opts[k]).join(', ') : x.f.filter(Boolean).join(' / ')) : ''; }).filter(Boolean).join('\n')).join('\n\n');
    return { kind: 'ritual', title: c.keep, body: body.slice(0, 3000) }; }

  function act(id, r, m, a, S, now, nm) { const c = CFG[id], d = r.data;
    if (a.do === 'end') { if (r.step === 'done' || a.early) return true; E('not now'); }
    if (a.do === 'finish' && r.step !== 'done') { if (c.tiers && d.i >= 4 && !d.closed) { d.cards = d.cards.slice(0, d.i).concat([P.closing[d.i % P.closing.length]]); d.closed = true; r.step = 'answer'; r.secret.ans = {}; d.in = {}; return; } r.step = 'done'; return; } // Three Tides ends on a light prompt

    if (c.kind === 'capsule') { if (a.do !== 'seal' || r.step !== 'write') E('not now'); const text = txt(a.text, 4000); if (!text) E('write your letter first'); const days = [7, 30, 100, 365].includes(+a.days) ? +a.days : 30;
      S.capsules = S.capsules || []; S.capsules.push({ id: r.id + ':' + m, from: m, to: other(r, m), text, at: now, opens: now + days * 864e5 }); if (S.capsules.length > 200) S.capsules.shift();
      d.in[m] = days; if (d.in[r.A] && d.in[r.B]) r.step = 'done'; return; }

    if (c.kind === 'wish') { const teller = d.tell % 2 === 0 ? r.A : r.B;
      if (a.do === 'write' && r.step === 'write') { if (m !== teller) E('your partner is writing this one'); const f = (Array.isArray(a.fields) ? a.fields : []).slice(0, 3).map(x => txt(x, 300)); if (f.length !== 3 || f.some(x => !x)) E('write all three');
        const w = Math.round(+a.i); if (!(w >= 0 && w < 3)) E('mark which one is the wish'); r.secret.wish = w; d.lines = f; r.step = 'guess'; return; }
      if (a.do === 'guess' && r.step === 'guess') { if (m === teller) E('your partner guesses this one'); const gi = Math.round(+a.i); if (!(gi >= 0 && gi < 3)) E('pick one');
        d.rounds.push({ teller, lines: d.lines, wish: r.secret.wish, guess: gi }); delete r.secret.wish; d.lines = null; r.step = 'why'; return; }
      if (a.do === 'why' && r.step === 'why') { const last = d.rounds[d.rounds.length - 1]; if (m !== last.teller) E('your partner is telling why'); last.why = txt(a.text, 800) || '(they’ll tell you out loud)'; d.tell++; r.step = d.tell >= 2 ? 'done' : 'write'; return; }
      E('not now'); }

    // both-answer games, Mind Mirror included
    if (a.do === 'pass' && (r.step === 'answer')) { if (c.kind === 'mirror') { const pool = P.mirror.filter(x => !d.cards.includes(x)); if (pool.length) d.cards[d.i] = pool[(now || 0) % pool.length]; }
      else { const res = c.tiers ? (d.i < 2 ? d.reserve.breeze : d.i < 4 ? d.reserve.current : d.deepPool) : d.reserve; if (res && res.length) { const k = (now || 0) % res.length; d.cards[d.i] = res.splice(k, 1)[0]; } }
      r.secret.ans = {}; d.in = {}; return; } // passes are never counted or shown
    if (a.do === 'choose' && r.step === 'choose' && c.adventure) { const k = Math.round(+a.i); if (!(k >= 0 && k < d.options.length)) E('pick one'); d.challenge = d.options[k]; r.step = 'go'; return; }
    if (a.do === 'begin' && r.step === 'go' && c.adventure) { r.timer = { until: now + 7 * 60000, by: m }; d.startedAt = now; r.step = 'answer'; return; }
    if (a.do === 'gate' && r.step === 'gate') { d.gate[m] = a.v === 'deeper' || a.w === 'deeper' ? 'deeper' : 'stay';
      if (d.gate[r.A] && d.gate[r.B]) { d.gateDone = true; const deep = d.gate[r.A] === 'deeper' && d.gate[r.B] === 'deeper'; d.cards = d.cards.concat(deep ? d.deepPool.splice(0, 2) : []).concat([P.closing[0]]); d.wentDeep = deep; r.step = 'answer'; } return; }
    if (a.do === 'answer' && r.step === 'answer') { const v = c.kind === 'mirror' ? { f: [txt(a.text, 400)] } : readAnswer(c, a, d); if (c.kind === 'mirror' && !v.f[0]) E('write something first');
      r.secret.ans[m] = v; d.in[m] = true; if (d.in[r.A] && d.in[r.B]) reveal(r); return; }
    if (a.do === 'withdraw' && r.step === 'answer') { delete r.secret.ans[m]; delete d.in[m]; return; } // take it back before the reveal
    if (a.do === 'respond' && r.step === 'respond') { const s = d.shown[d.shown.length - 1];
      if (c.kind === 'mirror') { const role = roleOf(r, m); if (role === 'guesser') { const k = Math.round(+a.i); if (!(k >= 0 && k < 3)) E('pick how close'); s.r[m] = { score: k }; d.meter += 2 - k; } else s.r[m] = { text: txt(a.text, 400) }; }
      else { const list = CHIPS[c.chips] || CHIPS.listen, k = a.i == null ? -1 : Math.round(+a.i); s.r[m] = { chip: k >= 0 && k < list.length ? list[k] : null, text: txt(a.text, 600) }; }
      if (s.r[r.A] && s.r[r.B]) nextCard(r, c); return; }
    E('not now'); }

  const API = { P, CFG, CHIPS, SCORE, VALUES, BIDS, start, act, keepOf, roleOf, cur };
  if (typeof module === 'object' && module.exports) module.exports = API; else g.OLU_CLOSE = API;
})(typeof self !== 'undefined' ? self : this);
