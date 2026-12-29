// Writing Table & HabitDesk Refresh Guard Fix (universe/table-refresh-fix.js):
// Verifies HabitDesk.refresh() runs immediately on the Writing Table (body.kt-p-table) even when
// body still carries kg-sec-study or #habit-desk has 0 wrapper height, works whether loaded before
// or after subject-focus.js's q155 wrapper, continues deferring on hidden Study > Practice views,
// blurs stale input focus on [data-tq] clicks, and flushes deferred refreshes when entering kt-p-table.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'universe/table-refresh-fix.js'), 'utf8');
const dcSrc = fs.readFileSync(path.join(root, 'universe/desk-chat.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

function makeClassList(initial) {
  const set = new Set(initial || []);
  return {
    contains: c => set.has(c),
    add: c => set.add(c),
    remove: c => set.delete(c),
    _set: set
  };
}

function loadCase({ bodyClasses, hdRects, hdHeight, dayMapVisible, sfWrappedAlready, captureRaw }) {
  let rawCount = 0;
  const cl = makeClassList(bodyClasses);
  const docListeners = {};
  let activeEl = null;
  const hdEl = {
    isConnected: true,
    offsetHeight: hdHeight == null ? 0 : hdHeight,
    getClientRects: () => hdRects || [],
    getBoundingClientRect: () => ({ width: hdHeight > 0 ? 400 : 0, height: hdHeight || 0 }),
    contains: el => el === activeEl,
    dispatchEvent() {}
  };
  const dayMapEl = {
    isConnected: true,
    offsetHeight: dayMapVisible ? 600 : 0,
    getClientRects: () => (dayMapVisible ? [{ width: 800, height: 600 }] : []),
    getBoundingClientRect: () => ({ width: dayMapVisible ? 800 : 0, height: dayMapVisible ? 600 : 0 })
  };

  function rawRefresh() {
    rawCount++;
    return true;
  }

  let initialRefresh = rawRefresh;
  if (sfWrappedAlready) {
    const sfWrap = function () {
      if (cl.contains('kg-sec-study') && !cl.contains('kt-v-session')) return true;
      for (const s of ['library', 'plan', 'progress', 'company', 'settings']) {
        if (cl.contains('kg-sec-' + s)) return true;
      }
      const r = hdEl.getClientRects();
      if (!r.length || hdEl.offsetHeight <= 0) return true;
      return rawRefresh();
    };
    sfWrap.__sfStableWrapped = true;
    initialRefresh = sfWrap;
  }

  const doc = {
    readyState: 'complete',
    body: { classList: cl },
    get activeElement() { return activeEl; },
    getElementById: id => {
      if (id === 'habit-desk') return hdEl;
      if (id === 'hb-day-map') return dayMapEl;
      return null;
    },
    addEventListener: (k, fn) => { (docListeners[k] = docListeners[k] || []).push(fn); }
  };

  const win = {
    HabitDesk: { refresh: initialRefresh },
    KgSubjectFocus: { isHabitDeskVisible: () => false },
    addEventListener() {},
    dispatchEvent() {}
  };
  if (captureRaw) win.__kgRawHabitRefresh = rawRefresh;

  const ctx = {
    window: win,
    document: doc,
    Event: function (t) { this.type = t; },
    Object, Array, Set, Date, setTimeout, clearTimeout, console
  };
  vm.runInNewContext(src, ctx);
  return {
    win, doc, cl, hdEl, dayMapEl, docListeners,
    setActiveEl: el => { activeEl = el; },
    getRawCount: () => rawCount
  };
}

test('Writing Table (kt-p-table) always runs HabitDesk.refresh even when kg-sec-study lingers and #habit-desk has 0 wrapper height', () => {
  const c1 = loadCase({
    bodyClasses: ['kt-p-table', 'kg-sec-study'],
    hdRects: [],
    hdHeight: 0,
    dayMapVisible: true,
    sfWrappedAlready: true,
    captureRaw: false
  });
  assert.equal(c1.win.KgTableRefreshFix.isDeskOrTableVisible(), true);
  c1.win.HabitDesk.refresh();
  assert.equal(c1.getRawCount(), 1, 'refresh runs through sfWrapper on kt-p-table');
  assert.equal(c1.cl.contains('kg-sec-study'), true, 'restores body classes after refresh');
  assert.equal(c1.hdEl.offsetHeight, 0, 'restores #habit-desk offsetHeight after refresh');

  const c2 = loadCase({
    bodyClasses: ['kt-p-table', 'kg-sec-plan'],
    hdRects: [],
    hdHeight: 0,
    dayMapVisible: true,
    sfWrappedAlready: true,
    captureRaw: true
  });
  c2.win.HabitDesk.refresh();
  assert.equal(c2.getRawCount(), 1, 'refresh calls captured raw HabitDesk.refresh directly');
});

test('hidden Study > Practice still defers HabitDesk.refresh, then flushes cleanly when switching to kt-p-table', () => {
  const c = loadCase({
    bodyClasses: ['kg-sec-study'],
    hdRects: [],
    hdHeight: 0,
    dayMapVisible: false,
    sfWrappedAlready: false,
    captureRaw: true
  });
  assert.equal(c.win.KgTableRefreshFix.isDeskOrTableVisible(), false);
  c.win.HabitDesk.refresh();
  assert.equal(c.getRawCount(), 0, 'deferred while genuinely hidden on Study > Practice');
  assert.equal(c.win.KgTableRefreshFix.isDeferred(), true);

  c.cl.add('kt-p-table');
  c.win.KgTableRefreshFix.flushDeferred();
  assert.equal(c.getRawCount(), 1, 'flushes deferred refresh on Writing Table');
  assert.equal(c.win.KgTableRefreshFix.isDeferred(), false);
});

test('clicking a CHANGE TODAY [data-tq] button blurs stale input focus inside #habit-desk and desk-chat.js auto-loads the fix', () => {
  const c = loadCase({
    bodyClasses: ['kt-p-table'],
    hdRects: [{ width: 800 }],
    hdHeight: 600,
    dayMapVisible: true,
    sfWrappedAlready: false,
    captureRaw: true
  });
  let didBlur = false;
  const staleInput = { tagName: 'INPUT', blur() { didBlur = true; } };
  c.setActiveEl(staleInput);
  const btn = { tagName: 'BUTTON', closest: sel => (sel.includes('[data-tq]') ? btn : null) };
  for (const fn of (c.docListeners.click || [])) fn({ target: btn });
  assert.equal(didBlur, true, 'blurs stale focused input inside #habit-desk on [data-tq] click');

  assert.ok(dcSrc.includes("tr.src = 'universe/table-refresh-fix.js'"), 'desk-chat.js auto-loads table-refresh-fix.js');
  assert.ok(dcSrc.includes('window.__kgRawHabitRefresh = window.HabitDesk.refresh'), 'desk-chat.js captures unwrapped HabitDesk.refresh');
  assert.doesNotMatch(dcSrc, /\/api\/events|\/api\/desk|\/api\/view/);
  assert.doesNotMatch(dcSrc, /\b(her|she)\b/i);
  assert.match(swSrc, /const CACHE = 'kaguya-desk-q\d+';/);
});
