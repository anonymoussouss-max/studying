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
  // More to draw from, so evenings stay fresh. The room never repeats an item until it has shown every one in a list.
  C.scales.push(['a quick hello', 'a three-hour call'], ['slightly sleepy', 'asleep mid-sentence'], ['a polite laugh', 'crying-laughing on the floor'], ['a little treat', 'the entire bakery'],
    ['harmless', 'a menace to society'], ['a passing thought', 'a whole personality trait'], ['could wait till tomorrow', 'must be said right now'], ['lukewarm', 'scalding chai'],
    ['acceptable outfit', 'main-character outfit'], ['a gentle nudge', 'a dramatic speech'], ['a short nap', 'hibernation'], ['mildly cute', 'too cute to look at'],
    ['quiet night in', 'chaotic adventure'], ['easy to forgive', 'will bring it up in ten years'], ['a small secret', 'classified information'], ['tidy', 'a creative mess'],
    ['a normal amount of snacks', 'a dragon’s hoard of snacks'], ['shy', 'the loudest person in the room'], ['fine for a first date', 'save it for the wedding'], ['a little nervous', 'heart about to explode'],
    ['just a song', 'the soundtrack of my life'], ['comfortable silence', 'we must talk about this immediately'], ['a sweet text', 'a handwritten letter'], ['a minor plot twist', 'the series finale']);
  C.dark.push('a penguin at a bus stop', 'two cups of tea holding hands', 'a robot watering flowers', 'a frog with a crown', 'the sun and moon sharing a blanket', 'a giraffe in a tiny car',
    'a house on a turtle’s back', 'a bear eating a samosa', 'a jellyfish with an umbrella', 'a phone falling asleep', 'a snowman at the beach', 'a mailbox full of stars',
    'a sheep counting people', 'a teddy bear astronaut', 'a dinosaur at a birthday party', 'an octopus doing laundry', 'a tree growing a lamp', 'a hedgehog getting a hug',
    'a train made of books', 'a cloud raining hearts', 'a goldfish in space', 'a sleepy owl with a coffee', 'a castle made of pillows', 'a chick hatching from a teacup',
    'a ladder to the moon', 'a cat stuck in a box', 'a mushroom with an umbrella', 'a pizza being delivered by a bird', 'a lighthouse wearing sunglasses', 'two snails on a date');
  C.alibi.push(
    { charge: 'You are accused of falling asleep on a call and claiming you were “just resting your eyes”.', ev: ['A snore was recorded at 1:14 a.m.', 'Your last message was “ok sooo”', 'Pillow lines on your face the next morning', 'You asked “what were we talking about?” twice'] },
    { charge: 'You are accused of stealing the blanket in a dream and refusing to give it back.', ev: ['The blanket was found wrapped around you like a burrito', 'You mumbled “mine” in your sleep', 'A trail of fluff to your side of the bed', 'You woke up suspiciously warm'] },
    { charge: 'You are accused of eating the chocolate that was “for later”.', ev: ['A wrapper folded into a tiny square', 'Chocolate fingerprints on the fridge door', 'You said “what chocolate?” too quickly', 'Your breath smells faintly of hazelnut'] },
    { charge: 'You are accused of naming every pigeon in the neighbourhood and telling no one.', ev: ['A spreadsheet titled “Gerald, Mildred, Kevin…”', 'A pigeon came when you whistled', 'Breadcrumbs in your jacket', 'You call one of them “my son”'] },
    { charge: 'You are accused of secretly practising a dance for a wedding that isn’t even planned yet.', ev: ['Scuff marks in a perfect circle on the floor', 'A playlist called “first dance (draft 7)”', 'A neighbour saw you twirling at midnight', 'You know the steps to a song you claim to hate'] },
    { charge: 'You are accused of telling the moon all your secrets.', ev: ['You stand at the window every night at the same time', 'The moon looked smug last Tuesday', 'A diary entry addressed to “dear moon”', 'You waved at the sky and pretended it was a stretch'] },
    { charge: 'You are accused of buying a plant, naming it, and then forgetting to water it for a month.', ev: ['A very dramatic droop', 'A name tag reading “Sir Leafington”', 'A watering can still in its packaging', 'A guilty apology note to the plant'] },
    { charge: 'You are accused of saying “five more minutes” and then sleeping for two hours.', ev: ['An alarm snoozed nine times', 'Sunlight in a completely new place on the wall', 'A cold cup of tea', 'Your hair now defies gravity'] },
    { charge: 'You are accused of adopting a stray cat “just for tonight”, three weeks ago.', ev: ['A tiny bowl with a name painted on it', 'Cat hair on every jumper', 'A bed you never use because the cat owns it', 'You now say “we” when talking about the cat'] },
    { charge: 'You are accused of writing a love letter and hiding it inside a library book.', ev: ['A library card with a suspicious number of renewals', 'Ink on your fingertips', 'Page 143 smells of your perfume', 'The librarian winks at you'] },
    { charge: 'You are accused of laughing at your own joke before finishing it.', ev: ['A recording that is 80% giggles', 'The punchline was never found', 'Witnesses describe a wheeze', 'You have done this before, many times'] },
    { charge: 'You are accused of stealing the last samosa at a family gathering.', ev: ['Green chutney on your sleeve', 'An aunty saw you near the plate', 'The plate was moved slightly to the left', 'You suddenly were not hungry for dinner'] },
    { charge: 'You are accused of sending a voice note that is just eleven minutes of breathing.', ev: ['The voice note is eleven minutes long', 'You claim you were “thinking”', 'One sigh at minute nine', 'Your phone was in your pocket the whole time'] },
    { charge: 'You are accused of building a blanket fort and refusing to leave it for a whole Sunday.', ev: ['A sign on the fort saying “no adults”', 'Snack wrappers inside', 'A flashlight with dying batteries', 'You answered the door from inside the fort'] });
  C.radioProblems.push('My cat has started giving me life advice and it is good.', 'I said “you too” to a waiter who said “enjoy your meal”.', 'My kettle only boils when nobody is watching.',
    'I accidentally liked a photo from four years ago.', 'Every time I sneeze, a bird appears.', 'I can’t stop narrating my life like a nature documentary.', 'My umbrella opens only when it’s sunny.',
    'I have been mispronouncing my best friend’s name for three years.', 'My pillow is too comfortable and I keep missing breakfast.', 'I waved back at someone who was waving at the person behind me.',
    'My fridge hums the same song every night and now I know the words.', 'I agreed to adopt “a small dog” and it is the size of a sofa.', 'My shadow has started leaving five minutes early.',
    'I promised to cook dinner and I only know how to make toast.', 'The moon follows me home and I don’t know how to tell it to stop.', 'My plants are thriving and I have no idea why.');
  C.halfway.push(['tea', 'dragon'], ['letter', 'storm'], ['star', 'noodles'], ['lighthouse', 'pyjamas'], ['firefly', 'piano'], ['mountain', 'cupcake'], ['umbrella', 'whale'], ['blanket', 'comet'],
    ['market', 'ghost'], ['sunrise', 'socks'], ['paper', 'ocean'], ['honey', 'thunderstorm'], ['window', 'elephant'], ['garden', 'spaceship'], ['clock', 'mango'], ['song', 'bridge'],
    ['lantern', 'penguin'], ['bookshop', 'volcano'], ['cinnamon', 'satellite'], ['river', 'birthday cake'], ['fox', 'teapot'], ['cloud', 'bicycle'], ['moonlight', 'chai'], ['map', 'kitten']);
  C.counterfeit.push('the time one of us fell asleep mid-sentence', 'a nickname and where it came from', 'a time we both said the same thing at the same moment', 'the most dramatic goodnight we ever had',
    'a time one of us cooked something questionable', 'a photo one of us still hasn’t sent', 'a day the internet betrayed us', 'a promise we made at 2 a.m.', 'the strangest thing one of us ever ate on a call',
    'a time one of us got jealous of a fictional character', 'a song one of us sang badly on purpose', 'the first “I miss you”', 'a time the weather ruined a plan', 'a gift we made instead of bought');
  C.creatures.push(
    { name: 'the Moon Rabbit', how: 'A round rabbit sitting on a crescent moon, long ears bent at the tips, holding a tiny mallet, three small dots of stars around it.' },
    { name: 'the Umbrella Heron', how: 'A tall bird with very thin legs, its body shaped like a closed umbrella, a curved handle for a neck, one raindrop on its beak.' },
    { name: 'the Dumpling Cat', how: 'A soft dumpling shape with pleats on top like ears, a curly tail, two sleepy lines for eyes, little paws tucked in.' },
    { name: 'the Clockwork Sparrow', how: 'A small round bird with a wind-up key on its back, a gear for an eye, two straight lines for legs, a spring for a tail.' },
    { name: 'the Candle Snail', how: 'A snail whose shell is a candle with a little flame on top, a long body, two antennae with dots, a wax drip on the side.' },
    { name: 'the Star Goldfish', how: 'A goldfish with a five-pointed star for a tail, big bubble eyes, three bubbles rising, a tiny crown.' },
    { name: 'the Book Dragon', how: 'A small dragon curled around a stack of three books, wings shaped like open pages, a puff of smoke shaped like a question mark.' },
    { name: 'the Teapot Elephant', how: 'An elephant whose trunk is a teapot spout, a lid for a hat, steam coming out of the trunk, four round legs.' },
    { name: 'the Rain Bear', how: 'A bear made of a raincloud with rounded ears, rain falling from its feet, holding a single flower.' },
    { name: 'the Lantern Jellyfish', how: 'A dome like a paper lantern, wavy tentacles below, a small flame glowing inside, little dots of light floating up.' });
  C.tribunal.push(
    { kaguya: 'Is it still a “quick call” after two hours?', iroha: 'Inconvenient fact: both of you said “okay, last thing” six times.' },
    { kaguya: 'Does saying “I’m not hungry” mean you get to eat half of mine?', iroha: 'Inconvenient fact: you ordered nothing and finished the fries.' },
    { kaguya: 'Is pineapple on pizza a crime against food?', iroha: 'Inconvenient fact: you have eaten it twice this month and said “not bad”.' },
    { kaguya: 'Is it fair to say “I’ll be ready in five minutes” when you are still in bed?', iroha: 'Inconvenient fact: the five minutes took forty.' },
    { kaguya: 'Should the person who chooses the film also be allowed to fall asleep during it?', iroha: 'Inconvenient fact: you chose the film and were asleep before the title.' },
    { kaguya: 'Is talking to your plants a sign of genius?', iroha: 'Inconvenient fact: the plants have names and birthdays.' },
    { kaguya: 'Is it romantic or creepy to remember every outfit the other person wore?', iroha: 'Inconvenient fact: there is a mental spreadsheet.' },
    { kaguya: 'If you say goodnight but keep texting, is it still goodnight?', iroha: 'Inconvenient fact: the “goodnight” was sent an hour and nineteen messages ago.' },
    { kaguya: 'Are cats better than dogs?', iroha: 'Inconvenient fact: you tried to pet both on the same walk.' },
    { kaguya: 'Is it acceptable to reheat chai more than once?', iroha: 'Inconvenient fact: this cup has been reheated four times today.' },
    { kaguya: 'Does a cancelled plan count as a free evening or a tragedy?', iroha: 'Inconvenient fact: you were secretly relieved and also a bit sad.' },
    { kaguya: 'Should the one who is cold be allowed to set the thermostat?', iroha: 'Inconvenient fact: you are wearing two jumpers and socks with sandals.' });
  C.sameMemory.push('the first time we heard each other’s voice', 'a call that ended with both of us laughing', 'a night one of us couldn’t sleep', 'a time we were both nervous',
    'a song one of us shared with the other', 'a time we made a plan for the future', 'a day one of us had good news', 'a goodbye that was harder than usual',
    'a time we watched something together', 'a silly fight that ended quickly', 'the first time one of us said something brave', 'a morning message that made the day better');
  C.museum.push('Pick something that would make a good gift for me.', 'Pick something that has a story behind it.', 'Pick the softest thing near you.', 'Pick something you would save in a fire (not a person or pet).',
    'Pick something that reminds you of me.', 'Pick something in the colour blue.', 'Pick the strangest thing in your bag or pocket.', 'Pick something you made yourself.',
    'Pick something you have owned for more than five years.', 'Pick something that makes a sound.');
  C.date.place.push('a quiet beach at night', 'a cinema with only us inside', 'a rooftop garden', 'a hill station café in the clouds', 'a lantern festival', 'a little boat on a lake');
  C.date.activity.push('read to each other', 'cook one dish together over a call', 'draw portraits of each other badly', 'plan a trip we will actually take', 'dance in the kitchen', 'watch the sunrise');
  C.date.treat.push('chai and biscuits', 'a box of mithai', 'popcorn with too much butter', 'warm jalebis', 'a mango lassi to share', 'homemade cookies');
  C.date.twist.push('the power goes out and we only have candles', 'we can only communicate in song lyrics for five minutes', 'there is a surprise guest: a very confident goose', 'it is somehow both of our birthdays', 'we must take one photo that looks like a painting', 'we forget the reason for the date halfway');
  C.radioWords.push('teacup', 'firefly', 'pancake', 'comet', 'hedgehog', 'parachute', 'blanket', 'meteor', 'dandelion', 'noodle', 'balloon', 'lighthouse keeper', 'rainboot', 'popcorn', 'jellyfish', 'sunflower', 'toaster', 'whistle', 'mittens', 'yo-yo');
  // six more Last Ferry puzzles; tests prove each has a valid route within its fuel
  C.ferry.push({ name: 'Firefly Canal', nodes: [ 'Lamp Steps', 'Bakery Wharf', 'Firefly Arch', 'Library Pier', 'Moon Garden' ], edges: [ [ 0, 1 ], [ 1, 2 ], [ 2, 4 ], [ 4, 3 ], [ 2, 3 ], [ 3, 1 ], [ 1, 4 ], [ 3, 0 ], [ 0, 2 ] ], max: 6, pax: [ { who: 'a librarian with overdue books', from: 1, to: 3, need: 'must not pass Moon Garden while aboard (the books get dewy)' }, { who: 'two sleepy fireflies', from: 2, to: 4, need: 'must reach Moon Garden before the boat visits Bakery Wharf a second time' } ], forgot: { item: 'a library card', at: 3 } });
  FERRY_RULES.push([ { t: 'deliver', p: 0 }, { t: 'deliver', p: 1 }, { t: 'avoidWhileAboard', p: 0, node: 4 }, { t: 'dropBeforeSecond', p: 1, node: 1 } ]);
  C.ferry.push({ name: 'Chai Harbour', nodes: [ 'Ghat', 'Spice Lane', 'Clock Tower', 'Tea Stall', 'Rooftop Pier' ], edges: [ [ 0, 1 ], [ 1, 2 ], [ 2, 0 ], [ 0, 3 ], [ 3, 4 ], [ 4, 1 ], [ 1, 3 ], [ 3, 2 ], [ 2, 4 ] ], max: 7, pax: [ { who: 'a chaiwala with a full kettle', from: 1, to: 3, need: 'must stop at the Clock Tower on the way (he promised someone a cup)' }, { who: 'a girl with a telescope', from: 2, to: 4, need: 'must be dropped before the boat reaches Spice Lane again' } ], forgot: { item: 'a tin of biscuits', at: 4 } });
  FERRY_RULES.push([ { t: 'deliver', p: 0 }, { t: 'deliver', p: 1 }, { t: 'visitBeforeDrop', p: 0, node: 2 }, { t: 'dropBeforeSecond', p: 1, node: 1 } ]);
  C.ferry.push({ name: 'Lotus Shallows', nodes: [ 'Boathouse', 'Lotus Bed', 'Heron Post', 'Old Temple', 'Village Steps' ], edges: [ [ 0, 1 ], [ 1, 3 ], [ 3, 4 ], [ 0, 2 ], [ 2, 3 ], [ 2, 1 ], [ 4, 2 ], [ 1, 4 ] ], max: 6, pax: [ { who: 'a heron who hates crowds', from: 2, to: 4, need: 'must not pass the Lotus Bed while aboard' }, { who: 'a monk with a bell', from: 1, to: 3, need: 'must be dropped before the boat ever reaches Village Steps' } ], forgot: { item: 'a string of prayer beads', at: 3 } });
  FERRY_RULES.push([ { t: 'deliver', p: 0 }, { t: 'deliver', p: 1 }, { t: 'avoidWhileAboard', p: 0, node: 1 }, { t: 'dropBefore', p: 1, node: 4 } ]);
  C.ferry.push({ name: 'Starlight Locks', nodes: [ 'Lock Gate', 'Observatory', 'Bridge of Bells', 'Willow Bank', 'Last Lamp' ], edges: [ [ 0, 1 ], [ 1, 2 ], [ 2, 3 ], [ 3, 4 ], [ 4, 2 ], [ 0, 3 ], [ 3, 1 ], [ 2, 0 ], [ 1, 4 ] ], max: 7, pax: [ { who: 'an astronomer late for a comet', from: 1, to: 4, need: 'must arrive before the boat has visited the Bridge of Bells twice' }, { who: 'a girl carrying a cake', from: 3, to: 2, need: 'must visit the Observatory on the way (it is someone’s birthday there)' } ], forgot: { item: 'a star chart', at: 2 } });
  FERRY_RULES.push([ { t: 'deliver', p: 0 }, { t: 'deliver', p: 1 }, { t: 'maxVisits', node: 2, n: 1, untilDrop: 0 }, { t: 'visitBeforeDrop', p: 1, node: 1 } ]);
  C.ferry.push({ name: 'Monsoon Bay', nodes: [ 'Pier', 'Umbrella Shop', 'Mango Grove', 'Light Rock', 'Sea Wall' ], edges: [ [ 0, 1 ], [ 1, 2 ], [ 2, 3 ], [ 3, 4 ], [ 4, 0 ], [ 0, 2 ], [ 2, 4 ], [ 3, 1 ], [ 4, 1 ], [ 1, 3 ] ], max: 7, pax: [ { who: 'a man with a broken umbrella', from: 1, to: 3, need: 'refuses to visit the Mango Grove again once he is aboard (he has had enough mangoes)' }, { who: 'a crate of ripe mangoes', from: 2, to: 4, need: 'must be dropped before the boat visits Light Rock' } ], forgot: { item: 'a yellow raincoat', at: 4 } });
  FERRY_RULES.push([ { t: 'deliver', p: 0 }, { t: 'deliver', p: 1 }, { t: 'noRevisit', node: 2, afterPick: 0 }, { t: 'dropBefore', p: 1, node: 3 } ]);
  C.ferry.push({ name: 'Paper Lantern Loop', nodes: [ 'Night Jetty', 'Kite Hill', 'Lantern Row', 'Quiet Cove', 'Festival Pier' ], edges: [ [ 0, 2 ], [ 2, 1 ], [ 1, 3 ], [ 3, 4 ], [ 4, 2 ], [ 2, 3 ], [ 0, 1 ], [ 3, 0 ], [ 1, 4 ] ], max: 6, pax: [ { who: 'a lantern maker with a sky lantern', from: 2, to: 4, need: 'must go past Quiet Cove first so the lantern can dry' }, { who: 'a boy with a runaway kite', from: 1, to: 3, need: 'must not pass Festival Pier while aboard (too much wind)' } ], forgot: { item: 'a box of matches', at: 1 } });
  FERRY_RULES.push([ { t: 'deliver', p: 0 }, { t: 'deliver', p: 1 }, { t: 'visitBeforeDrop', p: 0, node: 3 }, { t: 'avoidWhileAboard', p: 1, node: 4 } ]);
  // Tonight's tone: "Sweet" swaps these games' setups for softer, fonder ones. Lists not here stay as they are.
  C.sweet = {
    alibi: [
      { charge: 'You are accused of smiling at your phone in public for no reason.', ev: ['A stranger asked if you were okay', 'Your cheeks hurt by evening', 'The message said only “hi”', 'You read it four times'] },
      { charge: 'You are accused of keeping every single voice note.', ev: ['Your storage is full', 'A folder named “do not delete”', 'You replay one when you can’t sleep', 'You know which one is 47 seconds long'] },
      { charge: 'You are accused of saving the last bite of something good to tell me about it.', ev: ['A photo of half a cake', 'A message drafted at dessert', 'You described the frosting in detail', 'You said “you would love this”'] },
      { charge: 'You are accused of staying up late just to say goodnight.', ev: ['Your eyes were half closed on the call', 'You yawned mid-“I’m not tired”', 'The clock said 1:12 a.m.', 'You still said “one more minute”'] },
      { charge: 'You are accused of picking a song because it reminded you of me.', ev: ['It has been on repeat for three days', 'You sent it without explanation', 'You hummed it while cooking', 'The lyrics are suspiciously accurate'] },
      { charge: 'You are accused of telling a friend about me and blushing.', ev: ['The friend says you went pink', 'You changed the subject twice', 'You showed them a photo “just quickly”', 'You were grinning the whole time'] },
      { charge: 'You are accused of planning our first trip in secret.', ev: ['Seventeen open tabs of hotels', 'A list called “places for us”', 'You know the train times by heart', 'You asked what my favourite window seat is'] },
      { charge: 'You are accused of keeping a screenshot of my first message.', ev: ['It is in your favourites', 'You can recite it', 'You checked the date twice', 'You still think it was cute'] }],
    tribunal: [
      { kaguya: 'Is it unfair to be this cute on a bad camera?', iroha: 'Inconvenient fact: the call was 240p and it still worked.' },
      { kaguya: 'Should “I miss you” count as a full conversation?', iroha: 'Inconvenient fact: it was followed by forty minutes of talking.' },
      { kaguya: 'Is falling asleep on a call the highest form of trust?', iroha: 'Inconvenient fact: the other person stayed on to listen.' },
      { kaguya: 'Who said “I like you” first, really?', iroha: 'Inconvenient fact: both of you hinted for weeks.' },
      { kaguya: 'Is it cheating to win an argument by being sweet?', iroha: 'Inconvenient fact: it has worked every single time.' },
      { kaguya: 'Should good morning texts be legally required?', iroha: 'Inconvenient fact: one was sent at 11:58 a.m. and still counted.' },
      { kaguya: 'Does sharing the last biscuit count as a love language?', iroha: 'Inconvenient fact: it was broken exactly in half.' },
      { kaguya: 'Is “you looked nice today” a valid reason to call?', iroha: 'Inconvenient fact: the call lasted two hours.' }],
    radioProblems: ['I keep thinking of someone and losing my place in books.', 'I bought two of something without noticing.', 'Every sunset looks like it needs a second person.',
      'I laughed at a message in a quiet library.', 'I have rehearsed what I’ll say when we finally meet and it is getting long.', 'I saved a seat for someone who lives very far away.',
      'I practise saying their name in my head and smile like an idiot.', 'I can’t decide which of our songs is the best one.', 'I want to tell them about my day before it has even happened.',
      'I counted the days until we meet and then counted again just to be sure.'],
    scales: [['a small smile', 'grinning like an idiot'], ['nice to hear', 'made my whole week'], ['a little fond', 'completely smitten'], ['cute', 'unbearably adorable'],
      ['a good memory', 'a memory I replay at night'], ['a sweet message', 'a message I screenshot'], ['warm', 'a hug in word form'], ['missed you a bit', 'missed you all day'],
      ['a good call', 'the best call ever'], ['brave', 'heart-in-throat brave'], ['a kind thing', 'the kindest thing anyone did for me'], ['a nice idea', 'we have to do this together']],
    dark: ['two people on a call under the same moon', 'a heart-shaped cloud', 'a letter with a stamp', 'two mugs side by side', 'a paper plane carrying a note', 'a sunflower facing someone',
      'a train arriving at a platform', 'two shadows holding hands', 'a blanket for two', 'a phone with a heart on the screen', 'our pavilion with both cups lit', 'a little house with one window lit',
      'a hug from a bear', 'two birds on one branch', 'a sky full of lanterns', 'a picnic on a hill']
  };

  // ---- opening screens (Dec 2026): what the game is, and what each of you does first. A = whoever started it, B = the other. ----
  const INTRO = {
    wavelength: { about: 'One of you sees a hidden spot on a scale and gives a one-line clue. The other places a marker where they think it is.', A: 'You see the target. Give a clue that points at it.', B: 'Wait for the clue, then place your marker.' },
    dark: { about: 'One of you draws a secret subject; the other sees only a blurry, shaken version and guesses.', A: 'Draw your secret subject.', B: 'Watch the blur and guess what it is.' },
    alibi: { about: 'You’re both suspects with a shared alibi. Plant a detail, then keep your stories straight.', A: 'Plant the first detail of your alibi.', B: 'Plant a detail too, then stick to the story.' },
    date: { about: 'Build an imaginary date together, one part at a time: place, activity, treat and a twist.', A: 'Pick the place.', B: 'Pick the next part when it’s your turn.' },
    question: { about: 'One small question, answered by both of you, aloud or typed.', A: 'Read the question and answer it.', B: 'Answer it too. Ask back if you like.' },
    constellation: { about: 'Take turns adding a star to a shared constellation. Each star is a line of a little story.', A: 'Add the first star.', B: 'Add the next star on your turn.' },
    twowin: { about: 'You each see part of the same sky: one from the mountain, one in the lake. Describe what you see and trace the shared constellation.', A: 'Describe your stars and tap them in order.', B: 'Describe your reflection and tap along.' },
    radio: { about: 'Midnight Radio: the caller rings in with a strange problem, and the host slips three secret words into the reply without giving them away.', A: 'You’re the host. Your three words are private. Wait for the call, then answer it aloud.', B: 'You’re the caller. Read your problem aloud on the call (or write your own), then listen for the words.' },
    ferry: { about: 'One of you has the river map, the other has the passengers. Talk the last ferry home together.', A: 'Read out where the current runs.', B: 'Read out who needs to go where.' },
    museum: { about: 'Each of you secretly picks an object for the Museum of Us, then writes its label.', A: 'Choose your exhibit.', B: 'Choose yours too. Both appear together.' },
    halfway: { about: 'Two words. You each write a word halfway between them, until you write the same word.', A: 'Write your halfway word.', B: 'Write yours. They reveal together.' },
    counterfeit: { about: 'Tell a true memory with one detail changed. Your partner asks two questions and spots the fake.', A: 'Tell the memory and note the detail you changed.', B: 'Listen, then ask your two questions.' },
    directions: { about: 'One of you describes a creature; the other draws it from your directions only.', A: 'Describe your creature. Don’t say what it is.', B: 'Draw what you hear.' },
    postcard: { about: 'Write half of a postcard from tomorrow. Your partner writes the other half.', A: 'Write the front.', B: 'Write the back when it’s ready.' },
    tribunal: { about: 'Kaguya reads an absurd charge, Iroha presents the evidence, and you argue opposite sides. Halfway through, new evidence arrives and your sides swap.', A: 'You argue FOR first. Make your opening argument.', B: 'You argue AGAINST first. Make your opening argument.' },
    putme: { about: 'Put your partner in a place from your life using three clues. They guess where.', A: 'Give the first clue.', B: 'Guess after each clue.' },
    samememory: { about: 'One memory you share. You each write your side, then both are revealed together.', A: 'Write your side of it.', B: 'Write yours. Neither shows until both are in.' },
    kci: { about: 'For one of your rituals together: keep it, change it, or invent a new one.', A: 'Choose keep, change or invent.', B: 'Choose too. Both reveal together.' },
    qtoo: { about: 'Each of you writes a question you’d answer yourself. Choose whether to open or trade.', A: 'Write your question.', B: 'Write yours.' },
    earlier: { about: 'Ask about your partner at an earlier age.', A: 'Ask the first question.', B: 'Answer as much or as little as you like.' },
    tuesday: { about: 'Build an ordinary Tuesday together, one small detail at a time.', A: 'Add the first detail.', B: 'Add the next one.' },
    bykm: { about: 'One of you shares a memory from before you knew each other, and the other gets to hear it.', A: 'Choose who tells, what kind of memory, and what you’d like from your listener.', B: 'Choose too, or let your partner tell this one. Either of you can pass.' },
    tides: { about: "Three tides of questions: light, then thoughtful, then (only if you both choose) deep. Both answer, then both see. Pass any card, no count kept.", A: "Answer at whatever depth feels right.", B: "Answer, then respond to what you read." },
    mirror: { about: "Guess each other: one of you answers a question about yourself, the other predicts it. Reveal, rate how close, swap. A shared meter shows how well you know each other.", A: "Answer about yourself, or guess.", B: "Guess, or answer about yourself." },
    goodnews: { about: "Share a good thing, big or small, and celebrate each other’s. The game trains the most helpful way to respond to good news: with real curiosity.", A: "Share a good thing.", B: "Share yours too, then celebrate." },
    jar: { about: "Drop a specific thank-you note for each other into the jar, then open it together.", A: "Write a thank-you note.", B: "Write yours, then open the jar together." },
    rtb: { about: "A weekly check-in: a rose (good), a thorn (hard), a bud (growing). Reveal together, then respond to the thorn or the bud.", A: "Write your rose, thorn and bud.", B: "Write yours, then respond." },
    wish: { about: "Write two true things and one wish dressed up as true. Your partner finds the wish, then you tell why you wish it.", A: "Write two truths and a wish.", B: "Find the wish, then hear why." },
    capsule: { about: "Write each other a letter and seal it for 7, 30, 100 or 365 days. It opens only on its day; until then the room shows a countdown.", A: "Write a letter and pick when it opens.", B: "Write yours and pick a day too." },
    mixtape: { about: "Three themed rounds: each adds a song and one line about why. Together they make a little mixtape you can keep.", A: "Add a song.", B: "Add a song too." },
    values: { about: "Each picks the three values that matter most right now from sixteen. Overlaps glow; differences invite \"why does this matter to you?\".", A: "Pick your three values.", B: "Pick yours, then compare." },
    bingo: { about: "A card of small, everyday kindnesses. Each of you marks only your own card: what your partner did for you this week.", A: "Mark what your partner did for you.", B: "Mark yours too." },
    daily: { about: "One little question for today, the same for both of you. Answer, reveal together, respond. A new one comes each day.", A: "Answer today’s question.", B: "Answer it too." },
    dream: { about: "Three cards of wishes: places, skills, silly or someday things. Mark the ones you share as ours, and pick one to actually do.", A: "Add a wish.", B: "Add yours and mark the shared ones." },
    kind: { about: "Each writes three things they see in the other that the other might not see. Reveal, then say how it felt to read.", A: "Write three things you see in them.", B: "Write yours, then read theirs." },
    lore: { about: "Invent the rules of your shared universe: its laws, holidays, weather and creatures. Both answer each card, then crown what becomes canon.", A: "Make up some lore.", B: "Make up yours and pick what’s canon." },
    adventure: { about: "Pick one of two tiny, new shared challenges and do it together on a call for seven minutes. Then each writes the best moment.", A: "Pick the challenge and press go.", B: "Do it together, then share your best moment." },
    hex: { about: 'Take turns placing stars on a diamond of hexagons. One of you links top to bottom, the other left to right. Someone always gets through: no draws.', A: 'You go first and link top to bottom.', B: 'You link left to right. After the first star you may swap and take it.' },
    ultimate: { about: 'Nine little noughts-and-crosses boards in one big one. The square you play in decides which board your partner must play in next. Win three boards in a row.', A: 'You play first, anywhere.', B: 'Play in the board your partner sent you to.' },
    reversi: { about: 'Place a disc so it traps a line of your partner’s discs between two of yours; they all turn over. When the board is full or stuck, most discs wins.', A: 'You play dark and move first.', B: 'You play light.' },
    comet: { about: 'Race your comet to the far side of a 9 by 9 field. Each turn, move one step or place one of your 10 walls to slow your partner. No wall may seal anyone in.', A: 'Your comet starts at the bottom and races to the top.', B: 'Your comet starts at the top and races to the bottom.' },
    starlock: { about: 'Each of you locks a secret code of four different digits. Take turns guessing each other’s. Every guess shows how many digits are exact and how many are near.', A: 'Lock your code, then guess first.', B: 'Lock your code. You always get as many guesses as your partner.' },
    chess: { about: 'You play chess together on one board. Each of you picks Kaguya or Iroha as a helper, then you take turns moving a piece. Every move goes in the log.', A: 'Pick your helper, then move White.', B: 'Pick your helper, then move Black.' }
  };
  // Midnight Radio station formats: each changes how the caller rings in and how the host answers
  C.radioFormats = [
    { id: 'advice', name: 'Late-night advice', host: 'Give heartfelt, slightly unhinged advice.', kaguya: '“Good evening, night owls! You’re live on Midnight Radio’s advice hour. Caller, the line is yours!”',
      premises: ['My houseplant has started ignoring me.', 'I accidentally became the leader of a goose gang.', 'My socks keep disappearing, but only the left ones.', 'I said “love you” to the pizza delivery person.', 'My reflection waves a second late.'] },
    { id: 'news', name: 'A tiny news bulletin', host: 'Read the news like it’s the biggest story of the year.', kaguya: '“This just in! Midnight Radio interrupts this silence for breaking, extremely small news.”',
      premises: ['Local spoon found in the fork drawer. Witnesses are shaken.', 'A cloud has been the same shape for nine minutes.', 'The last biscuit has gone missing from a sealed tin.', 'A cat has sat on a keyboard and sent an email to a bank.', 'Someone’s alarm went off on a Sunday.'] },
    { id: 'weather', name: 'A dramatic weather report', host: 'Forecast the weather for the caller’s plans, dramatically.', kaguya: '“Midnight Radio weather, live from the pavilion roof. Hold on to your teacups.”',
      premises: ['I’m hanging washing out tomorrow. Is that wise?', 'I plan to eat ice cream on a balcony at noon.', 'I’m flying a kite shaped like a fish.', 'I have a picnic with a very nervous sandwich.', 'I want to watch the stars but my blanket is thin.'] }
  ];
  // Before You Knew Me: what kind of memory, and what the storyteller would like from their listener
  C.bykmTone = ['A small everyday memory', 'Something joyful', 'Something difficult', 'I’ll choose as I go'];
  C.bykmInvite = ['Just listen', 'Ask me one question', 'Tell me what it made you think of', 'Ask me who was there', 'Ask me why I remember it'];
  C.bykmReply = ['I’m glad you told me', 'Would you like to tell me more?', 'Thank you for trusting me with that'];
  // The Pavilion Tribunal: a charge, a first fact, and a second exhibit at the midpoint that genuinely changes the argument
  C.tribunalCases = [
    { charge: 'The defendant stands accused of stealing the last biscuit.', fact: 'Exhibit A: crumbs were found on the defendant’s sleeve.', twist: 'Exhibit B: a second plate was set out all along, and it still has two biscuits on it. Was the “last” biscuit ever the last?' },
    { charge: 'The defendant is accused of hogging the blanket for an entire film.', fact: 'Exhibit A: the blanket was found wrapped around the defendant like a burrito.', twist: 'Exhibit B: the thermostat log shows the other party turned the heating off before the film started.' },
    { charge: 'The defendant is accused of skipping ahead in a series you were watching together.', fact: 'Exhibit A: the streaming app says episode 6 was watched at 2:14 AM.', twist: 'Exhibit B: the defendant was asleep at 2:14 AM. The app was left running on autoplay.' },
    { charge: 'The defendant is accused of naming a houseplant without consulting the household.', fact: 'Exhibit A: the plant now answers only to “Sir Leafington”.', twist: 'Exhibit B: a receipt shows the plant came with the name tag already attached.' },
    { charge: 'The defendant is accused of eating the decorative fruit.', fact: 'Exhibit A: there is a bite mark in the wax apple.', twist: 'Exhibit B: the bite mark is far too small to be human. The neighbour’s parrot visited on Tuesday.' },
    { charge: 'The defendant is accused of saying “five more minutes” eleven times.', fact: 'Exhibit A: a voice recording, timestamped, eleven times.', twist: 'Exhibit B: the clock in the room was running twenty minutes fast, so every “five minutes” really was five.' },
    { charge: 'The defendant is accused of stealing the good mug.', fact: 'Exhibit A: the good mug was found on the defendant’s desk, still warm.', twist: 'Exhibit B: a note under the mug, in the other party’s handwriting, says “made you tea”.' }
  ];
  C.tribunalSteps = ['The charge', 'Exhibit A', 'Opening arguments', 'Exhibit B · sides swap', 'Closing arguments', 'Joint verdict'];
  // ---- how each game actually plays, step by step: what Kaguya and Iroha explain from the first time a game comes up. A = whoever started it. ----
  const HOW = {
    wavelength: 'A scale appears with two opposite ends. Only A sees the hidden target, a green line somewhere on the scale. A gives ONE short clue (on the call or typed) that points at that spot: something that sits exactly there between the two ends. B then drags a marker to where they think the target is and places it. Both sides are revealed with the target and marker numbers, and the fun part is talking about the gap. If you have Venn Mussel, you each mark the range that still fits the clue and see where you overlap. Swap roles for another round, or Finish.',
    dark: 'A gets a secret subject and draws it on the canvas. B never sees the clean drawing, only a blurry, shaken version of it, and types guesses as the picture forms. A can Undo strokes. When you are ready, Reveal shows the real drawing and all of B’s guesses side by side. Then Swap so the other person draws, or Finish.',
    alibi: 'You are both suspects sharing one alibi. A secretly chooses which evidence card was planted, then defends the alibi, telling the story on the call or here. B questions A and then guesses which card was planted. The reveal says “Caught!” if B found it, or “The alibi held.” With Posterior Cuttle, one clue can be certified as definitely true.',
    date: 'You build an imaginary date together, one part at a time: the place, then the activity, then a treat, and finally a surprise constraint. On your turn pick one of the offered options, or write your own and press Use mine. The last step draws a surprise constraint, and the two of you work out together how the date still works with it. Waystation Tern can carry one part into your next date.',
    question: 'One small question appears. One of you answers first, aloud on the call or typed, then the other answers too. You can switch between the original wording and a more concrete scene, ask a follow-up question back, or Swap who answers first. If it isn’t the right moment, leave the card on the table and come back to it later. Done when you are both happy.',
    constellation: 'You take turns adding stars to one shared sky. On your turn, tap the sky to place the next star and add one sentence, so each star is a line of a little story. When the last star is placed, give the story an ending and name the constellation together. You can finish early at any time.',
    twowin: 'You each see a different view of the same sky. One phone shows the stars over the mountain; the other shows a partial, upside-down reflection in the lake. Describe what you see to each other and tap the stars in order to trace the shared constellation together. Clear trace starts the tracing again. When the trace matches, you found it together. With Photon Lynx, one missing star lights up.',
    radio: 'Midnight Radio. A is the host, B is the caller. B reads a strange problem aloud (or writes their own, or rolls another premise). A has three secret words that only A can see, and answers the call in the station’s style while slipping all three words in naturally, tapping each word once it has been said. B listens and types the three words they think were smuggled in, then Reveal both sides shows how many were caught. Swap roles for one more call, or Finish.',
    ferry: 'The Last Ferry is a talking puzzle. One of you holds the river map, which shows the only directions the current runs between stops, plus the fuel (how many moves you have). The other holds the passengers: who gets on where, where each must go, each passenger’s special need, and an item someone forgot at one stop. Neither list is on the other screen, so read yours aloud and plan the route together. Only the map holder steers, pressing Go to one stop at a time; the passenger holder doesn’t press anything. Every passenger must be picked up and delivered with their need respected, and the boat must visit the stop with the forgotten item, all within the fuel. Undo takes back one move, Restart starts the route again.',
    museum: 'Museum of Us. A prompt appears and each of you secretly names an object for the exhibit; neither shows until both are in. Then each of you writes an unnecessarily grand museum label for the OTHER person’s object and hangs it. Both exhibits are shown with their labels, and you close the exhibition when you have finished admiring them.',
    halfway: 'Meet Me Halfway. Two words appear. You each secretly write a word that sits halfway between them; both reveal together. If they differ, your two new words become the next pair and you go again, so each round your words tend to drift closer. The round ends by itself the moment you both write the same word; “Our last two are funny enough” ends it early. Don’t agree on a word out loud before submitting: simple, obvious words match more often than clever ones, and explaining your picks after each reveal is half the fun.',
    counterfeit: 'The Counterfeit Memory. A tells the story of a true memory with ONE harmless detail changed, aloud or typed, and secretly notes which detail was changed. B may ask two questions, which A answers, then B guesses the changed detail. The reveal shows the guess next to the real change. With Posterior Cuttle, A can certify one clue as definitely true.',
    directions: 'Draw From My Directions. A sees a creature and describes it without ever naming it. B draws only from those directions. When you are ready, Reveal shows the original next to B’s drawing; name the creation together, then Swap or Finish.',
    postcard: 'Tomorrow’s Postcard. A writes the front: what the picture shows and where it was taken. The other person writes one sentence on the back about something that happened there, now or on a later visit. When both halves are in, turn it over together and read it.',
    tribunal: 'The Pavilion Tribunal needs both Kaguya and Iroha. Kaguya reads an absurd charge and Iroha presents the evidence. A argues FOR first and B argues AGAINST, each with an opening argument. Halfway through, Iroha’s second exhibit arrives and you swap sides for your closing arguments. Then propose a verdict you can both accept; once you both accept it, you can keep it on the memory wall.',
    putme: 'Put Me There. A thinks of a place from their life and gives clues one at a time, up to three. B guesses after each clue. Then A tells why they chose that place, aloud or typed. Swap to play the other way, or Finish.',
    samememory: 'Same Memory, Two Sides. A shared memory is chosen and each of you writes your side of it. Neither side shows until both are in; then they open together. Differences are an invitation to hear the other side, not a mistake.',
    kci: 'Keep, Change, Invent. One of your rituals together comes up. Each of you secretly chooses keep it, change it, or invent a new one, and both choices reveal together. Then talk about it.',
    qtoo: 'A Question I’d Answer Too. Each of you writes a question you would answer yourself. When both are in, you choose whether to open them and answer your own, or trade and answer each other’s.',
    earlier: 'The Earlier You. One of you asks about the other at an earlier age, and the other answers as much or as little as they like. Passing is always fine.',
    tuesday: 'An Ordinary Tuesday. You build an ordinary Tuesday together, adding one small detail at a time, taking turns, until the day feels real.',
    bykm: 'Before You Knew Me. One of you shares a memory from before you knew each other. First you both choose who tells, what kind of memory, and what the teller would like from the listener. Either of you can pass at any point, and nothing is shared until you choose to.',
    tides: "Three Tides is a ladder of questions in three tides. Breeze cards are light, Current cards are more thoughtful, and Deep cards come only if you both tap \"Go deeper\" when you reach them; otherwise you finish with a light closing question. Each card: both of you write an answer, which stays sealed until both are in, then both answers appear together. Then each of you responds, with a chip like \"Tell me more?\" or a line of your own. Pass swaps a card with no record. You can take an answer back before the reveal.",
    mirror: "Mind Mirror takes turns. On each card, one of you is the subject and answers a little question about themselves, like their go-to comfort food, while the other writes a guess. Both stay hidden until both are in. Then the guesser rates the guess as close, kind of, or way off, and the subject can add one line of context. The roles swap every card. Close adds two points to your shared meter and kind of adds one; there is no winner, only how well you know each other.",
    goodnews: "Good News Relay has two cards. Each card asks for a good thing, like a little win from this week. Both of you write one; they appear together. Then you respond to each other’s news, ideally with curiosity and enthusiasm: chips like \"Wait, how did it happen?\" or \"We should celebrate\" help, or write your own. Research on couples finds that responding to good news this way, actively and warmly, goes with closer relationships. At the end you can keep the good news as a keepsake.",
    jar: "Thank-You Jar is one card. Each of you writes a specific thank-you note to the other, following the prompt, for example a moment this week when you noticed something they did and what it meant. Specific beats general: say what they did and how it felt. Notes stay sealed until both are in, then the jar opens and both appear. Each of you responds with a chip or a line. Expressed gratitude is one of the best-studied ways to grow closer. The notes can be kept as a keepsake.",
    rtb: "Rose, Thorn, Bud is a check-in. Each of you writes three short things: a rose, something good from the week; a thorn, something hard; and a bud, something that is starting to grow or that you look forward to. They stay sealed until both are in, then appear side by side. Each of you then responds to the other, ideally to the thorn or the bud, with a chip or your own words. Any field may be short, and \"I’ll read it later\" is always fine. Nothing here is kept as a keepsake.",
    wish: "Two Truths and a Wish takes two turns. The teller writes three short statements about themselves: two true, and one that is not true yet but that they wish were. They mark which one is the wish, privately. The partner reads the three and picks the one they think is the wish. Then the answer is revealed and the teller says why they wish it, in a line or out loud. Then the other person tells. Unlike a lie-spotting game, this one is about hopes, so there is no penalty for a wrong pick.",
    capsule: "Time Capsule lets each of you write a letter to the other and seal it for 7, 30, 100 or 365 days. Once sealed, the letter waits in the room: the reader sees only when it will open, and the letter appears on its day. You can always reread letters you wrote. Write about what you hope for, what you are grateful for, or what you want the future reader to remember about right now. The round ends when both letters are sealed, or whenever you finish.",
    mixtape: "Mixtape Swap has three themed cards, like \"a song for a rainy afternoon together\". For each, both of you add a song, as a title or a link, and one line about why you chose it. Both appear together, then each responds with a chip like \"On repeat now\" or a line of your own. At the end the songs and notes become a small mixtape you can keep. Music taste is an easy, low-pressure way to show something about yourself.",
    values: "Values Sort shows sixteen values, like kindness, adventure, security or humour. Each of you privately picks the three that matter most to you right now. When both are in, your picks appear side by side; shared values glow, and the different ones are a good opening to ask why it matters. Then each of you responds. There are no right answers, and doing it again in a few months to see what changed is part of the fun.",
    bingo: "Bid Bingo deals a card of nine small things, like \"asked a follow-up about my day\" or \"listened without fixing\". Each of you marks your own card: the things your partner did for you this week. Only the receiver marks, because what counts is what you noticed. When both are in, both cards appear, and you respond to each other. Small moments of turning toward each other add up; this is a gentle way to notice and thank them.",
    daily: "Today’s Little Question deals one small question chosen by the date, so it is the same for both of you all day and a new one comes tomorrow. Both of you answer; the answers stay sealed until both are in, then appear together. Then each responds with a chip or a line. It takes two minutes, which makes it easy to keep as a daily habit. There is no streak to break and no penalty for a missed day.",
    dream: "Dream Map has three cards, each asking for a kind of wish: a place you want to see, a skill you want to learn, a silly thing to do at least once, and so on. Both of you add one per card; they appear together. Respond with \"★ Ours too\" when you share the wish, \"Let’s actually do it\" when you want to plan it, or your own words. At the end the map can be kept as a keepsake, so you remember to make one real.",
    kind: "Kind Mirror is one card. Each of you writes three things you see in the other person that they might not see in themselves: a strength, a way they make others feel, a quiet quality. Be specific. They stay sealed until both are in, then appear together. Each of you then responds to how it felt to read them, with a chip or your own words; \"I’ll read it later\" is a fine answer too. The notes can be kept as a keepsake.",
    lore: "Universe Rules has three playful cards about your shared universe, like \"Add one law to our universe\" or \"What creature lives under the pavilion?\". Both of you answer; the answers appear together. Then respond, for example \"Mine is canon\", \"Yours is canon\", or \"Both are canon now\". At the end the lore can be kept as a keepsake, so your universe slowly fills with its own history. There are no wrong answers; silly is encouraged.",
    adventure: "Seven-Minute Adventure deals two short challenges, like inventing a secret handshake on camera or learning five words of a new language together. Pick one, then press Begin: a seven-minute timer starts. Do it together on your call. Afterwards, each of you writes the best moment in one line; both appear together and you respond to each other. Trying something new and a little exciting together is one of the studied ways couples grow closer.",
    hex: 'Bridge the Stars is Hex on a 7 by 7 diamond. The first player places a star anywhere and tries to join the top and bottom edges with a chain of touching stars; the second player joins left and right. Each hexagon touches six others. Because the first move is an advantage, the second player may answer the very first star with Swap: they take that star as their own and the first player continues with the other side. A full board always has a winner, so there are no draws. Good play: block early, and keep two ways to connect so one block cannot stop you.',
    ultimate: 'Galaxy Grid is ultimate noughts and crosses. The big board is made of nine small boards. The first player plays anywhere. After that, the square you choose inside a small board sends your partner to the matching small board: play in the top-right square, and your partner must play in the top-right board. If that board is already won or full, they may play in any open board. Winning a small board claims it; three claimed boards in a row win the game. If every board is decided with no line, whoever holds more boards wins.',
    reversi: 'Eclipse is Reversi on an 8 by 8 board, starting with four discs in the middle. Dark moves first. A move must trap at least one straight line of the other colour between the new disc and one of your own, across, down or diagonally, and every trapped disc flips. If you have no legal move you pass automatically. The game ends when neither player can move, and most discs wins. Corners can never be flipped back, so they are worth a lot; the squares next to an empty corner are risky.',
    comet: 'Comet Run is a race on a 9 by 9 field. Each comet starts in the middle of its own edge and must reach the opposite edge. On your turn either move your comet one square up, down, left or right, or place one of your 10 walls. A wall is two squares long and lies between squares, flat or upright. Walls cannot overlap or cross, and no wall may cut either comet off from its goal completely. If the comets meet face to face you may jump over; if a wall or the edge is behind, you may step diagonally beside instead.',
    starlock: 'Starlock is a code-cracking duel. Each of you secretly locks a code of four different digits, like 4071. Then take turns guessing the other code. Each guess is scored at once: exact means a right digit in the right place, near means a right digit in the wrong place. The first player guesses first, so if they crack it, the second player still gets one last guess to tie. Use each score to rule digits in or out; a guess with zero exact and zero near tells you a lot.',
    chess: 'Chess on one shared board. First each of you picks a helper, Kaguya or Iroha, from the buttons above the board. Then White moves first. Tap one of your pieces to see where it can go, then tap a marked square. You can also type the squares and press Move. Your helper always speaks up when your king is in check, a big piece is free, or a mate is near. On other turns it only helps now and then, with a button to use its idea. Castling works: move your king two squares when the rook and the path are clear. A pawn can take en passant on the square an enemy pawn skipped. A pawn that reaches the far rank becomes a queen unless you pick another piece. The board ends the game on checkmate, stalemate, the fifty-move rule, threefold repetition, or when too few pieces are left to mate. The log writes every move. Resign, offer a draw or call stalemate when you want to stop. Finish ends the round.'
  };
  const API = { MOODS, CONCRETE, C, FERRY_RULES, GUEST, ROOM_PROPS, INTRO, HOW };
  if (typeof module === 'object' && module.exports) module.exports = API; else g.OLU_CONTENT = API;
})(typeof self !== 'undefined' ? self : this);
