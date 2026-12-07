// The room's chat at both desks: same messages as Our Little Universe, sent through the room's own action, and no presence side effects.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const chat = read('universe/desk-chat.js'), index = read('index.html'), claire = read('claire.html');

test('the desk chat reads and sends through the room, never through the desk route or the event stream', () => {
  assert.match(chat, /'\/api\/chat'/);
  assert.match(chat, /type: 'chat', id: id\(\), text/);
  assert.doesNotMatch(chat, /\/api\/events|\/api\/desk|\/api\/view/, 'opening the chat must not mark anyone as in the room');
  assert.match(chat, /esc\(c\.text\)/, 'messages are escaped');
});

test('both desks load the chat after the desk script and mount it in their own place', () => {
  for (const p of [index, claire]) assert.ok(p.indexOf('src="universe/desk.js"') < p.indexOf('src="universe/desk-chat.js"'));
  assert.match(index, /me: 'ayan', names: \{ ayan: 'Ayan', partner: 'Claire' \}/);
  assert.match(claire, /me: 'partner', names: \{ ayan: 'Ayan', partner: 'Claire' \}/);
  assert.match(claire, /<h3>Chat with Ayan<\/h3><div id="cd-chat-slot"><\/div>/);
  assert.match(index, /<h3>Chat with Claire<\/h3><div id="kdl-chat"><\/div>/);
});

test('Iroha explains an automatic re-plan in one line', () => {
  assert.match(index, /You were \$\{dur\(behind\)\} behind, so I laid the rest of today out again from/);
  assert.doesNotMatch(chat + claire.match(/Chat with Ayan[\s\S]{0,400}/)[0], /\b(her|she)\b/i);
});
