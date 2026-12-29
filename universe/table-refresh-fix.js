// Writing Table & HabitDesk Refresh Guard Fix (29 Dec 2026, q162):
// Fixes bug introduced in q155 where subject-focus.js's isHabitDeskVisible() returned false on the
// Writing Table (body.kt-p-table) whenever a non-today section class (e.g. kg-sec-study) remained on
// document.body or #habit-desk had 0 wrapper height, silently swallowing HabitDesk.refresh() and making
// CHANGE TODAY buttons (I just woke up, Re-plan from now, Undo re-plan, Food break now, Ask the Planner,
// Hours, Focus, Only, Study starts, Exam only) appear completely unresponsive.
// Also clears stale input focus and stuck pointer-down guards on Writing Table button clicks/submits,
// while preserving the anti-flash HabitDesk defer when genuinely on Study > Practice.
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  if (window.KgTableRefreshFix) return;

  const BLOCKING_SECS = ['kg-sec-study', 'kg-sec-library', 'kg-sec-plan', 'kg-sec-progress', 'kg-sec-company', 'kg-sec-settings'];

  function isElVisible(el) {
    if (!el || !el.isConnected) return false;
    try {
      const rects = typeof el.getClientRects === 'function' ? el.getClientRects() : [{ width: 1 }];
      if (!rects || rects.length === 0) return false;
      if (el.offsetHeight != null && el.offsetHeight <= 0) {
        const b = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
        if (!b || (b.width <= 0 && b.height <= 0)) return false;
      }
      return true;
    } catch (e) { return true; }
  }

  function isDeskOrTableVisible() {
    if (typeof document === 'undefined') return true;
    const cl = document.body && document.body.classList;
    if (cl && (cl.contains('kt-p-table') || cl.contains('kt-v-session') || cl.contains('kg-sec-today'))) {
      return true;
    }
    const dayMap = typeof document.getElementById === 'function' ? document.getElementById('hb-day-map') : null;
    if (isElVisible(dayMap)) return true;
    const sessCard = typeof document.getElementById === 'function' ? document.getElementById('hb-session-card') : null;
    if (isElVisible(sessCard)) return true;
    if (cl) {
      for (const s of BLOCKING_SECS) {
        if (cl.contains(s)) return false;
      }
    }
    const hd = typeof document.getElementById === 'function' ? document.getElementById('habit-desk') : null;
    return isElVisible(hd);
  }

  function invokeThroughSfWrapper(fn, ctx, args) {
    const cl = typeof document !== 'undefined' && document.body && document.body.classList;
    const removed = [];
    if (cl && typeof cl.remove === 'function') {
      for (const cls of BLOCKING_SECS) {
        if (cl.contains(cls)) {
          cl.remove(cls);
          removed.push(cls);
        }
      }
    }
    const hd = typeof document !== 'undefined' && typeof document.getElementById === 'function'
      ? document.getElementById('habit-desk') : null;
    let patchedRects = false, origRects = null, hadOwnRects = false;
    let patchedHeight = false, origHeightDesc = null;
    if (hd) {
      try {
        const r = typeof hd.getClientRects === 'function' ? hd.getClientRects() : [{ width: 1 }];
        if (!r || r.length === 0) {
          hadOwnRects = Object.prototype.hasOwnProperty.call(hd, 'getClientRects');
          origRects = hd.getClientRects;
          hd.getClientRects = () => [{ width: 1, height: 1 }];
          patchedRects = true;
        }
        if (hd.offsetHeight === 0) {
          origHeightDesc = Object.getOwnPropertyDescriptor(hd, 'offsetHeight');
          Object.defineProperty(hd, 'offsetHeight', { configurable: true, get: () => 1 });
          patchedHeight = true;
        }
      } catch (e) {}
    }
    try {
      return fn.apply(ctx, args);
    } finally {
      if (patchedHeight && hd) {
        try {
          if (origHeightDesc) Object.defineProperty(hd, 'offsetHeight', origHeightDesc);
          else delete hd.offsetHeight;
        } catch (e) {}
      }
      if (patchedRects && hd) {
        try {
          if (hadOwnRects) hd.getClientRects = origRects;
          else delete hd.getClientRects;
        } catch (e) {}
      }
      if (cl && typeof cl.add === 'function') {
        for (const cls of removed) cl.add(cls);
      }
    }
  }

  let deferred = false;
  let lastRefreshFalse = false;
  let fallbackWrappedFn = null;

  function callUnderlyingRefresh(args) {
    const hdObj = window.HabitDesk;
    if (!hdObj) return false;
    const raw = window.__kgRawHabitRefresh;
    if (typeof raw === 'function' && !raw.__sfStableWrapped && !raw.__trFixWrapped) {
      return raw.apply(hdObj, args);
    }
    if (typeof fallbackWrappedFn === 'function') {
      return invokeThroughSfWrapper(fallbackWrappedFn, hdObj, args);
    }
    return false;
  }

  function flushDeferred() {
    if (!deferred) return false;
    if (!isDeskOrTableVisible()) return false;
    deferred = false;
    try {
      const res = callUnderlyingRefresh([]);
      lastRefreshFalse = res === false;
      return res;
    } catch (e) {
      return false;
    }
  }

  function installWrapper() {
    const hdObj = window.HabitDesk;
    if (!hdObj || typeof hdObj.refresh !== 'function') return false;
    const cur = hdObj.refresh;
    if (cur.__trFixWrapped) return true;

    if (!cur.__sfStableWrapped && !window.__kgRawHabitRefresh) {
      window.__kgRawHabitRefresh = cur;
    } else if (cur.__sfStableWrapped) {
      fallbackWrappedFn = cur;
    }

    const fixedRefresh = function () {
      if (!isDeskOrTableVisible()) {
        deferred = true;
        return true;
      }
      deferred = false;
      const res = callUnderlyingRefresh(arguments);
      lastRefreshFalse = res === false;
      return res;
    };
    fixedRefresh.__sfStableWrapped = true;
    fixedRefresh.__trFixWrapped = true;
    hdObj.refresh = fixedRefresh;

    if (window.KgSubjectFocus && typeof window.KgSubjectFocus === 'object') {
      window.KgSubjectFocus.isHabitDeskVisible = isDeskOrTableVisible;
    }
    return true;
  }

  function isField(el) {
    return !!(el && el.tagName && /^(INPUT|TEXTAREA|SELECT)$/i.test(el.tagName));
  }

  function scheduleTableRetry(allowUnstick) {
    if (!window.HabitDesk || typeof window.HabitDesk.refresh !== 'function') return;
    setTimeout(() => {
      if (!isDeskOrTableVisible()) return;
      if (lastRefreshFalse || deferred) {
        const res = window.HabitDesk.refresh();
        if (res === false && allowUnstick) {
          setTimeout(() => {
            if (!isDeskOrTableVisible()) return;
            const hd = typeof document !== 'undefined' && typeof document.getElementById === 'function'
              ? document.getElementById('habit-desk') : null;
            const ae = typeof document !== 'undefined' ? document.activeElement : null;
            const typingInHd = !!(hd && ae && isField(ae) && typeof hd.contains === 'function' && hd.contains(ae));
            if (!typingInHd && typeof Event === 'function') {
              try { if (hd && typeof hd.dispatchEvent === 'function') hd.dispatchEvent(new Event('pointercancel', { bubbles: true })); } catch (e) {}
              try { if (typeof window.dispatchEvent === 'function') window.dispatchEvent(new Event('pointercancel')); } catch (e) {}
              setTimeout(() => { try { window.HabitDesk?.refresh(); } catch (e) {} }, 20);
            }
          }, 140);
        }
      }
    }, 35);
  }

  installWrapper();

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('click', ev => {
      const target = ev && ev.target;
      if (!target || typeof target.closest !== 'function') return;
      const btn = target.closest('[data-tq], #hb-day-map button, .kg-tq button');
      if (!btn) return;
      installWrapper();
      const hd = typeof document.getElementById === 'function' ? document.getElementById('habit-desk') : null;
      const ae = document.activeElement;
      if (hd && ae && ae !== btn && isField(ae) && typeof hd.contains === 'function' && hd.contains(ae)) {
        try { ae.blur(); } catch (e) {}
      }
      scheduleTableRetry(true);
    }, true);

    document.addEventListener('submit', ev => {
      const form = ev && ev.target;
      if (!form || typeof form.matches !== 'function' || !form.matches('[data-tqf], #hb-day-map form')) return;
      installWrapper();
      setTimeout(() => {
        const ae = document.activeElement;
        if (ae && isField(ae) && typeof form.contains === 'function' && form.contains(ae)) {
          try { ae.blur(); } catch (e) {}
        }
        try { window.HabitDesk?.refresh(); } catch (e) {}
      }, 25);
    }, true);

    if (typeof MutationObserver === 'function') {
      const watchBody = () => {
        if (!document.body) return;
        new MutationObserver(() => {
          installWrapper();
          if (isDeskOrTableVisible()) flushDeferred();
        }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchBody);
      else watchBody();
    }
  }

  if (typeof window.addEventListener === 'function') {
    window.addEventListener('focus', () => {
      installWrapper();
      if (isDeskOrTableVisible()) setTimeout(flushDeferred, 20);
    });
    window.addEventListener('hashchange', () => {
      installWrapper();
      if (isDeskOrTableVisible()) setTimeout(flushDeferred, 30);
    });
  }

  window.KgTableRefreshFix = {
    isDeskOrTableVisible,
    installWrapper,
    flushDeferred,
    isDeferred: () => deferred
  };
})();
