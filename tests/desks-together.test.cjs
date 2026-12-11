'use strict';
// the two desks working together through /api/desk (doubt cycle 4)
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const DK = require('../universe/desk.js');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const index = read('index.html'), claire = read('claire.html');
const deskScript = index.slice(index.indexOf('<script id="kd-desk-link-script">'), index.indexOf('<style id="kd-calm-style">'));

test('an idle second device does not switch "studying" off; it ends after two quiet check-ins', () => {
  const D = DK.blank(), t = 1e9;
  DK.apply(D, 'ayan', { op: 'beat', studying: true }, t);           // the computer, timer running
  DK.apply(D, 'ayan', { op: 'beat', studying: false }, t + 20000);  // the phone, idle
  assert.deepEqual(DK.view(D, 'partner', t + 21000).other, { here: true, studying: true });
  DK.apply(D, 'ayan', { op: 'beat', studying: false }, t + 90000);
  assert.deepEqual(DK.view(D, 'partner', t + DK.STUDY_MS + 1000).other, { here: true, studying: false });
  // a record written before this change still reads the same
  const O = DK.blank(); O.pres.ayan = { at: t, studying: true };
  assert.deepEqual(DK.view(O, 'partner', t + 1000).other, { here: true, studying: true });
  DK.apply(O, 'ayan', { op: 'beat', studying: false }, t + 20000);   // an idle device right after the update
  assert.deepEqual(DK.view(O, 'partner', t + 21000).other, { here: true, studying: true });
  // hiding still wins
  DK.apply(D, 'ayan', { op: 'hide', on: true }, t + 95000); DK.apply(D, 'ayan', { op: 'beat', studying: true }, t + 96000);
  assert.deepEqual(DK.view(D, 'partner', t + 97000).other, { here: false, studying: false });
});

test('a late "Not now" for an old invitation cannot end a newer one', () => {
  const D = DK.blank(), t = 1e9;
  DK.apply(D, 'ayan', { op: 'invite', mode: 'quiet', minutes: 60 }, t);
  const a = DK.view(D, 'partner', t).together.sid;
  DK.apply(D, 'ayan', { op: 'leave', sid: a }, t + 1000);
  DK.apply(D, 'ayan', { op: 'invite', mode: 'sync', minutes: 60 }, t + 2000);
  const b = DK.view(D, 'partner', t + 2000).together.sid;
  assert.notEqual(a, b);
  assert.throws(() => DK.apply(D, 'partner', { op: 'leave', sid: a }, t + 3000), e => e.status === 409);
  assert.throws(() => DK.apply(D, 'partner', { op: 'join', sid: a }, t + 3000), e => e.status === 409);
  assert.equal(DK.view(D, 'ayan', t + 3000).together.ended, false);
  DK.apply(D, 'partner', { op: 'join', sid: b }, t + 4000);
  assert.deepEqual(DK.view(D, 'ayan', t + 4000).together.joined, ['ayan', 'partner']);
  // a request without a session number still works, as from a page loaded before this change
  assert.throws(() => DK.apply(D, 'ayan', { op: 'leave' }, t + 5000), e => e.status === 409, 'no session id, nothing to leave');
  DK.apply(D, 'ayan', { op: 'leave', sid: b }, t + 5000);
  assert.equal(DK.view(D, 'partner', t + 5000).together.ended, true);
  // both desks send the session number with join, done and leave
  assert.match(deskScript, /desk\(\{ op, sid: V\.together \? V\.together\.sid : null \}\)/);
  assert.match(claire, /desk\(\{ op, sid: DV && DV\.together \? DV\.together\.sid : null \}\)/);
});

test('an expired invitation disappears from the view too, not only on the next change', () => {
  const D = DK.blank(), t = 1e9;
  DK.apply(D, 'partner', { op: 'invite', mode: 'quiet', minutes: 60 }, t);
  assert.ok(DK.view(D, 'ayan', t + 60000).together);
  assert.equal(DK.view(D, 'ayan', t + 1800001).together, null);
});

test('messages from the room never use a gendered pronoun for Claire', () => {
  const D = DK.blank();
  assert.throws(() => DK.apply(D, 'ayan', { op: 'plan', perm: 'edit' }, 1), e => !/\b(her|she)\b/i.test(e.message));
  assert.throws(() => DK.apply(D, 'ayan', { op: 'suggest', text: 'hi' }, 1), e => !/\b(her|she)\b/i.test(e.message));
  assert.doesNotMatch(read('universe/desk.js').match(/err\(\d+, [^)]*\)/g).join('\n'), /\b(her|she)\b/i);
});

test('the local room keeps the desk as it was when a change is refused or cannot be saved', () => {
  assert.match(read('tools/pavilion-server.cjs'), /before = JSON\.stringify\(d\.desk\); try \{ DK\.apply\(d\.desk, mid, b, now\); persist\(\); \} catch \(e\) \{ d\.desk = JSON\.parse\(before\);/);
});

test('Ayan\'s desk: a plan from an earlier day is not shown as today\'s, and an update while typing is not lost', () => {
  assert.match(deskScript, /old = P0\.perm !== 'none' && P0\.d && P0\.d !== today\(\)/);
  assert.match(deskScript, /canOrder = P\.perm === 'edit' && !P\.lock && !old/);
  assert.match(deskScript, /new Date\(Date\.now\(\) - \(\(V && V\.skew\) \|\| 0\)\)/);
  assert.match(deskScript, /const k = JSON\.stringify\(\[today\(\), /);
  assert.match(deskScript, /Claire hasn\\'t opened the desk today/);
  // the drawn state is remembered only when it was actually drawn
  assert.match(deskScript, /TEXTAREA\|SELECT\/\.test\(f\.tagName\)\) return;\n\s*key = k; main.innerHTML = body\(\);/);
});

test('both desks count half the round trip, so a slow answer does not shift the shared clock', () => {
  assert.match(deskScript, /j\.skew = j\.now \? \(t0 \+ Date\.now\(\)\) \/ 2 - j\.now : 0/);
  assert.match(claire, /j\.skew = j\.now \? \(t0 \+ Date\.now\(\)\) \/ 2 - j\.now : 0/);
});

test('Claire\'s desk: an order is used once, only for today and never into a locked plan; a lost plan update is sent again', () => {
  const ok = claire.slice(claire.indexOf('    noteok: b => {'), claire.indexOf('    noteno:'));
  assert.match(ok, /use = x\.order && x\.d === ymd\(\)/);
  assert.match(ok, /if \(use && S\.lock\) return note\(/);
  assert.match(ok, /ack\(x\.n\)/); assert.match(ok, /else desk\(\{ op: 'seen', n: x\.n, ok: !x\.order \}\)/);
  // remembered on the desk, so "Step back" stays stepped back after a reload
  assert.match(claire, /!auto\.has\(x\.n\) && !used\.includes\(x\.n\)\) \{\n\s*auto\.add\(x\.n\); S\.dkUsed = [^\n]*ack\(x\.n\);/);
  // an answer is marked sent only when the room took it; a failed sharing change is retried with its setting
  assert.match(claire, /const ack = n => \{ acked\.add\(n\); desk\(\{ op: 'seen', n, ok: true \}\)\.then\(j => \{ if \(!j\) acked\.delete\(n\); \}\); \};/);
  assert.match(claire, /if \(j && planDirty\) sharePlan\(\)/);
  // only the latest sharing change is kept for a retry, and every plan update carries it until the room has it
  assert.match(claire, /const want = change \|\| pendPerm, q = change \? \+\+permSeq : permSeq, sk = /);
  assert.equal((claire.match(/op\.perm !== undefined && q === permSeq\) pendPerm = /g) || []).length, 3);
  assert.match(claire, /if \(pendPerm === null\) S\.routine\.companion = pm;/);
  assert.match(claire, /lock: \(\) => \{ S\.lock = !S\.lock; save\(\); sharePlan\(undefined, true\);/);
});

test('closed cultivation: Claire sees the door is shut until the time Ayan picked, and hiding still hides it', () => {
  const D = DK.blank(), t = 1e12, until = t + 3 * 3600000;
  DK.apply(D, 'ayan', { op: 'beat', studying: true, closed: until }, t);
  const v = DK.view(D, 'partner', t + 1000);
  assert.equal(v.closed, until, 'Claire sees the time the door opens');
  assert.equal(v.myClosed, 0, 'and it is not shown back to her as her own');
  assert.equal(DK.view(D, 'ayan', t + 1000).myClosed, until);
  const card = DK.ui(v, { name: 'Ayan', btn: 'b', pri: 'p', small: 's' }, t);
  assert.match(card, /Ayan is in closed cultivation until /);
  assert.match(card, /Ayan is studying\. Ayan is not free until then\./);
  // a check-in from a device that never set the door leaves it alone
  DK.apply(D, 'ayan', { op: 'beat', studying: false }, t + 20000);
  assert.equal(DK.view(D, 'partner', t + 21000).closed, until);
  // it ends by itself at the time
  assert.equal(DK.view(D, 'partner', until + 1).closed, 0);
  // hiding the desk hides the door too
  DK.apply(D, 'ayan', { op: 'hide', on: true }, t + 30000);
  assert.equal(DK.view(D, 'partner', t + 31000).closed, 0);
  // opening the door early clears it
  DK.apply(D, 'ayan', { op: 'hide', on: false, at: t + 32000 }, t + 32000);
  DK.apply(D, 'ayan', { op: 'beat', studying: false, closed: 0 }, t + 40000);
  assert.equal(DK.view(D, 'partner', t + 41000).closed, 0);
  // the pages: the time is kept on Ayan's device, sent with the check-in, and shown on Claire's desk
  assert.match(deskScript, /kg-closed-cultivation-v1/);
  assert.match(deskScript, /closed: c/);
  assert.match(deskScript, /data-kdl="closed"/);
  assert.match(deskScript, /data-kdl="open"/);
  assert.match(claire, /DV\.closed/);
  assert.match(deskScript, /V\.myClosed/);
  // the card at the top of Claire's desk: the time left, the time the door opens, and that Ayan is not free
  assert.match(claire, /<aside id="cd-closed" hidden aria-label="Ayan's closed cultivation"><\/aside>/);
  assert.match(claire, /Ayan · closed cultivation<\/span><b class="cdc-t" data-cdc-clock>/);
  assert.match(claire, /not free until \$\{closedAt\(u\)\}/);
  assert.match(claire, /paintClosed\(\);/);
});
