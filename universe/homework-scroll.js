// Dedicated Homeworks Section inside Lecture Scroll (25 Dec 2026):
// 1) Adds a standalone "📌 Homeworks" tab inside BOTH:
//    - The Lecture Scroll modal (M.lecPicker -> #kg-lecpick), and
//    - The Active Session Notes card (window.__kgMountSessionNotes -> #hb-session-card .kg-ss-lec),
//    plus a quick-open button on Study > Notes and Study > Saved notes.
// 2) Stores uploaded homework PDFs/photos in M.L.homeworks (separate from L.lectures and L.modules)
//    so homeworks NEVER enter spaced repetition, never spawn lecture skills, and never pollute covered chapters.
//    Attachments reuse M.saveNotesFiles & M.notesFile (IndexedDB), so Full Backup/Restore covers them.
// 3) Supports single or bulk multi-PDF upload (up to 200 files at once, Separate entry per PDF checked by default)
//    with automatic Subject, Chapter, Lecture #, and RACE / Sheet / HCV / DPP badge detection from filenames.
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.MoonLab) return;
  if (window.KgHomeworkScroll) return;

  const M = window.MoonLab;
  const SUBJS = ['Physics', 'Maths', 'Chemistry'];

  const L = () => M.L || {};
  const esc = s => (typeof M.esc === 'function'
    ? M.esc(s)
    : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const today = () => (typeof M.today === 'function' ? M.today() : new Date().toISOString().slice(0, 10));
  const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const uid = p => (p || 'hwdoc') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function ensureStore() {
    const lab = L();
    if (!Array.isArray(lab.homeworks)) lab.homeworks = [];
    return lab.homeworks;
  }

  function chListFor(subj) {
    const sf = window.KgSubjectFocus;
    if (sf && sf.CH_LIST && Array.isArray(sf.CH_LIST[subj])) return sf.CH_LIST[subj];
    return [];
  }

  function chTitle(id) {
    if (!id) return '';
    if (typeof M.chName === 'function') {
      const n = M.chName(id);
      if (n && n !== id) return n;
    }
    for (const s of SUBJS) {
      const hit = chListFor(s).find(x => x[0] === id);
      if (hit) return hit[1];
    }
    return String(id).replace(/^[mpc]-/, '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  function cleanFilename(name) {
    return String(name || '')
      .replace(/\.(pdf|html?|png|jpe?g|webp|gif|txt|md)$/i, '')
      .replace(/[_\-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120);
  }

  const PHYS_CH_HINTS = [
    [/\b(kinematics|projectile|relative\s*motion|rectilinear)\b/, ['kinematics', 'motion']],
    [/\b(vector|vectors)\b/, ['vector', 'basic math']],
    [/\b(units?\s*(?:and\s*)?dimensions?|error|measurement)\b/, ['unit', 'dimension', 'error']],
    [/\b(laws?\s*of\s*motion|nlm|newton)\b/, ['laws of motion', 'newton', 'nlm']],
    [/\bfriction\b/, ['friction', 'laws of motion']],
    [/\b(work\s*power|wpe)\b/, ['work', 'power', 'energy']],
    [/\bcircular\s*motion\b/, ['circular']],
    [/\b(centre\s*of\s*mass|center\s*of\s*mass|com|collision)\b/, ['centre of mass', 'center of mass']],
    [/\b(rotational|rotation|rigid\s*body)\b/, ['rotational', 'rigid']],
    [/\b(fluid|hydrostat|bernoulli|viscosity|surface\s*tension)\b/, ['fluid', 'properties of matter']],
    [/\b(thermodynamics|thermo|carnot)\b/, ['thermodynamics']],
    [/\b(ktg|kinetic\s*theory)\b/, ['kinetic theory', 'ktg', 'thermodynamics']],
    [/\b(calorimetry|elasticity|heat\s*transfer|thermal)\b/, ['calorimetry', 'thermal', 'heat', 'elasticity']],
    [/\b(waves?|sound\s*wave)\b/, ['wave', 'sound']],
    [/\b(oscillation|shm)\b/, ['oscillation', 'shm']],
    [/\b(emi|electromagnetic\s*induction|emiac)\b/, ['induction', 'emi']],
    [/\b(alternating\s*current|\bac\b)\b/, ['alternating', 'ac']],
    [/\b(magnet|magnetism)\b/, ['magnet']],
    [/\b(wave\s*optics|ray\s*optics|optics)\b/, ['optics']]
  ];

  function matchChapterId(subj, low) {
    const chs = chListFor(subj);
    for (const [id, name] of chs) {
      const nn = norm(name);
      if (nn.length >= 4 && (low.includes(nn) || (nn.split(' ').length >= 2 && nn.split(' ').every(w => w.length <= 2 || low.includes(w))))) {
        return id;
      }
    }
    if (subj === 'Physics') {
      for (const [rx, keywords] of PHYS_CH_HINTS) {
        if (rx.test(low)) {
          for (const kw of keywords) {
            const hit = chs.find(([, name]) => norm(name).includes(kw));
            if (hit) return hit[0];
          }
        }
      }
    }
    if (subj === 'Maths') {
      if (/\bsets\b/.test(low)) return (chs.find(([id]) => id.includes('sets')) || [''])[0];
      if (/\b(basic\s+maths?|logarithm|modulus|fom)\b/.test(low)) return (chs.find(([id]) => id.includes('basic-math')) || [''])[0];
    }
    return '';
  }

  function guessHomeworkMeta(filename, fallbackSubj) {
    const raw = String(filename || '');
    const low = norm(raw);

    let subj = SUBJS.includes(fallbackSubj) ? fallbackSubj : 'Physics';
    if (/\b(phys|physics|kinematics|vector|units|dimensions|laws\s+of\s+motion|nlm|friction|fluid|thermodynamics|rotational|mechanics|shm|waves|calorimetry|ktg|emi|magnet|optics|electrostat|capacitor|current\s+electricity|gravitation|modern\s+physics)\b/.test(low)) {
      subj = 'Physics';
    } else if (/\b(chem|chemistry|organic|inorganic|physical\s+chem|mole\s+concept|atomic\s+structure|bonding|equilibrium|electrochem|kinetics|goc|ioc|alkane|alkene|alcohol|aldehyde|amine|coordination|metallurgy)\b/.test(low)) {
      subj = 'Chemistry';
    } else if (/\b(math|maths|mathematics|quadratic|logarithm|calculus|matrix|matrices|determinant|parabola|ellipse|hyperbola|binomial|permutation|probability|trigonometr|3d\s+geo|integration|differentiation|conic|basic\s+math|sets)\b/.test(low)) {
      subj = 'Maths';
    }

    const ch = matchChapterId(subj, low);

    let lecNo = '';
    const lm = /(?:^|[\s_\-])(?:lec(?:ture)?[\s_\-]*|l)0*(\d{1,2})(?=$|[\s_\-\.])/i.exec(raw);
    if (lm) lecNo = 'L' + Number(lm[1]);

    const tags = [];
    const rm = /race[\s_\-#]*(\d{1,2}(?:[\-–]\d{1,2})*)/i.exec(raw);
    if (rm) tags.push('RACE #' + rm[1].replace(/\-/g, ', #'));
    const dm = /dpp[\s_\-#]*(\d{1,2})/i.exec(raw);
    if (dm) tags.push('DPP #' + dm[1]);
    const tagText = raw.replace(/_/g, ' ');
    if (/\bhcv\b/i.test(tagText)) tags.push('HCV');
    if (/\bsheet\b/i.test(tagText)) tags.push('Sheet');
    const em = /\b(o[\-\s]?[123]|s[\-\s]?[123])\b/i.exec(tagText);
    if (em) tags.push(em[1].toUpperCase().replace(/\s+/, '-'));

    const clean = cleanFilename(raw);
    const title = clean || 'Homework PDF';
    return {
      title,
      subj,
      ch,
      lecNo,
      tag: tags.join(' · ')
    };
  }

  function searchHomeworks(list, query, subj) {
    const qWords = norm(query).split(' ').filter(Boolean);
    const out = [];
    for (const h of (list || [])) {
      if (!h || !h.id) continue;
      if (subj && h.subj !== subj) continue;
      if (!qWords.length) {
        out.push({ h, score: 1 });
        continue;
      }
      const hay = norm([h.subj, chTitle(h.ch), h.lecNo, h.tag, h.title, h.note].filter(Boolean).join(' '));
      const titleNorm = norm([h.title, chTitle(h.ch), h.tag].filter(Boolean).join(' '));
      let s = 0, ok = true;
      for (const w of qWords) {
        if (titleNorm.includes(w)) s += 4;
        else if (hay.includes(w)) s += 2;
        else { ok = false; break; }
      }
      if (ok) out.push({ h, score: s });
    }
    out.sort((a, b) => {
      if (qWords.length && b.score !== a.score) return b.score - a.score;
      const sa = SUBJS.indexOf(a.h.subj), sb = SUBJS.indexOf(b.h.subj);
      if (sa !== sb) return (sa < 0 ? 9 : sa) - (sb < 0 ? 9 : sb);
      const ca = chTitle(a.h.ch) || 'zzz', cb = chTitle(b.h.ch) || 'zzz';
      const cmp = ca.localeCompare(cb, undefined, { numeric: true, sensitivity: 'base' });
      if (cmp) return cmp;
      return String(a.h.title || '').localeCompare(String(b.h.title || ''), undefined, { numeric: true, sensitivity: 'base' });
    });
    return out.map(x => x.h);
  }

  async function saveFilesToHomework(hw, pickedFiles) {
    const arr = [...(pickedFiles || [])].slice(0, 200);
    if (!arr.length) return { saved: 0, errors: [] };
    if (typeof M.saveNotesFiles === 'function') {
      return await M.saveNotesFiles(hw, arr);
    }
    return { saved: 0, errors: ['File storage (M.saveNotesFiles) is unavailable in this browser.'] };
  }

  async function addHomeworksFromForm(opts) {
    const list = ensureStore();
    const subj = SUBJS.includes(opts.subj) ? opts.subj : 'Physics';
    const ch = String(opts.ch || '').trim();
    const rawTitle = String(opts.title || '').trim().slice(0, 120);
    const lecNo = String(opts.lecNo || '').trim().slice(0, 20);
    const tag = String(opts.tag || '').trim().slice(0, 80);
    const note = String(opts.note || '').trim().slice(0, 600);
    const picked = [...(opts.files || [])].slice(0, 200);
    const splitEach = opts.splitEach !== undefined ? !!opts.splitEach : (picked.length > 1 && !rawTitle);

    const created = [];
    const errors = [];

    if (splitEach && picked.length) {
      for (let i = 0; i < picked.length; i++) {
        const file = picked[i];
        opts.onStatus?.(`Uploading ${i + 1}/${picked.length}…`);
        const g = guessHomeworkMeta(file.name, subj);
        const hw = {
          id: uid('hwdoc'),
          subj: opts.keepSubj ? subj : g.subj,
          ch: ch || g.ch || '',
          lecNo: lecNo || g.lecNo || '',
          tag: tag || g.tag || '',
          title: g.title,
          note,
          made: today(),
          updatedAt: Date.now(),
          files: []
        };
        const r = await saveFilesToHomework(hw, [file]);
        if (r.errors && r.errors.length) errors.push(...r.errors);
        if (r.saved > 0) {
          list.push(hw);
          created.push(hw);
        }
      }
    } else {
      const title = rawTitle || (picked[0] ? cleanFilename(picked[0].name) : '');
      if (!title) return { created: [], errors: ['Choose one or more Homework PDFs/photos, or enter a title.'] };
      const g = picked[0] ? guessHomeworkMeta(picked[0].name, subj) : { ch: '', lecNo: '', tag: '' };
      const hw = {
        id: uid('hwdoc'),
        subj,
        ch: ch || g.ch || '',
        lecNo: lecNo || g.lecNo || '',
        tag: tag || g.tag || '',
        title,
        note,
        made: today(),
        updatedAt: Date.now(),
        files: []
      };
      if (picked.length) {
        opts.onStatus?.(`Uploading ${picked.length} file${picked.length === 1 ? '' : 's'}…`);
        const r = await saveFilesToHomework(hw, picked);
        if (r.errors && r.errors.length) errors.push(...r.errors);
      }
      list.push(hw);
      created.push(hw);
    }

    if (created.length) {
      M.save?.();
      M.render?.();
    }
    return { created, errors };
  }

  function updateHomework(id, patch) {
    const list = ensureStore();
    const hw = list.find(x => x && x.id === id);
    if (!hw) return null;
    if (patch.title != null) hw.title = String(patch.title).trim().slice(0, 120) || hw.title;
    if (patch.subj != null && SUBJS.includes(patch.subj)) hw.subj = patch.subj;
    if (patch.ch != null) hw.ch = String(patch.ch).trim();
    if (patch.lecNo != null) hw.lecNo = String(patch.lecNo).trim().slice(0, 20);
    if (patch.tag != null) hw.tag = String(patch.tag).trim().slice(0, 80);
    if (patch.note != null) hw.note = String(patch.note).trim().slice(0, 600);
    hw.updatedAt = Date.now();
    M.save?.();
    return hw;
  }

  async function deleteHomework(id) {
    const list = ensureStore();
    const hw = list.find(x => x && x.id === id);
    if (!hw) return false;
    const fids = (hw.files || []).slice();
    L().homeworks = list.filter(x => x !== hw);
    M.save?.();
    if (M.notesFile && typeof M.notesFile.del === 'function') {
      for (const fid of fids) {
        try { await M.notesFile.del(fid); } catch (e) {}
      }
    }
    M.render?.();
    return true;
  }

  function chapterSelectOptions(subj, selectedId) {
    const chs = chListFor(subj);
    return `<option value="">Chapter (auto-detect)</option>` + chs.map(([id, name]) =>
      `<option value="${esc(id)}" ${id === selectedId ? 'selected' : ''}>${esc(name)}</option>`
    ).join('');
  }

  // ---- Shared PDF / Image / HTML viewer helper ----
  function makeViewerBox() {
    let activeURL = '';
    const revoke = () => { if (activeURL) { try { URL.revokeObjectURL(activeURL); } catch (e) {} activeURL = ''; } };
    async function renderRecord(container, rec, opts = {}) {
      revoke();
      container.replaceChildren();
      if (!rec) {
        const p = document.createElement('p');
        p.className = 'kl-small';
        p.textContent = opts.emptyMsg || 'This file is not stored in this browser (files stay on the device that uploaded them). Attach it again or restore a full backup.';
        container.append(p);
        return;
      }
      if (rec.kind === 'pdf' && rec.blob instanceof Blob) {
        const pdfBlob = rec.blob.type === 'application/pdf' ? rec.blob : new Blob([rec.blob], { type: 'application/pdf' });
        activeURL = typeof window.__kgPdfURL === 'function' ? window.__kgPdfURL(pdfBlob) : URL.createObjectURL(pdfBlob);
        const topRow = document.createElement('div');
        topRow.className = 'kg-hw-vbar';
        const link = document.createElement('a');
        link.href = activeURL;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = '↗ Open Homework PDF in separate tab';
        topRow.append(link);
        container.append(topRow);
        if (typeof window.__kgPdfView === 'function') {
          container.append(window.__kgPdfView(pdfBlob, { title: rec.name || opts.title || 'Homework PDF', height: opts.height || '60vh', page: 0 }));
        } else {
          const frame = document.createElement('iframe');
          frame.src = activeURL;
          frame.title = rec.name || opts.title || 'Homework PDF';
          frame.style.cssText = 'display:block;width:100%;height:' + (opts.height || '60vh') + ';min-height:320px;border:0;background:#fff;border-radius:10px;margin-top:8px';
          container.append(frame);
        }
        return;
      }
      if (rec.kind === 'html' && rec.text) {
        const frame = document.createElement('iframe');
        frame.setAttribute('sandbox', '');
        frame.title = rec.name || opts.title || 'Homework HTML';
        frame.srcdoc = rec.text;
        frame.style.cssText = 'display:block;width:100%;height:' + (opts.height || '60vh') + ';min-height:320px;border:0;background:#fff;border-radius:10px;margin-top:8px';
        container.append(frame);
        return;
      }
      if (/^data:image\/(png|jpeg|webp|gif);base64,/i.test(rec.img || '')) {
        const img = document.createElement('img');
        img.src = rec.img;
        img.alt = rec.name || opts.title || 'Homework image';
        img.style.cssText = 'display:block;max-width:100%;border-radius:8px;margin-top:8px';
        container.append(img);
        return;
      }
      const p = document.createElement('p');
      p.className = 'kl-small';
      p.textContent = 'Attachment saved without previewable bytes.';
      container.append(p);
    }
    return { renderRecord, revoke };
  }

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('kg-hwscroll-css')) return;
    const s = document.createElement('style');
    s.id = 'kg-hwscroll-css';
    s.textContent = `
.kg-hw-pane{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden}
.kg-hw-pane[hidden],.kg-ss-hwpane[hidden],.kg-ss-hwview[hidden]{display:none!important}
.kg-hw-badge{flex:none;min-width:40px;text-align:center;padding:3px 6px;border-radius:8px;background:rgba(243,195,122,.18);color:#f5d08a;font:800 11.5px inherit;letter-spacing:.03em}
.kg-hw-tag{display:inline-block;margin-left:5px;padding:1px 6px;border-radius:999px;background:rgba(143,227,176,.16);color:#a7edc2;font:700 11px inherit}
.kg-hw-note{display:block;margin-top:3px;font-size:12px;color:#e8d3a8;line-height:1.35}
.kg-hw-viewer{margin:6px 12px 10px;padding:10px;border-radius:12px;background:rgba(0,0,0,.28);border:1px solid rgba(217,188,121,.32);display:flex;flex-direction:column;gap:6px}
.kg-hw-vbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12.5px}
.kg-hw-vbar a{color:#9fd8ff;text-decoration:underline}
.kg-ss-hwupload{margin:8px 0;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.22);border:1px dashed rgba(217,188,121,.45);display:grid;gap:6px}
.kg-ss-hwupload input:not([type=file]):not([type=checkbox]),.kg-ss-hwupload select{width:100%;box-sizing:border-box;padding:6px 8px;border-radius:8px;border:1px solid rgba(239,230,211,.22);background:rgba(0,0,0,.3);color:inherit;font:12.5px inherit}
`;
    document.head.appendChild(s);
  }

  // ---- 1) Enhance the Lecture Scroll Modal (#kg-lecpick) with a 3rd "📌 Homeworks" tab ----
  let pendingModalOpts = null;
  let hwModalState = { subj: '', q: '' };

  function enhanceLecPickerDialog(box, opt = {}) {
    if (!box || box.dataset.hwEnhanced) return box;
    const head = box.querySelector('.kg-lp-head');
    if (!head) return box;
    box.dataset.hwEnhanced = '1';
    injectStyles();

    const headTitle = head.querySelector('b');
    const headCount = head.querySelector('.kg-lp-count');

    let tabs = box.querySelector('.kg-mod-tabs');
    if (!tabs) {
      tabs = document.createElement('div');
      tabs.className = 'kg-mod-tabs';
      tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-label', 'Scroll sections');
      tabs.innerHTML = `<button type="button" role="tab" data-mod-tab="lectures" aria-selected="true">📜 Lectures</button>`;
      head.after(tabs);
    }

    let hwTabBtn = tabs.querySelector('[data-hw-tab="homeworks"]');
    if (!hwTabBtn) {
      hwTabBtn = document.createElement('button');
      hwTabBtn.type = 'button';
      hwTabBtn.setAttribute('role', 'tab');
      hwTabBtn.dataset.hwTab = 'homeworks';
      hwTabBtn.setAttribute('aria-selected', 'false');
      tabs.appendChild(hwTabBtn);
    }

    const pane = document.createElement('div');
    pane.className = 'kg-hw-pane';
    pane.hidden = true;
    pane.innerHTML = `
      <div class="kg-lp-search"><input type="search" data-hw-search placeholder="Search homeworks by chapter, lecture, RACE, HCV, or note…" aria-label="Search homeworks" autocomplete="off"></div>
      <div class="kg-lp-chips" data-hw-schips role="group" aria-label="Subject"></div>
      <div class="kg-lp-tools" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        <button type="button" data-hw="add" style="border-color:rgba(243,195,122,.65);color:#f5d08a">+ Upload Homework PDFs</button>
      </div>
      <div data-hw-addwrap></div>
      <div data-hw-viewwrap></div>
      <ul role="list" data-hw-list></ul>`;
    tabs.after(pane);

    const st = {
      active: opt.tab === 'homeworks',
      subj: opt.subj || hwModalState.subj || '',
      q: hwModalState.q || '',
      adding: !!opt.addHomework,
      editId: '',
      viewId: '',
      viewFileIdx: 0
    };

    const searchInp = pane.querySelector('[data-hw-search]');
    const sChipBox = pane.querySelector('[data-hw-schips]');
    const addWrap = pane.querySelector('[data-hw-addwrap]');
    const viewWrap = pane.querySelector('[data-hw-viewwrap]');
    const listUl = pane.querySelector('[data-hw-list]');
    const viewer = makeViewerBox();
    searchInp.value = st.q;

    function updateHwTabLabel() {
      const cnt = ensureStore().length;
      hwTabBtn.textContent = `📌 Homeworks (${cnt})`;
      hwTabBtn.setAttribute('aria-selected', String(st.active));
    }

    function addFormHTML() {
      const defSubj = st.subj || 'Physics';
      return `<form class="kg-lp-add" data-hwf="add">
        <p class="kg-lp-addh">📌 Upload Homework PDFs / Photos</p>
        <p class="kl-small">Select one or many homework PDFs at once (e.g. extracted RACE / Sheet / HCV files). Subject, chapter, lecture #, and RACE badge are auto-detected from filenames. Stored locally in your browser &amp; Full Backup — never added to spaced repetition.</p>
        <div class="kg-lp-erow">
          <select name="subj" data-hw-fsubj aria-label="Subject">${SUBJS.map(s => `<option ${s === defSubj ? 'selected' : ''}>${s}</option>`).join('')}</select>
          <select name="ch" data-hw-fch aria-label="Chapter">${chapterSelectOptions(defSubj, '')}</select>
        </div>
        <div class="kg-lp-erow">
          <input name="lecNo" maxlength="20" placeholder="Lecture # (optional, e.g. L11)" style="flex:0 1 150px" aria-label="Lecture number">
          <input name="tag" maxlength="80" placeholder="Set / Tag (optional, e.g. RACE #16, HCV)" style="flex:1 1 180px" aria-label="Homework tag">
        </div>
        <input name="title" maxlength="120" placeholder="Title (leave blank to auto-name each PDF from its filename)" aria-label="Homework title">
        <input name="note" maxlength="600" placeholder="Optional note (e.g. Homework for Kinematics L10)" aria-label="Homework note">
        <label class="kl-small">Homework PDFs / photos (select multiple files at once) <input type="file" name="files" accept="application/pdf,.pdf,text/html,.html,.htm,image/*" multiple></label>
        <label class="kl-check kl-small"><input type="checkbox" name="splitEach" checked> Separate entry per PDF (recommended when uploading multiple homework files)</label>
        <div class="kg-lp-erow">
          <button type="submit" class="kg-lp-use">Upload Homeworks</button>
          <button type="button" data-hw="addclose">Cancel</button>
          <small data-hw-status role="status"></small>
        </div>
      </form>`;
    }

    async function renderOpenViewer() {
      if (!st.viewId) {
        viewer.revoke();
        viewWrap.innerHTML = '';
        return;
      }
      const hw = ensureStore().find(x => x && x.id === st.viewId);
      if (!hw) { st.viewId = ''; viewWrap.innerHTML = ''; return; }
      const fids = hw.files || [];
      viewWrap.innerHTML = `<div class="kg-hw-viewer">
        <div class="kg-hw-vbar" style="justify-content:space-between">
          <b>📌 ${esc(hw.title)}${hw.tag ? ' · ' + esc(hw.tag) : ''}</b>
          <button type="button" style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:3px 10px;cursor:pointer" data-hw="viewclose">Close PDF</button>
        </div>
        ${hw.note ? `<div class="kg-hw-note">${esc(hw.note)}</div>` : ''}
        <div class="kg-hw-vbar">
          ${fids.length > 1 ? `<select data-hw-vfile style="padding:4px 8px;border-radius:8px;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(239,230,211,.25)"></select>` : ''}
          <button type="button" style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:4px 10px;font:700 12px inherit;cursor:pointer" data-hw="attach" data-v="${esc(hw.id)}">📎 Attach PDF</button>
        </div>
        <div data-hw-vbody><p class="kl-small">Loading homework PDF…</p></div>
      </div>`;
      const vBody = viewWrap.querySelector('[data-hw-vbody]');
      if (!fids.length) {
        vBody.innerHTML = `<p class="kl-small">No PDF attached yet. Click <b>📎 Attach PDF</b> above to add one.</p>`;
        return;
      }
      const recs = await Promise.all(fids.map(async fid => ({ fid, rec: M.notesFile?.get ? await M.notesFile.get(fid) : null })));
      if (st.viewId !== hw.id) return;
      const sel = viewWrap.querySelector('[data-hw-vfile]');
      if (sel) {
        sel.innerHTML = recs.map((x, i) => `<option value="${i}" ${i === st.viewFileIdx ? 'selected' : ''}>${esc(x.rec?.name || 'File ' + (i + 1))}</option>`).join('');
        sel.addEventListener('change', () => {
          st.viewFileIdx = Number(sel.value) || 0;
          const hit = recs[st.viewFileIdx];
          viewer.renderRecord(vBody, hit && hit.rec, { title: hw.title, height: '50vh' });
        });
      }
      const idx = Math.max(0, Math.min(recs.length - 1, st.viewFileIdx));
      await viewer.renderRecord(vBody, recs[idx] && recs[idx].rec, { title: hw.title, height: '50vh' });
    }

    function paintHomeworks() {
      updateHwTabLabel();
      const all = ensureStore();
      const sCounts = {};
      for (const h of all) sCounts[h.subj] = (sCounts[h.subj] || 0) + 1;
      sChipBox.innerHTML = ['', ...SUBJS].map(s =>
        `<button type="button" data-hw="subj" data-v="${s}" aria-pressed="${st.subj === s}">${s || 'All'} <small>${s ? (sCounts[s] || 0) : all.length}</small></button>`
      ).join('');

      const subjPool = all.filter(h => !st.subj || h.subj === st.subj);
      const found = searchHomeworks(all, st.q, st.subj);
      if (st.active && headCount) {
        headCount.textContent = st.q ? `${found.length} of ${subjPool.length} match` : `${found.length} homework${found.length === 1 ? '' : 's'}`;
      }
      addWrap.innerHTML = st.adding ? addFormHTML() : '';

      let body = '', lastGroup = '';
      for (const h of found) {
        const gLabel = (st.subj ? '' : h.subj + ' · ') + (chTitle(h.ch) || 'General Homeworks');
        const gKey = norm(gLabel);
        if (!st.q && gKey !== lastGroup) {
          body += `<li class="kg-lp-h">${esc(gLabel)}</li>`;
          lastGroup = gKey;
        }
        const nFiles = (h.files || []).length;
        const isEdit = st.editId === h.id;
        const isView = st.viewId === h.id;
        const badge = h.lecNo || 'HW';
        body += `<li class="kg-lp-row${isEdit || isView ? ' open' : ''}" data-hw-id="${esc(h.id)}">
          <div class="kg-lp-main" data-hw="view" data-v="${esc(h.id)}" tabindex="0">
            <span class="kg-hw-badge">${esc(badge)}</span>
            <span class="kg-lp-t">
              <b>${esc(h.title)}</b>${h.tag ? `<span class="kg-hw-tag">${esc(h.tag)}</span>` : ''}
              <small>${esc(h.subj)}${h.ch ? ' · ' + esc(chTitle(h.ch)) : ''} · ${nFiles ? nFiles + ' file' + (nFiles === 1 ? '' : 's') : 'no PDF yet'}</small>
              ${h.note ? `<span class="kg-hw-note">${esc(h.note)}</span>` : ''}
            </span>
          </div>
          <span class="kg-lp-btns">
            <button type="button" class="kg-lp-use" data-hw="view" data-v="${esc(h.id)}">${isView ? 'Hide PDF' : 'Open PDF'}</button>
            <button type="button" data-hw="edit" data-v="${esc(h.id)}" aria-expanded="${isEdit}">Edit</button>
            <button type="button" data-hw="attach" data-v="${esc(h.id)}">📎 PDF</button>
          </span>
          ${isEdit ? `<form class="kg-lp-edit" data-hwf="edit" data-v="${esc(h.id)}">
            <div class="kg-lp-erow">
              <select name="subj" data-hw-esubj aria-label="Subject">${SUBJS.map(s => `<option ${s === h.subj ? 'selected' : ''}>${s}</option>`).join('')}</select>
              <select name="ch" data-hw-ech aria-label="Chapter">${chapterSelectOptions(h.subj, h.ch || '')}</select>
            </div>
            <div class="kg-lp-erow">
              <input name="lecNo" maxlength="20" value="${esc(h.lecNo || '')}" placeholder="Lecture # (e.g. L11)" style="flex:0 1 140px">
              <input name="tag" maxlength="80" value="${esc(h.tag || '')}" placeholder="Set / Tag (e.g. RACE #16)" style="flex:1 1 180px">
            </div>
            <label>Title <input name="title" required maxlength="120" value="${esc(h.title)}"></label>
            <label>Note <textarea name="note" rows="2" maxlength="600">${esc(h.note || '')}</textarea></label>
            <div class="kg-lp-erow">
              <button type="submit" class="kg-lp-use">Save</button>
              <button type="button" data-hw="ask" data-v="${esc(h.id)}">Ask Iroha</button>
              <button type="button" data-hw="del" data-v="${esc(h.id)}" style="color:#ff9a9a;border-color:rgba(255,154,154,.4)">Delete</button>
              <button type="button" data-hw="edit" data-v="${esc(h.id)}">Cancel</button>
            </div>
          </form>` : ''}
        </li>`;
      }
      if (!found.length) {
        body = `<li class="kg-lp-none"><p>${all.length
          ? `No homework matches "${esc(st.q)}"${st.subj ? ' in ' + esc(st.subj) : ''}.`
          : 'No homeworks uploaded yet. Upload your extracted RACE / Sheet / HCV homework PDFs specifically here.'}</p>
          <button type="button" data-hw="add">+ Upload Homework PDFs</button></li>`;
      }
      listUl.innerHTML = body;
    }

    function showHomeworksTab() {
      st.active = true;
      for (const el of [...box.children]) {
        if (el === head || el === tabs || el === pane) continue;
        el.hidden = true;
      }
      pane.hidden = false;
      for (const tb of tabs.querySelectorAll('[role="tab"]')) {
        tb.setAttribute('aria-selected', String(tb === hwTabBtn));
      }
      if (headTitle) headTitle.textContent = '📌 Homeworks';
      paintHomeworks();
      searchInp.focus();
    }

    function hideHomeworksTab() {
      if (!st.active) return;
      st.active = false;
      pane.hidden = true;
      hwTabBtn.setAttribute('aria-selected', 'false');
      viewer.revoke();
      if (!box.dataset.modEnhanced) {
        for (const el of [...box.children]) {
          if (el === head || el === tabs || el === pane) continue;
          el.hidden = false;
        }
        if (headTitle) headTitle.textContent = '📜 Lecture scroll';
      }
    }

    tabs.addEventListener('click', ev => {
      const hBtn = ev.target.closest('[data-hw-tab="homeworks"]');
      if (hBtn) {
        ev.stopPropagation();
        showHomeworksTab();
        return;
      }
      const otherBtn = ev.target.closest('[data-mod-tab]');
      if (otherBtn) {
        hideHomeworksTab();
      }
    }, true);

    searchInp.addEventListener('input', () => {
      st.q = hwModalState.q = searchInp.value.trim();
      paintHomeworks();
    });

    pane.addEventListener('change', ev => {
      const sel = ev.target;
      if (sel.matches('[data-hw-fsubj]')) {
        const chSel = sel.form && sel.form.querySelector('[data-hw-fch]');
        if (chSel) chSel.innerHTML = chapterSelectOptions(sel.value, '');
      } else if (sel.matches('[data-hw-esubj]')) {
        const chSel = sel.form && sel.form.querySelector('[data-hw-ech]');
        if (chSel) chSel.innerHTML = chapterSelectOptions(sel.value, '');
      }
    });

    function triggerAttach(hwId, statusEl) {
      const hw = ensureStore().find(x => x && x.id === hwId);
      if (!hw) return;
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'application/pdf,.pdf,text/html,.html,.htm,image/*';
      inp.multiple = true;
      inp.addEventListener('change', async () => {
        if (!inp.files || !inp.files.length) return;
        if (statusEl) statusEl.textContent = 'Saving PDF…';
        await saveFilesToHomework(hw, inp.files);
        hw.updatedAt = Date.now();
        M.save?.();
        paintHomeworks();
        if (st.viewId === hw.id) {
          st.viewFileIdx = Math.max(0, (hw.files || []).length - 1);
          renderOpenViewer();
        }
      });
      inp.click();
    }

    pane.addEventListener('click', async ev => {
      const b = ev.target.closest('[data-hw]');
      if (!b) return;
      ev.stopPropagation();
      const act = b.dataset.hw, id = b.dataset.v;
      if (act === 'subj') { st.subj = hwModalState.subj = id; paintHomeworks(); return; }
      if (act === 'add') { st.adding = true; paintHomeworks(); pane.querySelector('form[data-hwf="add"] input[type=file]')?.focus(); return; }
      if (act === 'addclose') { st.adding = false; paintHomeworks(); return; }
      if (act === 'edit') { st.editId = st.editId === id ? '' : id; paintHomeworks(); return; }
      if (act === 'view') {
        st.viewId = st.viewId === id ? '' : id;
        st.viewFileIdx = 0;
        paintHomeworks();
        await renderOpenViewer();
        return;
      }
      if (act === 'viewclose') { st.viewId = ''; paintHomeworks(); renderOpenViewer(); return; }
      if (act === 'attach') { triggerAttach(id, pane.querySelector('[data-hw-status]')); return; }
      if (act === 'ask') {
        const hw = ensureStore().find(x => x && x.id === id);
        if (!hw) return;
        const msg = `Help me with ${hw.subj} homework "${hw.title}"${hw.tag ? ' (' + hw.tag + ')' : ''}: `;
        box.remove();
        window.__irohaAsk?.(msg);
        return;
      }
      if (act === 'del') {
        const hw = ensureStore().find(x => x && x.id === id);
        if (!hw) return;
        if (typeof window.confirm === 'function' && !window.confirm(`Delete homework "${hw.title}" and its saved PDFs?`)) return;
        if (st.viewId === id) st.viewId = '';
        if (st.editId === id) st.editId = '';
        await deleteHomework(id);
        paintHomeworks();
        renderOpenViewer();
      }
    });

    pane.addEventListener('submit', async ev => {
      const f = ev.target;
      if (!f || !f.dataset || !f.dataset.hwf) return;
      ev.preventDefault();
      ev.stopPropagation();
      const sEl = f.querySelector('[data-hw-status]');
      if (f.dataset.hwf === 'add') {
        if (sEl) sEl.textContent = 'Saving…';
        const res = await addHomeworksFromForm({
          subj: f.subj.value,
          ch: f.ch.value,
          lecNo: f.lecNo.value,
          tag: f.tag.value,
          title: f.title.value,
          note: f.note.value,
          splitEach: !!(f.splitEach && f.splitEach.checked),
          keepSubj: false,
          files: f.files ? f.files.files : [],
          onStatus: t => { if (sEl) sEl.textContent = t; }
        });
        if (!res.created.length) {
          if (sEl) sEl.textContent = res.errors.join('; ') || 'Could not save.';
          return;
        }
        st.adding = false;
        st.q = hwModalState.q = '';
        searchInp.value = '';
        paintHomeworks();
        M.notify?.(`Uploaded ${res.created.length} homework${res.created.length === 1 ? '' : 's'}.`);
        return;
      }
      if (f.dataset.hwf === 'edit') {
        const hw = updateHomework(f.dataset.v, {
          subj: f.subj.value,
          ch: f.ch.value,
          lecNo: f.lecNo.value,
          tag: f.tag.value,
          title: f.title.value,
          note: f.note.value
        });
        st.editId = '';
        paintHomeworks();
        if (hw && st.viewId === hw.id) renderOpenViewer();
        if (hw) M.notify?.(`Updated "${hw.title}".`);
      }
    });

    updateHwTabLabel();
    if (st.active) showHomeworksTab();
    return box;
  }

  function wrapLecPicker() {
    if (typeof M.lecPicker !== 'function' || M.lecPicker.__hwScrollWrapped) return;
    const origLecPicker = M.lecPicker;
    const wrapped = function (opt = {}) {
      pendingModalOpts = opt || {};
      const box = origLecPicker.call(M, opt);
      try { enhanceLecPickerDialog(box, opt); } catch (e) { console.error('[homework-scroll:modal]', e); }
      return box;
    };
    wrapped.__hwScrollWrapped = true;
    M.lecPicker = wrapped;
  }

  // ---- 2) Enhance Active Session Notes Card (#hb-session-card .kg-ss-lec) with 3rd "📌 Homeworks" tab ----
  function enhanceSessionNotes(active) {
    if (typeof document === 'undefined') return;
    const host = document.getElementById('hb-session-card');
    if (!host) return;
    const lecBox = host.querySelector('.kg-ss-lec');
    if (!lecBox) return;
    if (lecBox.dataset.hwMounted) {
      lecBox.__hwSync?.();
      return;
    }
    lecBox.dataset.hwMounted = '1';
    injectStyles();

    const noteSection = lecBox.parentElement;
    const head = lecBox.querySelector('.kg-ss-head');
    const headTitle = head && head.querySelector('b');
    const headCount = head && head.querySelector('[data-focus-count]');

    let tabRow = lecBox.querySelector('.kg-ss-modtabs');
    if (!tabRow) {
      tabRow = document.createElement('div');
      tabRow.className = 'kg-ss-modtabs';
      tabRow.setAttribute('role', 'tablist');
      tabRow.innerHTML = `<button type="button" role="tab" data-ss-tab="lectures" aria-selected="true">📜 Lectures</button>`;
      if (head) head.after(tabRow); else lecBox.prepend(tabRow);
    }

    let hwTabBtn = tabRow.querySelector('[data-ss-hwtab="homeworks"]');
    if (!hwTabBtn) {
      hwTabBtn = document.createElement('button');
      hwTabBtn.type = 'button';
      hwTabBtn.setAttribute('role', 'tab');
      hwTabBtn.dataset.ssHwtab = 'homeworks';
      hwTabBtn.setAttribute('aria-selected', 'false');
      tabRow.appendChild(hwTabBtn);
    }

    const hwPane = document.createElement('div');
    hwPane.className = 'kg-ss-hwpane';
    hwPane.hidden = true;
    hwPane.innerHTML = `
      <form class="kg-ss-search" data-ss-hwsearch role="search"><input type="search" data-ss-hwfind placeholder="Search homeworks by chapter, lecture, or RACE…" aria-label="Search homeworks" autocomplete="off"></form>
      <div class="kg-ss-chips" data-ss-hwchips role="group" aria-label="Subject"></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 6px">
        <button type="button" style="border:1px dashed rgba(243,195,122,.55);background:none;color:#f5d08a;border-radius:8px;padding:4px 10px;font:700 12px inherit;cursor:pointer" data-ss-hwadd>+ Upload Homework PDFs</button>
      </div>
      <div data-ss-hwaddbox></div>
      <ul class="kg-ss-list" data-ss-hwlist role="list"></ul>`;
    lecBox.append(hwPane);

    const hwView = document.createElement('div');
    hwView.className = 'kg-ss-hwview';
    hwView.hidden = true;
    hwView.innerHTML = `
      <div class="kg-ss-modbar" data-ss-hwbar hidden></div>
      <label data-ss-hwfilewrap style="display:none">Homework PDF<select data-ss-hwfile style="width:100%;margin:6px 0"></select></label>
      <div data-ss-hwviewer aria-live="polite"></div>`;
    lecBox.after(hwView);

    const activeSubj = active && SUBJS.includes(active.subject) ? active.subject : '';
    const ss = { active: false, subj: activeSubj, q: '', pickId: '', adding: false, req: 0, records: [] };
    const hwFind = hwPane.querySelector('[data-ss-hwfind]');
    const hwChips = hwPane.querySelector('[data-ss-hwchips]');
    const hwAddBox = hwPane.querySelector('[data-ss-hwaddbox]');
    const hwList = hwPane.querySelector('[data-ss-hwlist]');
    const hwBar = hwView.querySelector('[data-ss-hwbar]');
    const hwFileWrap = hwView.querySelector('[data-ss-hwfilewrap]');
    const hwFileSel = hwView.querySelector('[data-ss-hwfile]');
    const hwViewerEl = hwView.querySelector('[data-ss-hwviewer]');
    const viewer = makeViewerBox();

    function updateTabLabel() {
      const cnt = ensureStore().length;
      hwTabBtn.textContent = `📌 Homeworks (${cnt})`;
      hwTabBtn.setAttribute('aria-selected', String(ss.active));
    }

    function paintList() {
      updateTabLabel();
      const all = ensureStore();
      if (!ss.pickId && all.length) {
        const pref = all.find(h => h.subj === activeSubj) || all[0];
        ss.pickId = pref ? pref.id : '';
      }
      const sCounts = {};
      for (const h of all) sCounts[h.subj] = (sCounts[h.subj] || 0) + 1;
      hwChips.innerHTML = ['', ...SUBJS].map(s =>
        `<button type="button" data-ss-hwsubj="${s}" aria-pressed="${ss.subj === s}">${s || 'All'} <small>${s ? (sCounts[s] || 0) : all.length}</small></button>`
      ).join('');
      const subjPool = all.filter(h => !ss.subj || h.subj === ss.subj);
      const found = searchHomeworks(all, ss.q, ss.subj);
      if (ss.active && headCount) {
        headCount.textContent = ss.q ? `${found.length} of ${subjPool.length} match` : `${found.length} homework${found.length === 1 ? '' : 's'}`;
      }
      hwList.innerHTML = found.length ? found.map(h => {
        const cur = h.id === ss.pickId, nf = (h.files || []).length;
        return `<li class="kg-ss-row${cur ? ' cur' : ''}">
          <button type="button" class="kg-ss-main" data-ss-hwpick="${esc(h.id)}" aria-pressed="${cur}">
            <span class="kg-ss-no" style="background:rgba(243,195,122,.18);color:#f5d08a">${esc(h.lecNo || 'HW')}</span>
            <span class="kg-ss-t">
              <b>${esc(h.title)}</b>
              <small>${esc(h.subj)}${h.ch ? ' · ' + esc(chTitle(h.ch)) : ''}${h.tag ? ' · ' + esc(h.tag) : ''} · ${nf ? nf + ' file' + (nf === 1 ? '' : 's') : 'no PDF'}</small>
            </span>
          </button>
          <span class="kg-ss-btns"><button type="button" class="kg-ss-use" data-ss-hwpick="${esc(h.id)}">${cur ? 'Open' : 'View'}</button></span>
        </li>`;
      }).join('') : `<li class="kg-ss-none">${all.length ? 'No homework matches your search.' : 'No homeworks uploaded yet. Tap "+ Upload Homework PDFs" above.'}</li>`;

      hwAddBox.innerHTML = ss.adding ? `<form class="kg-ss-hwupload" data-ss-hwaddform>
        <select name="subj" aria-label="Subject">${SUBJS.map(s => `<option ${s === (ss.subj || activeSubj || 'Physics') ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <input name="title" maxlength="120" placeholder="Title (leave blank to auto-name from PDFs)" aria-label="Homework title">
        <input type="file" name="files" accept="application/pdf,.pdf,text/html,.html,.htm,image/*" multiple aria-label="Homework PDF files">
        <label class="kl-small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" name="splitEach" checked> Separate entry per PDF</label>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <button type="submit" class="kg-ss-use" style="border-radius:999px;padding:4px 12px;font:700 12px inherit;cursor:pointer">Upload &amp; View</button>
          <button type="button" data-ss-hwaddclose style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:4px 10px;font:700 12px inherit;cursor:pointer">Cancel</button>
          <small data-ss-hwstatus role="status"></small>
        </div>
      </form>` : '';
    }

    async function loadSelectedHomework() {
      const token = ++ss.req;
      const hw = ensureStore().find(x => x && x.id === ss.pickId);
      if (!hw) {
        hwBar.hidden = true;
        hwFileWrap.style.display = 'none';
        hwViewerEl.innerHTML = '<p class="kl-small">Pick a homework above or upload PDFs to solve them right here while your timer runs.</p>';
        return;
      }
      hwBar.hidden = false;
      hwBar.innerHTML = `<div style="display:flex;gap:6px;justify-content:space-between;align-items:center;flex-wrap:wrap">
        <b style="font-size:13px">📌 ${esc(hw.title)}${hw.tag ? ' · ' + esc(hw.tag) : ''}</b>
        <button type="button" data-ss-hwattach="${esc(hw.id)}" style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:3px 9px;font:700 11.5px inherit;cursor:pointer">📎 Attach PDF</button>
      </div>`;
      const fids = hw.files || [];
      if (!fids.length) {
        hwFileWrap.style.display = 'none';
        hwViewerEl.innerHTML = '<p class="kl-small">No PDF attached yet. Click <b>📎 Attach PDF</b> above.</p>';
        return;
      }
      hwViewerEl.innerHTML = '<p class="kl-small">Loading homework PDF…</p>';
      const recs = await Promise.all(fids.map(async fid => ({ fid, rec: M.notesFile?.get ? await M.notesFile.get(fid) : null })));
      if (token !== ss.req) return;
      ss.records = recs;
      hwFileWrap.style.display = recs.length > 1 ? 'block' : 'none';
      hwFileSel.innerHTML = recs.map((x, i) => `<option value="${i}">${esc(x.rec?.name || 'File ' + (i + 1))}</option>`).join('');
      await viewer.renderRecord(hwViewerEl, recs[0] && recs[0].rec, { title: hw.title, height: '65vh' });
    }

    function showSessionHwTab() {
      ss.active = true;
      const lecSearch = lecBox.querySelector('[data-focus-search]');
      const lecChips = lecBox.querySelector('.kg-ss-chips');
      const lecList = lecBox.querySelector('[data-focus-list]');
      const modPane = lecBox.querySelector('.kg-ss-modpane');
      const modView = noteSection && noteSection.querySelector('.kg-ss-modview');
      const lecUploadDiv = noteSection && noteSection.firstElementChild && noteSection.firstElementChild.querySelector('[data-new-upload]') ? noteSection.firstElementChild : null;
      const lecFileLabel = noteSection && noteSection.querySelector('[data-focus-file]')?.closest('label');
      const lecView = noteSection && noteSection.querySelector('[data-focus-view]');
      if (headTitle) headTitle.textContent = '📌 Homeworks';
      if (lecSearch) lecSearch.hidden = true;
      if (lecChips) lecChips.hidden = true;
      if (lecList) lecList.hidden = true;
      if (lecUploadDiv) lecUploadDiv.hidden = true;
      if (lecFileLabel) lecFileLabel.hidden = true;
      if (lecView) lecView.hidden = true;
      if (modPane) modPane.hidden = true;
      if (modView) modView.hidden = true;
      hwPane.hidden = false;
      hwView.hidden = false;
      for (const tb of tabRow.querySelectorAll('[role="tab"]')) {
        tb.setAttribute('aria-selected', String(tb === hwTabBtn));
      }
      paintList();
      if (!hwViewerEl.querySelector('.kg-pdfview') || !ss.records.length) loadSelectedHomework();
    }

    function hideSessionHwTab() {
      if (!ss.active) return;
      ss.active = false;
      hwPane.hidden = true;
      hwView.hidden = true;
      hwTabBtn.setAttribute('aria-selected', 'false');
    }

    tabRow.addEventListener('click', ev => {
      if (ev.target.closest('[data-ss-hwtab="homeworks"]')) {
        ev.stopPropagation();
        showSessionHwTab();
        return;
      }
      if (ev.target.closest('[data-ss-tab]')) {
        hideSessionHwTab();
      }
    }, true);

    hwPane.querySelector('[data-ss-hwsearch]').addEventListener('submit', ev => ev.preventDefault());
    hwFind.addEventListener('input', () => { ss.q = hwFind.value.trim(); paintList(); });
    hwChips.addEventListener('click', ev => {
      const b = ev.target.closest('[data-ss-hwsubj]');
      if (!b) return;
      ss.subj = b.dataset.ssHwsubj;
      paintList();
    });
    hwPane.addEventListener('click', ev => {
      if (ev.target.closest('[data-ss-hwadd]')) { ss.adding = !ss.adding; paintList(); return; }
      if (ev.target.closest('[data-ss-hwaddclose]')) { ss.adding = false; paintList(); return; }
      const pick = ev.target.closest('[data-ss-hwpick]');
      if (pick) {
        ss.pickId = pick.dataset.ssHwpick;
        paintList();
        loadSelectedHomework();
      }
    });
    hwPane.addEventListener('submit', async ev => {
      const f = ev.target;
      if (!f || !f.matches('[data-ss-hwaddform]')) return;
      ev.preventDefault();
      const sEl = f.querySelector('[data-ss-hwstatus]');
      const res = await addHomeworksFromForm({
        subj: f.subj.value,
        title: f.title.value,
        splitEach: !!(f.splitEach && f.splitEach.checked),
        keepSubj: false,
        files: f.files ? f.files.files : [],
        onStatus: t => { if (sEl) sEl.textContent = t; }
      });
      if (!res.created.length) {
        if (sEl) sEl.textContent = res.errors.join('; ') || 'Choose a PDF first.';
        return;
      }
      ss.adding = false;
      ss.pickId = res.created[0].id;
      paintList();
      await loadSelectedHomework();
    });
    hwFileSel.addEventListener('change', () => {
      const idx = Number(hwFileSel.value) || 0;
      const hw = ensureStore().find(x => x && x.id === ss.pickId);
      const hit = ss.records[idx];
      viewer.renderRecord(hwViewerEl, hit && hit.rec, { title: hw ? hw.title : 'Homework PDF', height: '65vh' });
    });
    hwView.addEventListener('click', ev => {
      const att = ev.target.closest('[data-ss-hwattach]');
      if (!att) return;
      const hw = ensureStore().find(x => x && x.id === att.dataset.ssHwattach);
      if (!hw) return;
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'application/pdf,.pdf,text/html,.html,.htm,image/*';
      inp.multiple = true;
      inp.addEventListener('change', async () => {
        if (!inp.files || !inp.files.length) return;
        await saveFilesToHomework(hw, inp.files);
        hw.updatedAt = Date.now();
        M.save?.();
        paintList();
        await loadSelectedHomework();
      });
      inp.click();
    });

    lecBox.__hwSync = () => {
      updateTabLabel();
      if (ss.active) paintList();
    };
    updateTabLabel();
  }

  function wrapSessionNotes() {
    if (typeof window.__kgMountSessionNotes !== 'function' || window.__kgMountSessionNotes.__hwWrapped) return;
    const origMount = window.__kgMountSessionNotes;
    const wrappedMount = function (active, keepScroll, keepListY) {
      const res = origMount.call(this, active, keepScroll, keepListY);
      try { if (active) enhanceSessionNotes(active); } catch (e) { console.error('[homework-scroll:session]', e); }
      return res;
    };
    wrappedMount.__hwWrapped = true;
    window.__kgMountSessionNotes = wrappedMount;
  }

  // ---- 3) Quick-open button in Study > Notes & Study > Saved notes ----
  M.ACTIONS = M.ACTIONS || {};
  M.ACTIONS.kghwscroll = () => M.lecPicker?.({ tab: 'homeworks' });

  function addQuickBtn(html) {
    const cnt = ensureStore().length;
    const btn = `<button type="button" data-a="kghwscroll">📌 Homeworks${cnt ? ' (' + cnt + ')' : ''}</button>`;
    if (!html || html.includes('data-a="kghwscroll"')) return html;
    if (html.includes('data-a="kgmodscroll"')) {
      return html.replace(/(<button[^>]*data-a="kgmodscroll"[^>]*>[\s\S]*?<\/button>)/, '$1' + btn);
    }
    return html.replace(/(<button[^>]*data-a="kglecscroll"[^>]*>[\s\S]*?<\/button>)/, '$1' + btn);
  }
  if (M.PANELS && typeof M.PANELS.notes === 'function' && !M.PANELS.notes.__hwBtn) {
    const orig = M.PANELS.notes;
    M.PANELS.notes = () => addQuickBtn(orig());
    M.PANELS.notes.__hwBtn = true;
  }
  if (M.PANELS && typeof M.PANELS.savednotes === 'function' && !M.PANELS.savednotes.__hwBtn) {
    const orig = M.PANELS.savednotes;
    M.PANELS.savednotes = () => addQuickBtn(orig());
    M.PANELS.savednotes.__hwBtn = true;
  }

  // ---- 4) Boot & DOM observer so load order vs module-scroll.js never breaks the 3rd tab ----
  wrapLecPicker();
  wrapSessionNotes();

  if (typeof document !== 'undefined' && typeof MutationObserver === 'function') {
    const watchDom = () => {
      if (!document.body) return;
      const obs = new MutationObserver(() => {
        wrapLecPicker();
        wrapSessionNotes();
        const lp = document.getElementById('kg-lecpick');
        if (lp && !lp.dataset.hwEnhanced) {
          enhanceLecPickerDialog(lp, pendingModalOpts || {});
        }
        const host = document.getElementById('hb-session-card');
        if (host && host.querySelector('.kg-ss-lec') && !host.querySelector('.kg-ss-lec').dataset.hwMounted) {
          enhanceSessionNotes(null);
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchDom);
    else watchDom();
  }

  window.KgHomeworkScroll = {
    SUBJS,
    ensureStore,
    guessHomeworkMeta,
    searchHomeworks,
    addHomeworksFromForm,
    updateHomework,
    deleteHomework,
    open: (opts = {}) => M.lecPicker?.(Object.assign({ tab: 'homeworks' }, opts))
  };
})();
