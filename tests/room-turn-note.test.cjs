// Room idea #70 (13 Dec 2026): a note when it's your move or a game is offered, while the room is open but not in view. Opt-in per device.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const h = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8');
const src = h.slice(h.indexOf('  const turnNoteOn = '), h.indexOf("  document.addEventListener('visibilitychange', () => { if (!document.hidden) { document.title = baseTitle;"));
function page(hour) {
  const notes = [], ls = { 'K-turnnote': '1' };
  const ctx = { K: 'K', V: null, ME: () => 'ayan', nm: m => m === 'ayan' ? 'Ayan' : 'Claire', GT: g => ({ drop4: 'Drop Four', chess: 'Chess' }[g]),
    localStorage: { getItem: k => ls[k] ?? null }, document: { title: 'Room', hidden: false }, focus() {},
    Notification: Object.assign(function (t, o) { notes.push(o.body); }, { permission: 'granted' }),
    Date: class extends Date { constructor() { super('2026-12-13T' + String(hour).padStart(2, '0') + ':00:00'); } } };
  vm.createContext(ctx); vm.runInContext(src + ';this.turnNote = turnNote;', ctx); return { ctx, notes, ls };
}
const view = (turn, step) => ({ round: { id: 'r1', status: 'active', game: 'drop4', turn, step: step || 'play', data: {} }, offer: null });
test('a move that comes back to you while hidden pings once; in view or on first load, nothing', () => {
  const { ctx, notes } = page(20);
  ctx.V = view('ayan'); ctx.turnNote(); assert.equal(notes.length, 0, 'first view');
  ctx.document.hidden = true; ctx.V = view('partner'); ctx.turnNote(); ctx.V = view('ayan'); ctx.turnNote(); ctx.turnNote();
  assert.deepEqual(notes, ['Your move in Drop Four']); assert.equal(ctx.document.title, '● Room');
  ctx.V = view('partner'); ctx.turnNote(); ctx.V = view('ayan'); ctx.turnNote(); assert.equal(notes.length, 2, 'each return of the move');
  ctx.document.hidden = false; ctx.V = view('partner'); ctx.turnNote(); ctx.V = view('ayan'); ctx.turnNote(); assert.equal(notes.length, 2, 'in view: no note');
});
test('an offer from the other person pings; your own does not; only the game name is shown', () => {
  const { ctx, notes } = page(20); ctx.V = { round: null, offer: null }; ctx.turnNote(); ctx.document.hidden = true;
  ctx.V = { round: null, offer: { id: 'o1', by: 'ayan', game: 'chess' } }; ctx.turnNote(); assert.equal(notes.length, 0);
  ctx.V = { round: null, offer: { id: 'o2', by: 'partner', game: 'chess' } }; ctx.turnNote(); assert.deepEqual(notes, ['Claire would like to play Chess']);
});
test('after an offer you looked at, the move coming back to you still pings (found by the 100-run sim)', () => {
  const { ctx, notes } = page(20); ctx.V = view('partner'); ctx.turnNote(); ctx.document.hidden = true; ctx.V = view('ayan'); ctx.turnNote(); assert.equal(notes.length, 1);
  ctx.document.hidden = false; ctx.V = { round: null, offer: { id: 'o1', by: 'partner', game: 'chess' } }; ctx.turnNote();
  ctx.document.hidden = true; ctx.V = view('ayan'); ctx.turnNote(); assert.equal(notes.length, 2);
});
test('quiet from 1:30 to 7 AM, and nothing without the opt-in', () => {
  const a = page(3); a.ctx.V = view('partner'); a.ctx.turnNote(); a.ctx.document.hidden = true; a.ctx.V = view('ayan'); a.ctx.turnNote(); assert.equal(a.notes.length, 0); assert.equal(a.ctx.document.title, '● Room', 'the tab dot still shows');
  const b = page(20); b.ls['K-turnnote'] = '0'; b.ctx.V = view('partner'); b.ctx.turnNote(); b.ctx.document.hidden = true; b.ctx.V = view('ayan'); b.ctx.turnNote(); assert.equal(b.notes.length, 0);
});
test('the menu has the per-device toggle and the view handler calls turnNote', () => {
  assert.match(h, /id="turnnote"/); assert.match(h, /breakAsk\(\); turnNote\(\); \}\);/); assert.match(h, /Notification\.requestPermission/);
});
