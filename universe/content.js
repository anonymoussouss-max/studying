/* Our Little Universe: authored content. Original prompts, written so the room works with no AI at all.
   The six moods and their questions come from the original wheel; nothing here is personal data. */
(function (g) {
  'use strict';
  const MOODS = [
    { id: 'sleepy', name: 'Sleepy Hours', icon: '☾', color: '#71519b', qs: [
      'What tiny thing made you smile today?', 'Which childhood memory feels warmest to you?', 'What does your perfect rainy evening look like?',
      'What would you call a day that felt completely peaceful?', 'What song feels like a hug when you hear it?', 'What ordinary thing do you wish people appreciated more?',
      'What is something that always makes a bad day a little softer?', 'If you could bottle a feeling, which one would you keep?', 'What is the coziest place you have ever been?',
      'What little routine would you love to have every night?', 'Which smell instantly reminds you of a happy memory?', 'What is one thing you are looking forward to this week?'] },
    { id: 'us', name: 'Us', icon: '♡', color: '#a75c89', qs: [
      'When did you first realise we had become this close?', 'Which of our conversations would you love to replay?', 'What tiny thing I do makes you smile?',
      'What is your favourite completely ordinary memory of us?', 'What is one new tradition we should invent together?', 'What do you think we would laugh about if we met tomorrow?',
      'If you made a playlist for us, what would be on it?', 'What do you think we have taught each other?', 'If we had a little café just for us, what would we call it?',
      'What is one silly thing we absolutely have to do someday?', 'Which moment made you feel especially understood by me?', 'What do you hope never changes about us?'] },
    { id: 'deep', name: 'Deep Thoughts', icon: '✦', color: '#6373ad', deep: true, qs: [
      'What does it mean to really know someone?', 'Is love a feeling, a choice, an action, or all three?', 'What part of growing up surprised you the most?',
      'What do you believe makes an ordinary life beautiful?', 'Do people change more through time or through other people?', 'If you could ask your future self one thing, what would it be?',
      'What is something you used to believe but no longer do?', 'What makes a place feel like home to you?', 'When do you feel cared for?',
      'How do you know when you can be yourself around someone?', 'What is a question about life you love thinking about?', 'What is one thing you hope people remember about you?'] },
    { id: 'her', name: 'Her World', icon: '✿', color: '#547f7f', qs: [
      'What can you talk about for hours without ever getting bored?', 'What was little you obsessed with?', 'Which part of your personality do you wish people noticed more?',
      'What is a dream you would love to work toward someday?', 'What kind of adventure have you always wanted to try?', 'If you could learn any skill instantly, which one would you choose?',
      'What is something you are secretly very proud of?', 'Who or what inspired a hobby you love?', 'What is a tiny opinion you hold very passionately?',
      'If you had a whole day just for your interests, what would you do?', 'What is a book, show, or song that changed how you saw something?', 'What is one thing people often misunderstand about you?',
      'What is a place you would love to show me someday?', 'What little thing makes you feel most like yourself?', 'What is the most beautiful surprise life has given you?', 'What is something new you want to try next year?'] },
    { id: 'chaos', name: 'Little Chaos', icon: '☼', color: '#aa774e', qs: [
      'If we got arrested together, what would our charges be?', 'If we switched bodies for a day, what would you do first?', 'Would you still love me if I were an extremely judgmental pigeon?',
      'If we had a haunted mansion, which ghost would we adopt?', 'What is your most absurdly specific unpopular opinion?', 'If we had to enter a talent show tomorrow, what would our act be?',
      'What fictional world would we absolutely not survive in?', 'If you could give me a ridiculous superpower, what would it be?', 'Which of us would get lost first in a giant furniture shop?',
      'If our lives were a terrible sitcom, what would its title be?', 'What would be our signature move as cartoon villains?', 'What is the funniest lie you believed as a child?'] },
    { id: 'stars', name: 'Under the Stars', icon: '✧', color: '#7770ae', qs: [
      'If we could watch the stars from anywhere, where would you take us?', 'What would you name a constellation we discovered together?', 'If you could send one message into space, what would it say?',
      'What moment would you put into a time capsule for us?', 'If we could visit one planet safely, which would you pick?', 'Do you think the night sky feels different when you share it?',
      'If we were a constellation, what shape would we make?', 'What would you wish for on a meteor if wishes really worked?', 'If you could choose a sky colour for one night, what would it be?',
      'What do you imagine life on a faraway world might feel like?', 'What is one beautiful thing about Earth that we forget to notice?', 'If we watched a meteor shower together, what would you want to remember?'] }
  ];
  // Ripplewing Moth: an abstract card made concrete. The speaker chooses which wording to use.
  const CONCRETE = {
    'When do you feel cared for?': 'Imagine coming home after a hard day. What small thing would you love to find waiting?',
    'What does it mean to really know someone?': 'Picture a friend ordering for you at a café. What would they have to know to get it exactly right?',
    'What makes a place feel like home to you?': 'You walk into a room you have never seen. What would need to be there for you to kick off your shoes?',
    'How do you know when you can be yourself around someone?': 'Think of the last time you laughed too loudly with someone. What made that okay?',
    'What do you believe makes an ordinary life beautiful?': 'Describe a perfectly ordinary Thursday evening that you would happily repeat.',
    'If you could ask your future self one thing, what would it be?': 'A letter from you, ten years from now, arrives tonight. What do you hope the first line says?',
    'What is something you used to believe but no longer do?': 'Picture yourself at fourteen arguing with yourself now. What would you two disagree about?',
    'What is one thing you hope people remember about you?': 'Someone tells a story about you at a dinner you are not at. Which story do you hope it is?',
    'What do you hope never changes about us?': 'Ten years from now we are on a call again. What do you hope still sounds exactly the same?',
    'Which moment made you feel especially understood by me?': 'Think of a message from me you reread. What did it get right?',
    'What part of growing up surprised you the most?': 'Hand your younger self one note before their first big birthday. What is on it?',
    'Is love a feeling, a choice, an action, or all three?': 'Name one small thing someone did that you would call love, even though nobody would notice it.'
  };
  const C = {
    scales: [['a tiny inconvenience', 'the whole evening is ruined'], ['mildly peckish', 'could eat a whole wedding buffet'], ['texting is fine', 'this needs a call'],
      ['totally forgettable', 'core memory'], ['cosy', 'chaotic'], ['would do it for free', 'not for any money'], ['early bird', 'midnight creature'],
      ['completely normal', 'deeply suspicious behaviour'], ['background music', 'this song is my whole personality'], ['a slow walk', 'a full adventure'],
      ['comfort food', 'fancy dinner'], ['say it out loud', 'take it to the grave']],
    dark: ['a teapot with feelings', 'a cat in a raincoat', 'the moon eating noodles', 'a lighthouse', 'a snail racing a train', 'a sleepy dragon', 'a paper boat in a storm',
      'a cactus wearing a scarf', 'our pavilion', 'a whale in a bathtub', 'a kite stuck in a tree', 'an umbrella for a ghost', 'a sandwich with legs', 'a mountain with a hat',
      'a duck reading the news', 'a bicycle made of clouds', 'a lantern in a jar', 'a fish on holiday', 'a very tired sun', 'a rocket made of biscuits'],
    alibi: [
      { charge: 'You are accused of eating the last spoonful of everyone’s ice cream at 2 a.m.', ev: ['A spoon found in your coat pocket', 'A witness heard humming near the freezer', 'Your phone was at 4% battery at 2:07 a.m.', 'There is a single sprinkle on your sock'] },
      { charge: 'You are accused of teaching the neighbour’s parrot one rude word.', ev: ['The parrot now pauses dramatically before speaking', 'You were seen near the balcony with crackers', 'A notebook titled “Phase Two”', 'The parrot says your name'] },
      { charge: 'You are accused of hiding the TV remote inside a cereal box.', ev: ['Cornflakes in the sofa cushion', 'Your search history: “best hiding places”', 'A muffled click from the kitchen', 'You suddenly started eating cereal for dinner'] },
      { charge: 'You are accused of starting a rumour that the moon is slightly wobbly.', ev: ['A telescope pointed at the moon', 'A sticky note: “wobble?”', 'Three astronomers are now confused', 'You laughed at a moon picture'] },
      { charge: 'You are accused of replacing every playlist song with the same lullaby.', ev: ['Your headphones play a lullaby by default', 'A lullaby is now trending locally', 'You were heard saying “they’ll never notice”', 'A tiny music box in your bag'] },
      { charge: 'You are accused of drawing a moustache on a museum statue.', ev: ['Charcoal on your sleeve', 'A ticket stub for the museum', 'A sketch of a moustache in your notebook', 'The statue now looks happier'] },
      { charge: 'You are accused of convincing a pigeon that it is a peacock.', ev: ['Peacock feathers glued to cardboard', 'The pigeon struts', 'You bought birdseed in bulk', 'A motivational poster near the park bench'] },
      { charge: 'You are accused of eating someone else’s labelled lunch at work.', ev: ['The label now reads “maybe yours”', 'Crumbs in your stapler', 'You were seen near the fridge twice', 'You smell faintly of their sandwich'] }],
    date: {
      place: ['a rooftop at sunset', 'a tiny bookshop', 'a night market', 'a lakeside bench', 'an empty planetarium', 'a train with no destination', 'a hill above the city', 'a café that only plays old songs', 'a botanical garden after rain'],
      activity: ['make terrible pottery', 'share one playlist each', 'write a postcard to future us', 'try a food neither of us can pronounce', 'count shooting stars', 'pick each other’s outfit', 'get gently lost on purpose', 'build a blanket fort', 'race paper boats'],
      treat: ['hot chocolate with too much foam', 'one shared slice of cake', 'street corn', 'jasmine tea', 'warm cinnamon buns', 'mango ice cream', 'a bag of tiny sweets', 'fresh samosas', 'strawberries'],
      twist: ['it starts raining halfway', 'only one of us has an umbrella', 'we must speak only in questions for ten minutes', 'the budget is exactly ₹200', 'we have to bring a terrible souvenir home', 'everything must be done before the last bus', 'one of us is very sleepy', 'there is a dog who decides to join us', 'we may not use our phones']
    },
    radioWords: ['pineapple', 'umbrella', 'tuesday', 'volcano', 'lighthouse', 'spaghetti', 'astronaut', 'cardigan', 'thunder', 'kettle', 'penguin', 'moonlight', 'trampoline', 'biscuit', 'velvet',
      'submarine', 'cactus', 'avalanche', 'lantern', 'tortoise', 'confetti', 'dumpling', 'glacier', 'harmonica', 'origami', 'pyjamas', 'saxophone', 'wombat', 'marmalade', 'butterfly'],
    radioProblems: ['My houseplant has started ignoring me.', 'I accidentally became the leader of a goose gang.', 'My socks keep disappearing, but only the left ones.', 'I told someone I love jazz and now I have to attend a jazz night.',
      'My alarm clock has developed opinions.', 'I can only speak in rhymes after 10 p.m.', 'My reflection waves a second too late.', 'I adopted a snail and it is going faster than me in life.'],
    halfway: [['ocean', 'library'], ['coffee', 'thunder'], ['pillow', 'rocket'], ['grandmother', 'volcano'], ['moon', 'sandwich'], ['bicycle', 'secret'], ['winter', 'mango'], ['music', 'shoe'],
      ['garden', 'detective'], ['rain', 'birthday'], ['candle', 'robot'], ['train', 'kitten']],
    counterfeit: ['the first time we laughed so hard we could not talk', 'a time one of us was very late', 'a call that went on far too long', 'a gift that went slightly wrong',
      'the time a plan completely fell apart', 'a song that became ours', 'a message one of us sent to the wrong chat', 'a silly argument about food'],
    creatures: [
      { name: 'the Lantern Moth', how: 'A round body like a small lemon, two big wings shaped like leaves, a tiny glowing lantern hanging from its tail, curly antennae.' },
      { name: 'the Teacup Tortoise', how: 'A tortoise whose shell is an upturned teacup with a handle on one side, four stubby legs, a sleepy face, steam curling from the top.' },
      { name: 'the Cloud Fox', how: 'A fox shape made of three puffy clouds, a long fluffy tail ending in a raindrop, pointed ears, two small star eyes.' },
      { name: 'the Ink Serpent', how: 'A long wavy line coiled twice like a spring, a small head with one curl on top, a tail that ends in a drop of ink.' },
      { name: 'the Paper Whale', how: 'A whale folded from triangles, a fountain of three lines from its head, a small smile, a fin like a paper aeroplane.' },
      { name: 'the Moss Owl', how: 'An egg shape with two enormous round eyes, a tiny beak, a cap of moss with a single mushroom, feet like twigs.' },
      { name: 'the Bell Crab', how: 'A half-circle body, two claws holding a little bell between them, six tiny legs, eyes on stalks that point in different directions.' },
      { name: 'the Kite Lynx', how: 'A cat head on a diamond-shaped kite body, a long string tail with three bows on it, tufted ears.' },
      { name: 'the Jade Mussel', how: 'Two overlapping ovals like shells, a pearl only where they overlap, small wavy lines for water around them.' },
      { name: 'the Comet Squid', how: 'A teardrop head, five long tentacles trailing behind like a comet tail, tiny stars between the tentacles.' }],
    tribunal: [
      { kaguya: 'Does stealing one fry count as ordering fries?', iroha: 'Inconvenient fact: the fry was the largest one in the packet.' },
      { kaguya: 'Is a hot dog a sandwich if you are very hungry?', iroha: 'Inconvenient fact: the bun was split on the side, not the top.' },
      { kaguya: 'If you fall asleep on a call, did the call end?', iroha: 'Inconvenient fact: you were snoring rhythmically for forty minutes.' },
      { kaguya: 'Is it cheating to reread the last chapter first?', iroha: 'Inconvenient fact: the book had a plot twist on page three.' },
      { kaguya: 'Can you call it a nap if it lasted four hours?', iroha: 'Inconvenient fact: you changed into pyjamas first.' },
      { kaguya: 'Is replying “haha” to a long story a crime?', iroha: 'Inconvenient fact: it was sent eleven seconds after the story.' }],
    sameMemory: ['an early call', 'a visit', 'a completely ordinary evening', 'a time we were both very tired', 'the first time we stayed on a call until sunrise', 'a meal we shared over the phone',
      'a moment we did not expect to remember', 'a time one of us made the other laugh during something serious'],
    earlierAges: [5, 8, 10, 12, 14, 16, 18],
    earlierAsks: ['Where would we go?', 'Who would I meet?', 'What would younger you want me to join in on?', 'What would you be wearing?', 'What would you be worried about that day?', 'What snack would you share with me?'],
    putMeThere: 'Pick a moment from today when you wished the other person had been there.',
    museum: ['Pick an ordinary object near you right now.', 'Pick something you use every single day.', 'Pick the oldest thing within reach.', 'Pick something that does not belong where it is.'],
    tuesday: ['Who wakes up first?', 'What is for breakfast?', 'Where does the afternoon go?', 'What do we argue about very gently?', 'What is on in the background?', 'What is the last thing we say before sleep?'],
    bykmOpen: ['If I could’ve known you for one afternoon before we met, which afternoon would you take me to?', 'Where did you used to laugh so hard you got in trouble?',
      'Take me home after school on a completely ordinary day. What would I hear when you opened the door?', 'Is there a day from your past when you would have liked some company? What would we do there?',
      'Show me a place you used to go to be alone. What did it smell like?', 'Take me to a birthday you still think about.', 'Where would we have met if we had been in the same school?', 'Which year of your life would you want me to see, just for a day?'],
    bykmTone: ['happy', 'ordinary', 'bittersweet', 'sad', 'in my own words'],
    bykmInvite: ['Ask me who was there', 'Ask me why I remember it', 'Ask me what I wish someone had understood', 'Just listen for a bit'],
    // The Last Ferry: authored puzzles. Each has a valid route (tests solve every one). edges are one-way currents.
    ferry: [
      { name: 'Lantern Reach', nodes: ['Jetty', 'Mill', 'Reed Isle', 'Old Bridge', 'Tea House'], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3], [0, 2], [2, 4], [3, 1]], max: 5,
        pax: [{ who: 'a baker with warm bread', from: 1, to: 4, need: 'must reach the Tea House before it closes (before the boat visits Old Bridge twice)' }, { who: 'a sleepy cat', from: 2, to: 3, need: 'refuses to ride past the Mill again' }],
        forgot: { item: 'a red umbrella', at: 3 } },
      { name: 'Two Moons Bend', nodes: ['Dock', 'Willow', 'Stone Steps', 'Shrine', 'Market'], edges: [[0, 1], [1, 2], [2, 0], [0, 3], [3, 4], [2, 4], [4, 1]], max: 7,
        pax: [{ who: 'an old fisherman', from: 1, to: 4, need: 'must be dropped before the boat stops at the Shrine' }, { who: 'a child with a kite', from: 0, to: 2, need: 'wants a window seat, any route' }],
        forgot: { item: 'a paper lantern', at: 3 } },
      { name: 'Fog Gate', nodes: ['Quay', 'Lighthouse', 'Orchard', 'Ferryman’s Hut', 'Night Market'], edges: [[0, 2], [2, 1], [1, 3], [3, 4], [2, 3], [4, 0], [1, 4]], max: 6,
        pax: [{ who: 'a lantern seller', from: 2, to: 4, need: 'must not pass the Lighthouse (bright lights scare her lanterns)' }, { who: 'a lost goose', from: 0, to: 3, need: 'any route, but loudly' }],
        forgot: { item: 'a goose feather', at: 1 } },
      { name: 'Reed Maze', nodes: ['Landing', 'Frog Rock', 'Bamboo Gate', 'Moon Pool', 'Home Pier'], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 3], [3, 1], [1, 4], [2, 4]], max: 6,
        pax: [{ who: 'a tired poet', from: 1, to: 4, need: 'must visit the Moon Pool first for inspiration' }, { who: 'a basket of plums', from: 0, to: 2, need: 'must be dropped at Bamboo Gate before Frog Rock is visited a second time' }],
        forgot: { item: 'a straw hat', at: 2 } }]
  };
  // Ferry needs as checkable rules (the text above is what the passenger player reads).
  const FERRY_RULES = [
    [{ t: 'deliver', p: 0 }, { t: 'deliver', p: 1 }, { t: 'maxVisits', node: 3, n: 1, untilDrop: 0 }, { t: 'noRevisit', node: 1, afterPick: 1 }],
    [{ t: 'deliver', p: 0 }, { t: 'deliver', p: 1 }, { t: 'dropBefore', p: 0, node: 3 }],
    [{ t: 'deliver', p: 0 }, { t: 'deliver', p: 1 }, { t: 'avoidWhileAboard', p: 0, node: 1 }],
    [{ t: 'deliver', p: 0 }, { t: 'deliver', p: 1 }, { t: 'visitBeforeDrop', p: 0, node: 3 }, { t: 'dropBeforeSecond', p: 1, node: 1 }]];
  const GUEST = {
    kaguya: { intro: ['Kaguya settles onto her cushion. “I have decided this is the most important game of the century.”', 'Kaguya taps the table twice. “Proceed. I am emotionally invested already.”',
        '“I will be judging,” says Kaguya, “mostly vibes.”'], radio: '“Good evening, night owls! You’re live on Midnight Radio. Caller, the line is yours!”',
      museum: '“Ladies and gentlemen, the exhibition is open. Please do not lick the exhibits.”', soft: 'Kaguya sets the card down gently and slides off to the window. “I’ll be over here, watching the lantern.”' },
    iroha: { intro: ['Iroha adjusts her sleeve. “Noted. Please keep the rules in mind.”', '“I will offer one useful remark,” says Iroha. “Possibly two.”'],
      ferry: 'Iroha: “Check which stops the current lets you leave from. A loop is not the same as progress.”', museum: 'Iroha’s curator note: “Provenance unclear. Charm considerable.”',
      soft: 'Iroha places the card between you and steps out quietly.' }
  };
  const ROOM_PROPS = [['🕯️', 'a candle'], ['🌙', 'a paper moon'], ['🍵', 'a spare tea bowl'], ['🪁', 'a folded kite'], ['🐚', 'a shell'], ['🌸', 'a pressed flower'], ['📚', 'a small book'], ['🎐', 'a wind chime']];
  const API = { MOODS, CONCRETE, C, FERRY_RULES, GUEST, ROOM_PROPS };
  if (typeof module === 'object' && module.exports) module.exports = API; else g.OLU_CONTENT = API;
})(typeof self !== 'undefined' ? self : this);
