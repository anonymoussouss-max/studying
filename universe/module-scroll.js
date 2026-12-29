// Modules & Races Section in Lecture Scroll + Auto-Fetch Module HW from Lecture PDFs (24 Dec 2026):
// 1) Adds a dedicated "Modules & Races" tab inside BOTH:
//    - The Lecture Scroll dialog (M.lecPicker -> #kg-lecpick), and
//    - The Active Session Notes card (window.__kgMountSessionNotes -> #hb-session-card .kg-ss-lec),
//    plus quick-open buttons on Study > Notes and Study > Saved notes.
// 2) Keeps modules/races/sheets in M.L.modules (separate from L.lectures) so they NEVER enter
//    spaced repetition, never spawn lecture skills, and never pollute covered chapters.
//    Attachments reuse M.saveNotesFiles & M.notesFile (IndexedDB), so Full Backup/Restore covers them.
// 3) Auto-indexes uploaded Module/Race/Sheet PDFs by section (Race #1, O-1, O-2, S-1, S-2, JM, JA,
//    Do Yourself, Prarambh, Prabal, Parikshit, Answer Key) & question page numbers via pdf.js.
// 4) "Fetch HW from Lecture PDF": reads the last pages of a lecture PDF (via pdf.js text + Iroha
//    vision fallback for handwritten slides), extracts the teacher's module/race homework, matches
//    each item to your uploaded Module/Race PDF exact pages (with repo JSON bank fallback), and
//    gives you an interactive HW checklist + one-click PDF page jumps + Answer Key button.
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.MoonLab) return;
  if (window.KgModuleScroll) return;

  const M = window.MoonLab;
  const SUBJS = ['Maths', 'Physics', 'Chemistry'];
  const KINDS = ['Module', 'Race', 'Sheet', 'DPP', 'PYQ', 'Other'];
  const KIND_BADGE = { Module: 'MOD', Race: 'RACE', Sheet: 'SHT', DPP: 'DPP', PYQ: 'PYQ', Other: 'DOC' };
  const SUBJ_KEY = { Maths: 'maths', Physics: 'physics', Chemistry: 'chem' };

  const L = () => M.L || {};
  const esc = s => (typeof M.esc === 'function'
    ? M.esc(s)
    : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const today = () => (typeof M.today === 'function' ? M.today() : new Date().toISOString().slice(0, 10));
  const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const uid = p => (p || 'mod') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function ensureStore() {
    const lab = L();
    if (!Array.isArray(lab.modules)) lab.modules = [];
    return lab.modules;
  }

  function ensureHwStore() {
    const lab = L();
    if (!Array.isArray(lab.moduleHw)) lab.moduleHw = [];
    return lab.moduleHw;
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
      .replace(/\.(pdf|html?|png|jpe?g|webp|gif)$/i, '')
      .replace(/[_\-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120);
  }

  function guessMeta(filename, fallbackSubj, fallbackKind) {
    const raw = String(filename || '');
    const low = norm(raw);
    let kind = fallbackKind || 'Module';
    if (/\brace\b|\braces\b/.test(low)) kind = 'Race';
    else if (/\bdpp\b/.test(low)) kind = 'DPP';
    else if (/\bpyq\b|\barchive\b|\bjee\s*(main|adv)/.test(low)) kind = 'PYQ';
    else if (/\bsheet\b|\bassignment\b|\bqb\b|\bquestion\s*bank\b|\bexercise\b/.test(low)) kind = 'Sheet';
    else if (/\bmodule\b|\bmod\b/.test(low)) kind = 'Module';

    let subj = SUBJS.includes(fallbackSubj) ? fallbackSubj : 'Maths';
    if (/\b(phys|physics|kinematics|electrostat|magnet|optics|gravitation|thermodynamics|rotational|mechanics|shm|waves|capacitor|current\s+electricity|modern\s+physics|nuclear)\b/.test(low)) {
      subj = 'Physics';
    } else if (/\b(chem|chemistry|organic|inorganic|physical\s+chem|mole\s+concept|atomic\s+structure|bonding|equilibrium|electrochem|kinetics|goc|ioc|pc|oc|alkane|alkene|alcohol|aldehyde|amine|coordination|metallurgy)\b/.test(low)) {
      subj = 'Chemistry';
    } else if (/\b(math|maths|mathematics|quadratic|logarithm|calculus|matrix|matrices|determinant|parabola|ellipse|hyperbola|binomial|permutation|probability|trigonometr|vector|3d\s+geo|integration|differentiation|conic|basic\s+math|sets)\b/.test(low)) {
      subj = 'Maths';
    }

    let ch = '';
    for (const [id, name] of chListFor(subj)) {
      const nn = norm(name);
      if (nn.length >= 4 && (low.includes(nn) || (nn.split(' ').length >= 2 && nn.split(' ').every(w => w.length <= 2 || low.includes(w))))) {
        ch = id;
        break;
      }
    }
    if (!ch && /\bsets\b/.test(low) && subj === 'Maths') ch = 'm-sets-relations-functions';
    if (!ch && /\b(basic\s+maths?|logarithm|modulus|fom)\b/.test(low) && subj === 'Maths') ch = 'm-basic-mathematics';
    return { title: cleanFilename(raw) || 'Untitled Module', subj, kind, ch };
  }

  // ---- Pure Homework Parser & Module Page Indexer ----
  function normalizeSection(rawSec) {
    const s = String(rawSec || '').trim();
    const low = s.toLowerCase().replace(/\s+/g, ' ');
    let m;
    if ((m = /^race\s*#?\s*-?\s*0*(\d{1,2})\b/i.exec(low))) return { key: 'race-' + Number(m[1]), label: 'Race ' + Number(m[1]), source: 'Race', exHint: 'RACE' };
    if (/^races?$/i.test(low)) return { key: 'race', label: 'Race', source: 'Race', exHint: 'RACE' };
    if ((m = /^dpp\s*#?\s*-?\s*0*(\d{1,2})\b/i.exec(low))) return { key: 'dpp-' + Number(m[1]), label: 'DPP ' + Number(m[1]), source: 'DPP', exHint: '' };
    if (/^dpp$/i.test(low)) return { key: 'dpp', label: 'DPP', source: 'DPP', exHint: '' };
    if (/o\s*[-–—]?\s*(1|i)\b/i.test(low) && !/o\s*[-–—]?\s*(2|ii)\b/i.test(low)) return { key: 'o-1', label: 'O-1', source: 'Module', exHint: 'O-1' };
    if (/o\s*[-–—]?\s*(2|ii)\b/i.test(low)) return { key: 'o-2', label: 'O-2', source: 'Module', exHint: 'O-2' };
    if (/s\s*[-–—]?\s*(1|i)\b/i.test(low) && !/s\s*[-–—]?\s*(2|ii)\b/i.test(low)) return { key: 's-1', label: 'S-1', source: 'Module', exHint: 'S-1' };
    if (/s\s*[-–—]?\s*(2|ii)\b/i.test(low)) return { key: 's-2', label: 'S-2', source: 'Module', exHint: 'S-2' };
    if (/^(?:do\s+yourself|dy)\b/i.test(low)) return { key: 'dy', label: 'Do Yourself', source: 'Module', exHint: 'DY' };
    if (/^(?:jm|jee\s*main)\b/i.test(low)) return { key: 'jm', label: 'JEE Main', source: 'PYQ', exHint: 'JM' };
    if (/^(?:ja|jee\s*adv)/i.test(low)) return { key: 'ja', label: 'JEE Adv', source: 'PYQ', exHint: 'JA' };
    if (/^prarambh$/i.test(low)) return { key: 'prarambh', label: 'Prarambh', source: 'Module', exHint: 'O-1' };
    if (/^prabal$/i.test(low)) return { key: 'prabal', label: 'Prabal', source: 'Module', exHint: 'JM' };
    if (/^parikshit$/i.test(low)) return { key: 'parikshit', label: 'Parikshit', source: 'Module', exHint: 'O-2' };
    if (/^challenger$/i.test(low)) return { key: 'challenger', label: 'Challenger', source: 'Module', exHint: 'JA' };
    if ((m = /^(?:ex(?:ercise)?\.?\s*[-–—]?\s*)(1|2|3|4|i{1,3})\b/i.exec(low))) {
      const rom = { i: 1, ii: 2, iii: 3 };
      const num = rom[m[1]] || Number(m[1]);
      return { key: 'ex-' + num, label: 'Ex-' + num, source: 'Module', exHint: num === 1 ? 'O-1' : 'O-2' };
    }
    if (/^sheet$/i.test(low)) return { key: 'sheet', label: 'Sheet', source: 'Sheet', exHint: 'RACE' };
    if (/^module$/i.test(low)) return { key: 'module', label: 'Module', source: 'Module', exHint: '' };
    return { key: norm(s).replace(/\s+/g, '-') || 'hw', label: s || 'Module', source: 'Module', exHint: '' };
  }

  function expandQList(str) {
    const out = new Set();
    const s = String(str || '');
    const rangeRx = /(?:Q\.?\s*)?(\d{1,3})\s*(?:to|[-–—])\s*(?:Q\.?\s*)?(\d{1,3})/gi;
    let m;
    while ((m = rangeRx.exec(s)) !== null) {
      const a = Number(m[1]), b = Number(m[2]);
      if (a >= 1 && b >= a && b <= 300 && (b - a) <= 150) {
        for (let k = a; k <= b; k++) out.add(k);
      }
    }
    const rem = s.replace(rangeRx, ' ');
    const singleRx = /(?:Q\.?\s*)?(\d{1,3})\b/gi;
    while ((m = singleRx.exec(rem)) !== null) {
      const v = Number(m[1]);
      if (v >= 1 && v <= 300) out.add(v);
    }
    return [...out].sort((a, b) => a - b);
  }

  function formatQList(qs, complete) {
    if (complete) return 'Complete';
    const arr = (qs || []).map(Number).filter(n => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
    if (!arr.length) return '';
    const runs = [];
    let a = arr[0], b = arr[0];
    for (let i = 1; i < arr.length; i++) {
      if (arr[i] === b + 1) b = arr[i];
      else { runs.push(a === b ? 'Q' + a : (b === a + 1 ? 'Q' + a + ', Q' + b : 'Q' + a + '–Q' + b)); a = b = arr[i]; }
    }
    runs.push(a === b ? 'Q' + a : (b === a + 1 ? 'Q' + a + ', Q' + b : 'Q' + a + '–Q' + b));
    return runs.join(', ');
  }

  const HW_SEC_RX = /\b(race\s*#?\s*-?\s*0*\d{1,2}|races?|dpp\s*#?\s*-?\s*0*\d{1,2}|dpp|(?:ex(?:ercise)?\.?\s*[-–—]?\s*)?o\s*[-–—]?\s*(?:1|2|i{1,2})\b|(?:ex(?:ercise)?\.?\s*[-–—]?\s*)?s\s*[-–—]?\s*(?:1|2|i{1,2})\b|(?:ex(?:ercise)?\.?\s*[-–—]?\s*)(?:1|2|3|4|i{1,3})\b|do\s+yourself|dy|prarambh|prabal|parikshit|challenger|jee\s*(?:main|adv(?:anced)?)|jm|ja|sheet|module)\b/gi;

  function parseHomeworkText(text, meta = {}) {
    const raw = String(text || '').replace(/\r\n/g, '\n');
    const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);
    const items = [];
    const seen = new Set();
    let curSubj = meta.subj || '';
    let curCh = meta.ch || '';

    for (const line of lines) {
      if (!curSubj || !curCh) {
        const g = guessMeta(line, curSubj || meta.subj || 'Maths', 'Module');
        if (!curCh && g.ch) { curCh = g.ch; if (!curSubj) curSubj = g.subj; }
      }
      const multiRace = /^\s*races?\s*#?\s*((?:0*\d{1,2}\s*(?:,|&|and|to|[-–—])\s*)+0*\d{1,2})\s*$/i.exec(line);
      if (multiRace && !/q\s*\d/i.test(line)) {
        const nums = expandQList(multiRace[1]).filter(n => n <= 60);
        for (const n of nums) {
          const key = 'race-' + n + '|complete';
          if (seen.has(key)) continue;
          seen.add(key);
          items.push({
            id: uid('hwi'),
            source: 'Race',
            section: 'Race ' + n,
            sectionKey: 'race-' + n,
            exHint: 'RACE',
            qs: [],
            complete: true,
            raw: 'Race ' + n + ': Complete',
            subj: curSubj || meta.subj || '',
            ch: curCh || meta.ch || '',
            done: false
          });
        }
        continue;
      }

      HW_SEC_RX.lastIndex = 0;
      const matches = [];
      let m;
      while ((m = HW_SEC_RX.exec(line)) !== null) {
        matches.push({ text: m[1], start: m.index, end: m.index + m[0].length });
      }
      if (!matches.length) continue;

      for (let i = 0; i < matches.length; i++) {
        const cur = matches[i];
        const nextStart = i + 1 < matches.length ? matches[i + 1].start : line.length;
        const tail = line.slice(cur.end, nextStart).replace(/^[\s:;,\-–—()]+|[\s:;,\-–—()]+$/g, '');
        const sec = normalizeSection(cur.text);

        if ((sec.key === 'module' || sec.key === 'sheet' || sec.key === 'race' || sec.key === 'dpp') && !tail) continue;
        if (sec.key === 'module' && !/\d|complete|all|full/i.test(tail)) continue;

        const complete = /\b(complete|all|full)\b/i.test(tail) || (/^race-\d+$/.test(sec.key) && !tail);
        const qs = complete ? [] : expandQList(tail);
        if (!complete && !qs.length) continue;

        const sig = sec.key + '|' + (complete ? 'complete' : qs.join(','));
        if (seen.has(sig)) continue;
        seen.add(sig);

        items.push({
          id: uid('hwi'),
          source: sec.source,
          section: sec.label,
          sectionKey: sec.key,
          exHint: sec.exHint,
          qs,
          complete,
          raw: `${sec.label}: ${formatQList(qs, complete)}`,
          subj: curSubj || meta.subj || '',
          ch: curCh || meta.ch || '',
          done: false
        });
      }
    }
    return items;
  }

  function detectSectionHeadingOnPage(pageText) {
    const lines = String(pageText || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0, 28);
    const hits = [];
    for (const line of lines) {
      if (line.length > 90) continue;
      if (/\b(answer\s*key|answers?\b|hints?\s*(?:&|and)\s*solutions?)\b/i.test(line)) {
        hits.push({ key: 'answer-key', label: 'Answer Key', isAnswerKey: true });
        continue;
      }
      const m = /\b(race\s*#?\s*-?\s*0*\d{1,2}|dpp\s*#?\s*-?\s*0*\d{1,2}|exercise\s*[\(\[]?\s*o\s*[-–—]?\s*(?:1|2|i{1,2})\s*[\)\]]?|exercise\s*[\(\[]?\s*s\s*[-–—]?\s*(?:1|2|i{1,2})\s*[\)\]]?|exercise\s*[-–—]?\s*(?:1|2|3|4|i{1,3})\b|do\s+yourself|prarambh|prabal|parikshit|challenger|jee\s*main|jee\s*adv(?:anced)?)\b/i.exec(line);
      if (m) {
        const s = normalizeSection(m[1]);
        hits.push({ key: s.key, label: s.label, isAnswerKey: false });
      }
    }
    return hits;
  }

  function indexModulePages(pageTexts) {
    const pages = Array.isArray(pageTexts) ? pageTexts : [];
    const sections = {};
    let curKey = 'main';
    let curLabel = 'Main';
    let answerKeyPage = 0;

    for (let i = 0; i < pages.length; i++) {
      const pNo = i + 1;
      const txt = String(pages[i] || '');
      const headings = detectSectionHeadingOnPage(txt);

      for (const h of headings) {
        if (h.isAnswerKey) {
          if (!answerKeyPage) answerKeyPage = pNo;
          curKey = 'answer-key';
          curLabel = 'Answer Key';
        } else {
          curKey = h.key;
          curLabel = h.label;
        }
        if (!sections[curKey]) sections[curKey] = { label: curLabel, start: pNo, end: pNo, qs: {} };
        sections[curKey].end = pNo;
      }

      if (!sections[curKey]) sections[curKey] = { label: curLabel, start: pNo, end: pNo, qs: {} };
      sections[curKey].end = pNo;

      if (curKey !== 'answer-key') {
        const secObj = sections[curKey];
        const qRx = /(?:^|\n)\s*(?:Q\.?\s*(\d{1,3})(?=\s|\)|\.(?!\d))|\((\d{1,3})(?:\)|\.(?!\d)|\s+[-–—])|(\d{1,3})\.(?=\s+[A-Za-z(|√]))/g;
        let qm;
        while ((qm = qRx.exec(txt)) !== null) {
          const qn = Number(qm[1] || qm[2] || qm[3]);
          if (qn >= 1 && qn <= 250 && secObj.qs[qn] == null) {
            secObj.qs[qn] = pNo;
          }
        }
      }
    }

    return { v: 1, pages: pages.length, answerKeyPage, sections };
  }

  function matchHomeworkToModules(hwItems, modules, hint = {}) {
    const mods = (modules || []).filter(Boolean);
    return (hwItems || []).map(item => {
      const wantSubj = item.subj || hint.subj || '';
      const wantCh = item.ch || hint.ch || '';
      const wantChWords = norm(chTitle(wantCh) || hint.chapterText || '').split(' ').filter(w => w.length > 2);

      let best = null, bestScore = -1;
      for (const m of mods) {
        let score = 0;
        if (wantSubj && m.subj === wantSubj) score += 10;
        else if (wantSubj && m.subj && m.subj !== wantSubj) score -= 8;

        if (wantCh && m.ch === wantCh) score += 18;
        else if (wantChWords.length) {
          const hay = norm(m.title + ' ' + chTitle(m.ch));
          const hits = wantChWords.filter(w => hay.includes(w)).length;
          score += hits * 6;
        }

        if ((m.kind || 'Module').toLowerCase() === String(item.source || '').toLowerCase()) score += 8;
        else if (item.source === 'Race' && /race/i.test(m.title || '')) score += 7;
        else if (item.source === 'Module' && (m.kind === 'Module' || m.kind === 'Sheet')) score += 4;

        const secs = (m.index && m.index.sections) || {};
        if (secs[item.sectionKey]) score += 25;
        else if (item.sectionKey.startsWith('race-') && Object.keys(secs).some(k => k.startsWith('race'))) score += 12;

        if ((m.files || []).length) score += 3;

        if (score > bestScore && score >= 12) {
          bestScore = score;
          best = m;
        }
      }

      let pages = [];
      let answerKeyPage = 0;
      if (best && best.index) {
        answerKeyPage = best.index.answerKeyPage || 0;
        const secs = best.index.sections || {};
        const sec = secs[item.sectionKey] || secs.main || null;
        if (sec) {
          if (!item.complete && Array.isArray(item.qs) && item.qs.length) {
            const pSet = new Set();
            for (const qn of item.qs) {
              if (sec.qs && sec.qs[qn]) pSet.add(Number(sec.qs[qn]));
            }
            pages = [...pSet].sort((a, b) => a - b);
          }
          if (!pages.length && sec.start) pages = [Number(sec.start)];
        }
      }
      if (best && !pages.length) pages = [1];

      return Object.assign({}, item, {
        modId: best ? best.id : '',
        modTitle: best ? best.title : '',
        pages,
        answerKeyPage
      });
    });
  }

  async function fallbackBankQuestions(item, limit = 10) {
    if (!item || !item.subj || typeof M.loadBank !== 'function') return [];
    const bank = await M.loadBank(item.subj).catch(() => []);
    if (!Array.isArray(bank) || !bank.length) return [];
    const ch = item.ch || '';
    const ex = String(item.exHint || '').toUpperCase();
    let pool = bank.filter(q => q && q.t && (!ch || q.ch === ch));
    if (ex) {
      const exact = pool.filter(q => String(q.ex || '').toUpperCase() === ex);
      if (exact.length) pool = exact;
    }
    return pool.slice(0, limit);
  }

  // ---- On-demand pdf.js loader (reuses window.pdfjsLib if already loaded by index.html) ----
  let pdfLibPromise = null;
  async function loadPdfJs() {
    if (window.pdfjsLib && typeof window.pdfjsLib.getDocument === 'function') return window.pdfjsLib;
    if (pdfLibPromise) return pdfLibPromise;
    pdfLibPromise = new Promise((ok, no) => {
      if (typeof document === 'undefined') return no(new Error('No DOM'));
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      s.onload = () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          ok(window.pdfjsLib);
        } else no(new Error('pdfjsLib did not initialize'));
      };
      s.onerror = () => no(new Error('Could not load pdf.js (offline?)'));
      document.head.appendChild(s);
    }).catch(err => { pdfLibPromise = null; throw err; });
    return pdfLibPromise;
  }

  async function extractPdfPageTexts(blob, pageNums) {
    const lib = await loadPdfJs();
    const doc = await lib.getDocument({ data: await blob.arrayBuffer() }).promise;
    const total = doc.numPages;
    const want = Array.isArray(pageNums) && pageNums.length
      ? pageNums.filter(n => n >= 1 && n <= total)
      : Array.from({ length: total }, (_, i) => i + 1);
    const out = [];
    for (const n of want) {
      try {
        const page = await doc.getPage(n);
        const tc = await page.getTextContent();
        let lastY = null, str = '';
        for (const it of (tc.items || [])) {
          const y = it.transform ? Math.round(it.transform[5]) : null;
          if (lastY != null && y != null && Math.abs(y - lastY) > 4) str += '\n';
          else if (str && !str.endsWith('\n') && !str.endsWith(' ')) str += ' ';
          str += it.str || '';
          lastY = y;
        }
        out.push({ page: n, text: str });
        page.cleanup?.();
      } catch (e) {
        out.push({ page: n, text: '' });
      }
    }
    return { total, pages: out, doc };
  }

  async function renderPageToJpeg(doc, pageNo) {
    const page = await doc.getPage(pageNo);
    const vp0 = page.getViewport({ scale: 1 });
    const sc = Math.min(1.8, 1100 / Math.max(vp0.width, 1));
    const vp = page.getViewport({ scale: sc });
    const c = document.createElement('canvas');
    c.width = Math.round(vp.width);
    c.height = Math.round(vp.height);
    await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    const data = c.toDataURL('image/jpeg', 0.78).split(',')[1];
    c.width = c.height = 0;
    page.cleanup?.();
    return { media_type: 'image/jpeg', data };
  }

  async function indexModulePdf(mod, onStatus) {
    if (!mod || !Array.isArray(mod.files) || !mod.files.length) return null;
    if (!M.notesFile || typeof M.notesFile.get !== 'function') return null;
    try {
      const rec = await M.notesFile.get(mod.files[0]);
      if (!rec || rec.kind !== 'pdf' || !(rec.blob instanceof Blob)) return null;
      onStatus?.('Indexing pages & exercises…');
      const res = await extractPdfPageTexts(rec.blob);
      const idx = indexModulePages(res.pages.map(p => p.text));
      mod.index = idx;
      mod.updatedAt = Date.now();
      M.save?.();
      const secCnt = Object.keys(idx.sections || {}).filter(k => k !== 'main').length;
      onStatus?.(`Indexed ${idx.pages} pages (${secCnt} sections${idx.answerKeyPage ? ', Key p.' + idx.answerKeyPage : ''})`);
      return idx;
    } catch (e) {
      onStatus?.('Saved (auto-index skipped offline)');
      return null;
    }
  }

  async function extractHomeworkFromBlob(blob, meta = {}, onStatus) {
    onStatus?.('Scanning last pages of lecture PDF for Homework…');
    const lib = await loadPdfJs();
    const doc = await lib.getDocument({ data: await blob.arrayBuffer() }).promise;
    const total = doc.numPages;
    const startP = Math.max(1, total - 17);
    const tailNums = [];
    for (let p = total; p >= startP; p--) tailNums.push(p);
    const extraNums = [];
    if (total > 25) {
      for (let p = Math.max(1, Math.floor(total * 0.45)); p < startP; p++) extraNums.push(p);
    }
    const checkPages = tailNums.concat(extraNums.reverse());
    const hwCueRx = /\b(home\s*work|homework|h\.?\s*w\.?|module\s*hw|home\s*assignment|race\s*#?\s*\d|prarambh|prabal|parikshit|exercise\s*o-?[12i]|ex\s*o-?[12i])\b/i;

    let matchedText = '';
    let matchedPage = 0;
    let totalCharsOnTail = 0;

    for (const p of checkPages) {
      const res = await extractPdfPageTexts(blob, [p]);
      const txt = (res.pages[0] && res.pages[0].text) || '';
      if (p >= total - 5) totalCharsOnTail += txt.trim().length;
      if (hwCueRx.test(txt)) {
        const parsed = parseHomeworkText(txt, meta);
        if (parsed.length) {
          matchedText = txt;
          matchedPage = p;
          break;
        }
      }
    }

    let items = matchedText ? parseHomeworkText(matchedText, meta) : [];

    if (!items.length && typeof window.__kgAskBare === 'function') {
      onStatus?.('Asking Iroha to read the last slides for Homework…');
      const probePages = [total, total - 1, total - 2].filter(p => p >= 1);
      for (const p of probePages) {
        try {
          const img = await renderPageToJpeg(doc, p);
          const prompt = `Read this lecture slide carefully. If it lists Homework from a Module, Race, Sheet, DPP, Prarambh, Prabal, Parikshit, Exercise O-1/O-2/S-1/S-2, or Do Yourself, transcribe ONLY the exact homework lines (one per line, e.g. "Race 1: Q1-Q5" or "O-1: Q1 to Q12"). If there is NO homework listed on this slide, reply with exactly: NONE`;
          const r = await window.__kgAskBare(prompt, img);
          const reply = String((r && r.reply) || '').trim();
          if (reply && !/^none\b/i.test(reply)) {
            const parsed = parseHomeworkText(reply, meta);
            if (parsed.length) {
              items = parsed;
              matchedText = reply;
              matchedPage = p;
              break;
            }
          }
        } catch (e) {}
      }
    }

    return { items, matchedPage, rawText: matchedText, totalPages: total, scanned: totalCharsOnTail < 60 };
  }

  async function fetchHomeworkFromLecture(lec, onStatus) {
    if (!lec) return { items: [], error: 'No lecture selected.' };
    const meta = guessMeta([lec.subj, chTitle(lec.ch), lec.topic].filter(Boolean).join(' '), lec.subj || 'Maths', 'Module');
    meta.subj = lec.subj || meta.subj;
    meta.ch = lec.ch || meta.ch;
    meta.chapterText = chTitle(meta.ch) || lec.topic || '';

    let blob = null;
    if (Array.isArray(lec.files) && lec.files.length && M.notesFile?.get) {
      for (let i = lec.files.length - 1; i >= 0; i--) {
        const rec = await M.notesFile.get(lec.files[i]);
        if (rec && rec.kind === 'pdf' && rec.blob instanceof Blob) {
          blob = rec.blob;
          break;
        }
      }
    }

    let extracted = { items: [], matchedPage: 0, rawText: '' };
    if (blob) {
      extracted = await extractHomeworkFromBlob(blob, meta, onStatus);
    } else if (lec.details) {
      extracted.items = parseHomeworkText(lec.details, meta);
      extracted.rawText = lec.details;
    }

    if (!extracted.items.length) {
      return { items: [], matchedPage: 0, error: blob ? 'No module/race homework lines were detected on the last pages. You can paste the HW lines below manually.' : 'This lecture has no PDF attached in this browser.' };
    }

    const matched = matchHomeworkToModules(extracted.items, ensureStore(), meta);
    const pack = {
      id: uid('hwp'),
      lecId: lec.id || '',
      lecTitle: lec.topic || cleanFilename(lec.name || '') || 'Lecture Homework',
      subj: meta.subj || 'Maths',
      ch: meta.ch || '',
      slidePage: extracted.matchedPage || 0,
      made: today(),
      at: Date.now(),
      items: matched
    };
    const packs = ensureHwStore();
    const prevIdx = pack.lecId ? packs.findIndex(p => p && p.lecId === pack.lecId) : -1;
    if (prevIdx >= 0) packs[prevIdx] = pack; else packs.unshift(pack);
    if (packs.length > 20) packs.length = 20;
    M.save?.();
    return { pack, items: matched, matchedPage: extracted.matchedPage };
  }

  function createHomeworkPackFromText(rawText, meta = {}) {
    const items = parseHomeworkText(rawText, meta);
    if (!items.length) return null;
    const matched = matchHomeworkToModules(items, ensureStore(), meta);
    const pack = {
      id: uid('hwp'),
      lecId: meta.lecId || '',
      lecTitle: meta.lecTitle || (chTitle(meta.ch) ? chTitle(meta.ch) + ' Homework' : 'Module Homework'),
      subj: meta.subj || matched[0]?.subj || 'Maths',
      ch: meta.ch || matched[0]?.ch || '',
      slidePage: meta.slidePage || 0,
      made: today(),
      at: Date.now(),
      items: matched
    };
    const packs = ensureHwStore();
    packs.unshift(pack);
    if (packs.length > 20) packs.length = 20;
    M.save?.();
    return pack;
  }

  function refreshAllHwMatches() {
    const mods = ensureStore();
    for (const pack of ensureHwStore()) {
      if (!pack || !Array.isArray(pack.items)) continue;
      const doneMap = new Map(pack.items.map(it => [it.id, !!it.done]));
      pack.items = matchHomeworkToModules(pack.items, mods, { subj: pack.subj, ch: pack.ch }).map(it => Object.assign(it, { done: !!doneMap.get(it.id) }));
    }
    M.save?.();
  }

  function searchModules(list, query, subj, kind) {
    const qWords = norm(query).split(' ').filter(Boolean);
    const out = [];
    for (const m of (list || [])) {
      if (!m || !m.id) continue;
      if (subj && m.subj !== subj) continue;
      if (kind && (m.kind || 'Module') !== kind) continue;
      if (!qWords.length) {
        out.push({ m, score: 1 });
        continue;
      }
      const hay = norm([m.subj, m.kind, chTitle(m.ch), m.title, m.hw, m.page].filter(Boolean).join(' '));
      const titleNorm = norm([m.title, chTitle(m.ch)].filter(Boolean).join(' '));
      let s = 0, ok = true;
      for (const w of qWords) {
        if (titleNorm.includes(w)) s += 4;
        else if (hay.includes(w)) s += 2;
        else { ok = false; break; }
      }
      if (ok) out.push({ m, score: s });
    }
    out.sort((a, b) => {
      if (qWords.length && b.score !== a.score) return b.score - a.score;
      const sa = SUBJS.indexOf(a.m.subj), sb = SUBJS.indexOf(b.m.subj);
      if (sa !== sb) return (sa < 0 ? 9 : sa) - (sb < 0 ? 9 : sb);
      const ca = chTitle(a.m.ch) || 'zzz', cb = chTitle(b.m.ch) || 'zzz';
      const cmp = ca.localeCompare(cb, undefined, { numeric: true, sensitivity: 'base' });
      if (cmp) return cmp;
      return String(a.m.title || '').localeCompare(String(b.m.title || ''), undefined, { numeric: true, sensitivity: 'base' });
    });
    return out.map(x => x.m);
  }

  async function saveFilesToModule(mod, pickedFiles) {
    const arr = [...(pickedFiles || [])].slice(0, 30);
    if (!arr.length) return { saved: 0, errors: [] };
    if (typeof M.saveNotesFiles === 'function') {
      return await M.saveNotesFiles(mod, arr);
    }
    return { saved: 0, errors: ['File storage (M.saveNotesFiles) is unavailable in this browser.'] };
  }

  async function addModulesFromForm(opts) {
    const list = ensureStore();
    const subj = SUBJS.includes(opts.subj) ? opts.subj : 'Maths';
    const kind = KINDS.includes(opts.kind) ? opts.kind : 'Module';
    const ch = String(opts.ch || '').trim();
    const rawTitle = String(opts.title || '').trim().slice(0, 120);
    const hw = String(opts.hw || '').trim().slice(0, 600);
    const page = String(opts.page || '').trim().slice(0, 40);
    const picked = [...(opts.files || [])].slice(0, 30);
    const splitEach = !!opts.splitEach || (picked.length > 1 && !rawTitle);

    const created = [];
    const errors = [];

    if (splitEach && picked.length) {
      for (const file of picked) {
        const g = guessMeta(file.name, subj, kind);
        const mod = {
          id: uid('mod'),
          subj: opts.keepSubj ? subj : g.subj,
          kind: opts.keepKind ? kind : g.kind,
          ch: ch || g.ch || '',
          title: g.title,
          hw,
          page,
          made: today(),
          updatedAt: Date.now(),
          files: []
        };
        const r = await saveFilesToModule(mod, [file]);
        if (r.errors && r.errors.length) errors.push(...r.errors);
        if (r.saved > 0) {
          list.push(mod);
          created.push(mod);
        }
      }
    } else {
      const title = rawTitle || (picked[0] ? cleanFilename(picked[0].name) : '');
      if (!title) return { created: [], errors: ['Enter a module title or choose at least one PDF/photo.'] };
      const g = picked[0] ? guessMeta(picked[0].name, subj, kind) : { ch: '' };
      const mod = {
        id: uid('mod'),
        subj,
        kind,
        ch: ch || g.ch || '',
        title,
        hw,
        page,
        made: today(),
        updatedAt: Date.now(),
        files: []
      };
      if (picked.length) {
        const r = await saveFilesToModule(mod, picked);
        if (r.errors && r.errors.length) errors.push(...r.errors);
      }
      list.push(mod);
      created.push(mod);
    }

    if (created.length) {
      M.save?.();
      if (!opts.skipIndex) {
        for (const mod of created) {
          await indexModulePdf(mod, opts.onStatus).catch(() => {});
        }
      }
      refreshAllHwMatches();
      M.render?.();
    }
    return { created, errors };
  }

  function updateModule(id, patch) {
    const list = ensureStore();
    const mod = list.find(x => x && x.id === id);
    if (!mod) return null;
    if (patch.title != null) mod.title = String(patch.title).trim().slice(0, 120) || mod.title;
    if (patch.subj != null && SUBJS.includes(patch.subj)) mod.subj = patch.subj;
    if (patch.kind != null && KINDS.includes(patch.kind)) mod.kind = patch.kind;
    if (patch.ch != null) mod.ch = String(patch.ch).trim();
    if (patch.hw != null) mod.hw = String(patch.hw).trim().slice(0, 600);
    if (patch.page != null) mod.page = String(patch.page).trim().slice(0, 40);
    mod.updatedAt = Date.now();
    refreshAllHwMatches();
    M.save?.();
    return mod;
  }

  async function deleteModule(id) {
    const list = ensureStore();
    const mod = list.find(x => x && x.id === id);
    if (!mod) return false;
    const fids = (mod.files || []).slice();
    L().modules = list.filter(x => x !== mod);
    refreshAllHwMatches();
    M.save?.();
    if (M.notesFile && typeof M.notesFile.del === 'function') {
      for (const fid of fids) {
        try { await M.notesFile.del(fid); } catch (e) {}
      }
    }
    M.render?.();
    return true;
  }

  function pushHomeworkToDesk(mod, customTitle) {
    const lab = L();
    const sy = (lab.lecSource === 'ALLEN' && lab.allen) ? lab.allen : (lab.syl || null);
    if (!sy) return { ok: false, msg: 'Active syllabus is not initialized yet.' };
    if (!Array.isArray(sy.hw)) sy.hw = [];
    const subjName = (mod && mod.subj) || 'Maths';
    const sKey = SUBJ_KEY[subjName] || 'maths';
    const hwText = customTitle || (mod && mod.hw ? `${mod.title} — ${mod.hw}` : `${(mod && mod.title) || 'Module'} homework`);
    const item = {
      id: 'hw' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      subj: sKey,
      title: String(hwText).slice(0, 140),
      essential: true,
      mins: (window.StudyPlan && window.StudyPlan.HWMIN && window.StudyPlan.HWMIN[sKey]) || 45,
      next: mod && mod.page ? String(mod.page).slice(0, 100) : '',
      status: 'open',
      made: today(),
      modId: (mod && mod.id) || ''
    };
    sy.hw.push(item);
    M.save?.();
    try { window.HabitDesk?.refresh?.(); } catch (e) {}
    M.render?.();
    return { ok: true, item };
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
        p.textContent = opts.emptyMsg || 'This PDF is not stored in this browser (files stay on the device that uploaded them). Attach it again or restore a full backup.';
        container.append(p);
        return;
      }
      if (rec.kind === 'pdf' && rec.blob instanceof Blob) {
        const pdfBlob = rec.blob.type === 'application/pdf' ? rec.blob : new Blob([rec.blob], { type: 'application/pdf' });
        activeURL = typeof window.__kgPdfURL === 'function' ? window.__kgPdfURL(pdfBlob) : URL.createObjectURL(pdfBlob);
        const topRow = document.createElement('div');
        topRow.className = 'kg-mod-vbar';
        const link = document.createElement('a');
        link.href = opts.page ? activeURL + '#page=' + opts.page : activeURL;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = `↗ Open PDF in separate tab${opts.page ? ' (p. ' + opts.page + ')' : ''}`;
        topRow.append(link);
        container.append(topRow);
        if (typeof window.__kgPdfView === 'function') {
          container.append(window.__kgPdfView(pdfBlob, { title: rec.name || opts.title || 'Module PDF', height: opts.height || '60vh', page: opts.page || 0 }));
        } else {
          const frame = document.createElement('iframe');
          frame.src = opts.page ? activeURL + '#page=' + opts.page : activeURL;
          frame.title = rec.name || opts.title || 'Module PDF';
          frame.style.cssText = 'display:block;width:100%;height:' + (opts.height || '60vh') + ';min-height:320px;border:0;background:#fff;border-radius:10px;margin-top:8px';
          container.append(frame);
        }
        return;
      }
      if (rec.kind === 'html' && rec.text) {
        const frame = document.createElement('iframe');
        frame.setAttribute('sandbox', '');
        frame.title = rec.name || opts.title || 'Module HTML';
        frame.srcdoc = rec.text;
        frame.style.cssText = 'display:block;width:100%;height:' + (opts.height || '60vh') + ';min-height:320px;border:0;background:#fff;border-radius:10px;margin-top:8px';
        container.append(frame);
        return;
      }
      if (/^data:image\/(png|jpeg|webp|gif);base64,/i.test(rec.img || '')) {
        const img = document.createElement('img');
        img.src = rec.img;
        img.alt = rec.name || opts.title || 'Module photo';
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

  function chapterSelectOptions(subj, selectedId) {
    const chs = chListFor(subj);
    return `<option value="">Chapter (optional)</option>` + chs.map(([id, name]) =>
      `<option value="${esc(id)}" ${id === selectedId ? 'selected' : ''}>${esc(name)}</option>`
    ).join('');
  }

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('kg-modscroll-css')) return;
    const s = document.createElement('style');
    s.id = 'kg-modscroll-css';
    s.textContent = `
.kg-mod-tabs{display:flex;gap:6px;padding:6px 16px 4px;border-bottom:1px solid rgba(217,188,121,.22)}
.kg-mod-tabs button,.kg-ss-modtabs button{flex:1;border:1px solid rgba(239,230,211,.24);background:rgba(0,0,0,.18);color:inherit;border-radius:10px;padding:7px 10px;font:700 13px inherit;cursor:pointer}
.kg-mod-tabs button[aria-selected=true],.kg-ss-modtabs button[aria-selected=true]{background:#d9bc79;color:#1b1b17;border-color:#d9bc79}
.kg-ss-modtabs{display:flex;gap:6px;margin:4px 0 8px}
.kg-ss-modtabs button{padding:5px 8px;font-size:12px;border-radius:8px}
.kg-mod-pane{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden}
.kg-mod-pane[hidden],.kg-ss-modpane[hidden],.kg-ss-modview[hidden]{display:none!important}
.kg-mod-kchips{display:flex;gap:5px;flex-wrap:wrap;padding:2px 16px 2px}
.kg-mod-kchips button{border:1px solid rgba(239,230,211,.18);background:none;color:inherit;border-radius:999px;padding:3px 9px;font:700 11.5px inherit;cursor:pointer;opacity:.85}
.kg-mod-kchips button[aria-pressed=true]{background:rgba(143,227,176,.22);border-color:rgba(143,227,176,.65);color:#d7fae3;opacity:1}
.kg-mod-badge{flex:none;min-width:40px;text-align:center;padding:3px 6px;border-radius:8px;background:rgba(143,227,176,.16);color:#9de8bc;font:800 11.5px inherit;letter-spacing:.03em}
.kg-mod-hw{display:block;margin-top:3px;font-size:12px;color:#f3d79b;line-height:1.35}
.kg-mod-hwpack{margin:6px 14px 4px;padding:9px 11px;border-radius:11px;background:rgba(217,188,121,.1);border:1px solid rgba(217,188,121,.35);display:flex;flex-direction:column;gap:6px}
.kg-mod-hwrow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:4px 0;border-top:1px solid rgba(255,255,255,.08);font-size:12.5px}
.kg-mod-hwrow.done{opacity:.6;text-decoration:line-through}
.kg-mod-hwrow button{border:1px solid rgba(239,230,211,.28);background:none;color:inherit;border-radius:999px;padding:3px 9px;font:700 11.5px inherit;cursor:pointer}
.kg-mod-hwrow button.pri{background:#d9bc79;color:#1b1b17;border-color:#d9bc79}
.kg-mod-viewer{margin:6px 12px 10px;padding:10px;border-radius:12px;background:rgba(0,0,0,.28);border:1px solid rgba(217,188,121,.32);display:flex;flex-direction:column;gap:6px}
.kg-mod-vbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12.5px}
.kg-mod-vbar a{color:#9fd8ff;text-decoration:underline}
.kg-ss-modbar{display:flex;flex-direction:column;gap:6px;margin:10px 0 6px;padding:10px;border-radius:10px;background:rgba(217,188,121,.08);border:1px solid rgba(217,188,121,.28)}
.kg-ss-modbar input{width:100%;box-sizing:border-box;padding:6px 9px;border-radius:8px;border:1px solid rgba(239,230,211,.24);background:rgba(0,0,0,.28);color:inherit;font:13px inherit}
.kg-ss-modupload{margin:8px 0;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.22);border:1px dashed rgba(217,188,121,.45);display:grid;gap:6px}
.kg-ss-modupload input:not([type=file]):not([type=checkbox]),.kg-ss-modupload select{width:100%;box-sizing:border-box;padding:6px 8px;border-radius:8px;border:1px solid rgba(239,230,211,.22);background:rgba(0,0,0,.3);color:inherit;font:12.5px inherit}
`;
    document.head.appendChild(s);
  }

  function renderHwPackCardHTML(packs, compact) {
    const active = (packs || []).find(p => p && Array.isArray(p.items) && p.items.length);
    if (!active) return '';
    const doneN = active.items.filter(x => x.done).length;
    const rows = active.items.map(it => {
      const qTxt = formatQList(it.qs, it.complete);
      const firstPage = (it.pages && it.pages[0]) || 1;
      const pagesLabel = it.pages && it.pages.length > 1 ? `p. ${it.pages[0]}–${it.pages[it.pages.length - 1]}` : `p. ${firstPage}`;
      return `<div class="kg-mod-hwrow${it.done ? ' done' : ''}">
        <label style="display:flex;gap:6px;align-items:center;flex:1 1 180px;cursor:pointer">
          <input type="checkbox" data-mod="hwtoggle" data-pack="${esc(active.id)}" data-v="${esc(it.id)}" ${it.done ? 'checked' : ''}>
          <span><b>${esc(it.section)}</b>${qTxt ? ': ' + esc(qTxt) : ''}${it.modTitle ? ` <small style="opacity:.75">(${esc(it.modTitle)})</small>` : ''}</span>
        </label>
        ${it.modId
          ? `<button type="button" class="pri" data-mod="hwopen" data-v="${esc(it.modId)}" data-page="${firstPage}">Open ${esc(pagesLabel)}</button>${it.answerKeyPage ? `<button type="button" data-mod="hwopen" data-v="${esc(it.modId)}" data-page="${it.answerKeyPage}">🔑 Key p.${it.answerKeyPage}</button>` : ''}`
          : `<button type="button" data-mod="hwbank" data-pack="${esc(active.id)}" data-v="${esc(it.id)}" title="No module PDF matched yet — open matching questions from repo ALLEN bank">Practice Bank</button>`}
      </div>`;
    }).join('');
    return `<div class="kg-mod-hwpack"${compact ? ' style="margin:6px 0"' : ''}>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
        <span style="font-size:12.5px"><b>📌 Fetched HW:</b> ${esc(active.lecTitle)} <small style="opacity:.75">(${doneN}/${active.items.length} done${active.slidePage ? ' · slide p.' + active.slidePage : ''})</small></span>
        <div style="display:flex;gap:5px">
          <button type="button" style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:2px 8px;font:700 11px inherit;cursor:pointer" data-mod="hwpushall" data-v="${esc(active.id)}">+ Today's HW</button>
          <button type="button" style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:2px 8px;font:700 11px inherit;cursor:pointer" data-mod="hwclear" data-v="${esc(active.id)}">Dismiss</button>
        </div>
      </div>
      ${rows}
    </div>`;
  }

  // ---- 1) Enhance the Lecture Scroll Modal (M.lecPicker -> #kg-lecpick) ----
  let modalState = { tab: 'lectures', subj: '', kind: '', q: '' };

  function enhanceLecPickerDialog(box, opt = {}) {
    if (!box || box.dataset.modEnhanced) return box;
    box.dataset.modEnhanced = '1';
    injectStyles();

    const head = box.querySelector('.kg-lp-head');
    if (!head) return box;
    const headTitle = head.querySelector('b');
    const headCount = head.querySelector('.kg-lp-count');
    const origLecTitle = headTitle ? headTitle.textContent : '📜 Lecture scroll';

    const lectureNodes = [...box.children].filter(el => el !== head);
    const tabs = document.createElement('div');
    tabs.className = 'kg-mod-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Scroll sections');
    tabs.innerHTML = `<button type="button" role="tab" data-mod-tab="lectures" aria-selected="true">📜 Lectures</button>
      <button type="button" role="tab" data-mod-tab="modules" aria-selected="false">📘 Modules &amp; Races</button>`;
    head.after(tabs);

    const pane = document.createElement('div');
    pane.className = 'kg-mod-pane';
    pane.hidden = true;
    pane.innerHTML = `
      <div class="kg-lp-search"><input type="search" data-mod-search placeholder="Search modules, races, sheets, chapters, or HW notes…" aria-label="Search modules and races" autocomplete="off"></div>
      <div class="kg-lp-chips" data-mod-schips role="group" aria-label="Subject"></div>
      <div class="kg-mod-kchips" data-mod-kchips role="group" aria-label="Material type"></div>
      <div class="kg-lp-tools" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        <button type="button" data-mod="add">+ Upload Module / Race</button>
        <button type="button" data-mod="fetchhw" style="border-color:rgba(143,227,176,.65);color:#b7f5cf">✨ Fetch HW from Lecture PDF</button>
      </div>
      <div data-mod-fetchwrap></div>
      <div data-mod-hwwrap></div>
      <div data-mod-addwrap></div>
      <div data-mod-viewwrap></div>
      <ul role="list" data-mod-list></ul>`;
    tabs.after(pane);

    const st = {
      tab: opt.tab === 'modules' ? 'modules' : (opt.pick ? 'lectures' : (modalState.tab || 'lectures')),
      subj: opt.subj || modalState.subj || '',
      kind: modalState.kind || '',
      q: modalState.q || '',
      adding: !!opt.addModule,
      fetchingHw: !!opt.fetchHw,
      editId: '',
      viewId: '',
      viewFileIdx: 0,
      viewPage: 0,
      bankPreview: null
    };
    const searchInp = pane.querySelector('[data-mod-search]');
    const sChipBox = pane.querySelector('[data-mod-schips]');
    const kChipBox = pane.querySelector('[data-mod-kchips]');
    const fetchWrap = pane.querySelector('[data-mod-fetchwrap]');
    const hwWrap = pane.querySelector('[data-mod-hwwrap]');
    const addWrap = pane.querySelector('[data-mod-addwrap]');
    const viewWrap = pane.querySelector('[data-mod-viewwrap]');
    const listUl = pane.querySelector('[data-mod-list]');
    const viewer = makeViewerBox();
    searchInp.value = st.q;

    function updateTabLabels() {
      const lecCnt = (L().lectures || []).filter(e => e && !e.astro).length;
      const modCnt = ensureStore().length;
      const bLec = tabs.querySelector('[data-mod-tab="lectures"]');
      const bMod = tabs.querySelector('[data-mod-tab="modules"]');
      if (bLec) { bLec.textContent = `📜 Lectures (${lecCnt})`; bLec.setAttribute('aria-selected', String(st.tab === 'lectures')); }
      if (bMod) { bMod.textContent = `📘 Modules & Races (${modCnt})`; bMod.setAttribute('aria-selected', String(st.tab === 'modules')); }
    }

    function fetchHwFormHTML() {
      const lecsWithFiles = (L().lectures || []).filter(e => e && !e.astro && e.files && e.files.length).slice().reverse();
      const defSubj = st.subj || 'Maths';
      return `<form class="kg-lp-add" data-modf="fetchhw">
        <p class="kg-lp-addh">✨ Auto-Fetch Module / Race HW from a Lecture PDF</p>
        <p class="kl-small">Pick a saved lecture OR choose a lecture PDF from your device. Iroha scans the last pages for Race / Exercise / Prarambh / O-1 / S-1 homework and opens the exact pages in your uploaded modules.</p>
        ${lecsWithFiles.length ? `<label class="kl-small">Saved lecture with PDF <select name="lecId"><option value="">— Or upload a lecture PDF below —</option>${lecsWithFiles.map(e => `<option value="${esc(e.id)}">${esc((e.subj || '') + ' · ' + (e.topic || chTitle(e.ch) || e.id))}</option>`).join('')}</select></label>` : ''}
        <div class="kg-lp-erow">
          <label class="kl-small" style="flex:1 1 200px">Or pick a Lecture PDF directly <input type="file" name="lecPdf" accept="application/pdf,.pdf"></label>
          <select name="subj" style="flex:0 1 120px" aria-label="Subject">${SUBJS.map(s => `<option ${s === defSubj ? 'selected' : ''}>${s}</option>`).join('')}</select>
        </div>
        <textarea name="manualHw" rows="2" maxlength="600" placeholder="Optional: paste HW text directly (e.g. Sets Race #1: Q1-Q5; Ex O-1: Q1-Q12)"></textarea>
        <div class="kg-lp-erow">
          <button type="submit" class="kg-lp-use">✨ Fetch Homework</button>
          <button type="button" data-mod="fetchclose">Cancel</button>
          <small data-mod-fstatus role="status"></small>
        </div>
      </form>`;
    }

    function addFormHTML() {
      const defSubj = st.subj || 'Maths';
      const defKind = st.kind || 'Module';
      return `<form class="kg-lp-add" data-modf="add">
        <p class="kg-lp-addh">📘 Add Module / Race / Sheet PDF</p>
        <p class="kl-small">PDFs are automatically indexed by section &amp; question page numbers for instant HW lookup. Included in Full Backup; never added to spaced repetition.</p>
        <div class="kg-lp-erow">
          <select name="subj" data-mod-fsubj aria-label="Subject">${SUBJS.map(s => `<option ${s === defSubj ? 'selected' : ''}>${s}</option>`).join('')}</select>
          <select name="kind" aria-label="Material type">${KINDS.map(k => `<option ${k === defKind ? 'selected' : ''}>${k}</option>`).join('')}</select>
          <select name="ch" data-mod-fch aria-label="Chapter">${chapterSelectOptions(defSubj, '')}</select>
        </div>
        <input name="title" maxlength="120" placeholder="Title (optional if uploading PDFs — auto-filled from filename)" aria-label="Module title">
        <input name="hw" maxlength="600" placeholder="Homework note (optional), e.g. Ex O-1 Q1–25, S-1 Q1–8" aria-label="Homework note">
        <div class="kg-lp-erow">
          <label class="kl-small" style="flex:1 1 200px">PDF / photos (up to 40 MB each) <input type="file" name="files" accept="application/pdf,.pdf,text/html,.html,.htm,image/*" multiple></label>
          <label class="kl-small" style="flex:0 1 130px">Page bookmark <input name="page" maxlength="40" placeholder="e.g. p. 14"></label>
        </div>
        <label class="kl-check kl-small"><input type="checkbox" name="splitEach"> Separate entry per PDF (great for bulk-uploading chapter modules / races)</label>
        <div class="kg-lp-erow">
          <button type="submit" class="kg-lp-use">Save &amp; Index</button>
          <button type="button" data-mod="addclose">Cancel</button>
          <small data-mod-status role="status"></small>
        </div>
      </form>`;
    }

    async function renderOpenViewer() {
      if (st.bankPreview) {
        const bp = st.bankPreview;
        viewWrap.innerHTML = `<div class="kg-mod-viewer">
          <div class="kg-mod-vbar" style="justify-content:space-between">
            <b>📚 Repo Bank Fallback · ${esc(bp.title)} (${bp.qs.length} Qs)</b>
            <button type="button" style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:3px 10px;cursor:pointer" data-mod="viewclose">Close</button>
          </div>
          <p class="kl-small">No uploaded PDF matched this chapter yet, so here are matching ${esc(bp.ex || 'ALLEN')} questions from your repo bank. Upload the module PDF to jump to exact printed pages.</p>
          <ol style="margin:4px 0 0 18px;padding:0;font-size:12.5px;line-height:1.45;max-height:42vh;overflow:auto">
            ${bp.qs.map(q => `<li style="margin:6px 0">${esc(String(q.t || '').slice(0, 260))}${Array.isArray(q.opts) && q.opts.length ? '<br><small style="opacity:.8">' + q.opts.map((o, i) => 'ABCD'[i] + ') ' + esc(o)).join(' · ') + '</small>' : ''}</li>`).join('') || '<li>No matching bank questions found for this chapter yet.</li>'}
          </ol>
        </div>`;
        return;
      }
      if (!st.viewId) {
        viewer.revoke();
        viewWrap.innerHTML = '';
        return;
      }
      const mod = ensureStore().find(x => x && x.id === st.viewId);
      if (!mod) { st.viewId = ''; viewWrap.innerHTML = ''; return; }
      const fids = mod.files || [];
      const keyPage = (mod.index && mod.index.answerKeyPage) || 0;
      viewWrap.innerHTML = `<div class="kg-mod-viewer">
        <div class="kg-mod-vbar" style="justify-content:space-between">
          <b>📘 ${esc(mod.title)}${st.viewPage ? ' · p. ' + st.viewPage : ''}</b>
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            ${keyPage ? `<button type="button" style="border:1px solid rgba(143,227,176,.5);background:none;color:#b7f5cf;border-radius:999px;padding:3px 9px;font:700 11.5px inherit;cursor:pointer" data-mod="hwopen" data-v="${esc(mod.id)}" data-page="${keyPage}">🔑 Answer Key (p.${keyPage})</button>` : ''}
            <button type="button" style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:3px 10px;cursor:pointer" data-mod="viewclose">Close PDF</button>
          </div>
        </div>
        ${mod.hw ? `<div class="kg-mod-hw">📌 HW: ${esc(mod.hw)}${mod.page ? ' · ' + esc(mod.page) : ''}</div>` : ''}
        <div class="kg-mod-vbar">
          ${fids.length > 1 ? `<select data-mod-vfile style="padding:4px 8px;border-radius:8px;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(239,230,211,.25)"></select>` : ''}
          <button type="button" style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:4px 10px;font:700 12px inherit;cursor:pointer" data-mod="attach" data-v="${esc(mod.id)}">📎 Attach PDF</button>
          <button type="button" style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:4px 10px;font:700 12px inherit;cursor:pointer" data-mod="reindex" data-v="${esc(mod.id)}">🔄 Re-index Pages</button>
        </div>
        <div data-mod-vbody><p class="kl-small">Loading PDF…</p></div>
      </div>`;
      const vBody = viewWrap.querySelector('[data-mod-vbody]');
      if (!fids.length) {
        vBody.innerHTML = `<p class="kl-small">No PDF attached to this module yet. Click <b>📎 Attach PDF</b> above to add one.</p>`;
        return;
      }
      const recs = await Promise.all(fids.map(async fid => ({ fid, rec: M.notesFile?.get ? await M.notesFile.get(fid) : null })));
      if (st.viewId !== mod.id) return;
      const sel = viewWrap.querySelector('[data-mod-vfile]');
      if (sel) {
        sel.innerHTML = recs.map((x, i) => `<option value="${i}" ${i === st.viewFileIdx ? 'selected' : ''}>${esc(x.rec?.name || 'Attachment ' + (i + 1))}</option>`).join('');
        sel.addEventListener('change', () => {
          st.viewFileIdx = Number(sel.value) || 0;
          const hit = recs[st.viewFileIdx];
          viewer.renderRecord(vBody, hit && hit.rec, { title: mod.title, height: '48vh', page: st.viewPage });
        });
      }
      const idx = Math.max(0, Math.min(recs.length - 1, st.viewFileIdx));
      await viewer.renderRecord(vBody, recs[idx] && recs[idx].rec, { title: mod.title, height: '48vh', page: st.viewPage });
    }

    function paintModules() {
      updateTabLabels();
      const all = ensureStore();
      const sCounts = {};
      for (const m of all) sCounts[m.subj] = (sCounts[m.subj] || 0) + 1;
      sChipBox.innerHTML = ['', ...SUBJS].map(s =>
        `<button type="button" data-mod="subj" data-v="${s}" aria-pressed="${st.subj === s}">${s || 'All'} <small>${s ? (sCounts[s] || 0) : all.length}</small></button>`
      ).join('');

      const subjPool = all.filter(m => !st.subj || m.subj === st.subj);
      const kCounts = {};
      for (const m of subjPool) { const k = m.kind || 'Module'; kCounts[k] = (kCounts[k] || 0) + 1; }
      kChipBox.innerHTML = ['', ...KINDS.filter(k => k === 'Module' || k === 'Race' || k === 'Sheet' || k === 'DPP' || kCounts[k])].map(k =>
        `<button type="button" data-mod="kind" data-v="${k}" aria-pressed="${st.kind === k}">${k || 'All types'}${k && kCounts[k] ? ' ' + kCounts[k] : ''}</button>`
      ).join('');

      const found = searchModules(all, st.q, st.subj, st.kind);
      if (st.tab === 'modules' && headCount) {
        headCount.textContent = st.q ? `${found.length} of ${subjPool.length} match` : `${found.length} module${found.length === 1 ? '' : 's'}`;
      }
      fetchWrap.innerHTML = st.fetchingHw ? fetchHwFormHTML() : '';
      hwWrap.innerHTML = renderHwPackCardHTML(ensureHwStore(), false);
      addWrap.innerHTML = st.adding ? addFormHTML() : '';

      let body = '', lastGroup = '';
      for (const m of found) {
        const gLabel = (st.subj ? '' : m.subj + ' · ') + (chTitle(m.ch) || m.kind || 'Modules');
        const gKey = norm(gLabel);
        if (!st.q && gKey !== lastGroup) {
          body += `<li class="kg-lp-h">${esc(gLabel)}</li>`;
          lastGroup = gKey;
        }
        const nFiles = (m.files || []).length;
        const isEdit = st.editId === m.id;
        const isView = st.viewId === m.id;
        const badge = KIND_BADGE[m.kind || 'Module'] || 'MOD';
        const secN = m.index && m.index.sections ? Object.keys(m.index.sections).filter(k => k !== 'main').length : 0;
        body += `<li class="kg-lp-row${isEdit || isView ? ' open' : ''}" data-mod-id="${esc(m.id)}">
          <div class="kg-lp-main" data-mod="view" data-v="${esc(m.id)}" tabindex="0">
            <span class="kg-mod-badge">${esc(badge)}</span>
            <span class="kg-lp-t">
              <b>${esc(m.title)}</b>
              <small>${esc(m.subj)}${m.ch ? ' · ' + esc(chTitle(m.ch)) : ''} · ${nFiles ? nFiles + ' file' + (nFiles === 1 ? '' : 's') : 'no PDF yet'}${secN ? ' · indexed (' + secN + ' sec)' : ''}${m.page ? ' · ' + esc(m.page) : ''}</small>
              ${m.hw ? `<span class="kg-mod-hw">📌 HW: ${esc(m.hw)}</span>` : ''}
            </span>
          </div>
          <span class="kg-lp-btns">
            <button type="button" class="kg-lp-use" data-mod="view" data-v="${esc(m.id)}">${isView ? 'Hide PDF' : 'Open PDF'}</button>
            <button type="button" data-mod="edit" data-v="${esc(m.id)}" aria-expanded="${isEdit}">📌 HW / Edit</button>
            <button type="button" data-mod="attach" data-v="${esc(m.id)}">📎 PDF</button>
          </span>
          ${isEdit ? `<form class="kg-lp-edit" data-modf="edit" data-v="${esc(m.id)}">
            <div class="kg-lp-erow">
              <select name="subj" data-mod-esubj aria-label="Subject">${SUBJS.map(s => `<option ${s === m.subj ? 'selected' : ''}>${s}</option>`).join('')}</select>
              <select name="kind" aria-label="Type">${KINDS.map(k => `<option ${k === (m.kind || 'Module') ? 'selected' : ''}>${k}</option>`).join('')}</select>
              <select name="ch" data-mod-ech aria-label="Chapter">${chapterSelectOptions(m.subj, m.ch || '')}</select>
            </div>
            <label>Title <input name="title" required maxlength="120" value="${esc(m.title)}"></label>
            <label>Teacher homework / exercises assigned <textarea name="hw" rows="3" maxlength="600" placeholder="e.g. Ex O-1 Q1–25, Ex S-1 Q1–8 (due Friday)">${esc(m.hw || '')}</textarea></label>
            <label>Page bookmark <input name="page" maxlength="40" value="${esc(m.page || '')}" placeholder="e.g. p. 14"></label>
            <div class="kg-lp-erow">
              <button type="submit" class="kg-lp-use">Save</button>
              <button type="button" data-mod="pushhw" data-v="${esc(m.id)}">+ Add to Today's HW</button>
              <button type="button" data-mod="ask" data-v="${esc(m.id)}">Ask Iroha</button>
              <button type="button" data-mod="del" data-v="${esc(m.id)}" style="color:#ff9a9a;border-color:rgba(255,154,154,.4)">Delete</button>
              <button type="button" data-mod="edit" data-v="${esc(m.id)}">Cancel</button>
              <small data-mod-status role="status"></small>
            </div>
          </form>` : ''}
        </li>`;
      }
      if (!found.length) {
        body = `<li class="kg-lp-none"><p>${all.length
          ? `No module matches "${esc(st.q)}"${st.subj ? ' in ' + esc(st.subj) : ''}.`
          : 'No modules, races, or sheets uploaded yet. Upload your ALLEN/PW module &amp; race PDFs here so Iroha can auto-fetch your teacher homework straight to the exact pages.'}</p>
          <button type="button" data-mod="add">+ Upload Module / Race / Sheet</button></li>`;
      }
      listUl.innerHTML = body;
    }

    function applyTab(tabName) {
      st.tab = tabName === 'modules' ? 'modules' : 'lectures';
      modalState.tab = st.tab;
      const isMod = st.tab === 'modules';
      for (const el of lectureNodes) el.hidden = isMod;
      pane.hidden = !isMod;
      if (headTitle) headTitle.textContent = isMod ? '📘 Modules & Races' : origLecTitle;
      updateTabLabels();
      if (isMod) {
        paintModules();
        searchInp.focus();
      } else {
        viewer.revoke();
        const lecInp = box.querySelector(':scope > .kg-lp-search input[type=search]');
        if (lecInp) {
          lecInp.dispatchEvent(new Event('input'));
          lecInp.focus();
        }
      }
    }

    tabs.addEventListener('click', ev => {
      const b = ev.target.closest('[data-mod-tab]');
      if (!b) return;
      ev.stopPropagation();
      applyTab(b.dataset.modTab);
    });

    searchInp.addEventListener('input', () => {
      st.q = modalState.q = searchInp.value.trim();
      paintModules();
    });

    pane.addEventListener('change', ev => {
      const sel = ev.target;
      if (sel.matches('[data-mod-fsubj]')) {
        const chSel = sel.form && sel.form.querySelector('[data-mod-fch]');
        if (chSel) chSel.innerHTML = chapterSelectOptions(sel.value, '');
      } else if (sel.matches('[data-mod-esubj]')) {
        const chSel = sel.form && sel.form.querySelector('[data-mod-ech]');
        if (chSel) chSel.innerHTML = chapterSelectOptions(sel.value, '');
      } else if (sel.matches('[data-mod="hwtoggle"]')) {
        const pack = ensureHwStore().find(p => p && p.id === sel.dataset.pack);
        const it = pack && pack.items.find(x => x && x.id === sel.dataset.v);
        if (it) { it.done = !!sel.checked; M.save?.(); paintModules(); }
      }
    });

    function triggerAttach(modId, statusEl) {
      const mod = ensureStore().find(x => x && x.id === modId);
      if (!mod) return;
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'application/pdf,.pdf,text/html,.html,.htm,image/*';
      inp.multiple = true;
      inp.addEventListener('change', async () => {
        if (!inp.files || !inp.files.length) return;
        if (statusEl) statusEl.textContent = 'Saving PDF…';
        await saveFilesToModule(mod, inp.files);
        mod.updatedAt = Date.now();
        M.save?.();
        await indexModulePdf(mod, t => { if (statusEl) statusEl.textContent = t; });
        refreshAllHwMatches();
        paintModules();
        if (st.viewId === mod.id) {
          st.viewFileIdx = Math.max(0, (mod.files || []).length - 1);
          renderOpenViewer();
        }
      });
      inp.click();
    }

    pane.addEventListener('click', async ev => {
      const b = ev.target.closest('[data-mod]');
      if (!b || b.dataset.mod === 'hwtoggle') return;
      ev.stopPropagation();
      const act = b.dataset.mod, id = b.dataset.v;
      if (act === 'subj') { st.subj = modalState.subj = id; paintModules(); return; }
      if (act === 'kind') { st.kind = modalState.kind = id; paintModules(); return; }
      if (act === 'add') { st.adding = true; st.fetchingHw = false; paintModules(); pane.querySelector('form[data-modf="add"] input[name=title]')?.focus(); return; }
      if (act === 'addclose') { st.adding = false; paintModules(); return; }
      if (act === 'fetchhw') { st.fetchingHw = !st.fetchingHw; st.adding = false; paintModules(); return; }
      if (act === 'fetchclose') { st.fetchingHw = false; paintModules(); return; }
      if (act === 'edit') { st.editId = st.editId === id ? '' : id; paintModules(); pane.querySelector('form[data-modf="edit"] textarea[name=hw]')?.focus(); return; }
      if (act === 'view') {
        st.bankPreview = null;
        st.viewId = st.viewId === id ? '' : id;
        st.viewFileIdx = 0;
        st.viewPage = 0;
        paintModules();
        await renderOpenViewer();
        return;
      }
      if (act === 'hwopen') {
        st.bankPreview = null;
        st.viewId = id;
        st.viewFileIdx = 0;
        st.viewPage = Number(b.dataset.page) || 1;
        paintModules();
        await renderOpenViewer();
        return;
      }
      if (act === 'hwbank') {
        const pack = ensureHwStore().find(p => p && p.id === b.dataset.pack);
        const it = pack && pack.items.find(x => x && x.id === id);
        if (!it) return;
        const qs = await fallbackBankQuestions(it, 12);
        st.viewId = '';
        st.bankPreview = { title: `${it.subj || pack.subj} · ${it.section}`, ex: it.exHint, qs };
        await renderOpenViewer();
        return;
      }
      if (act === 'hwpushall') {
        const pack = ensureHwStore().find(p => p && p.id === id);
        if (!pack) return;
        const summary = pack.items.filter(x => !x.done).map(x => x.raw).join('; ');
        const r = pushHomeworkToDesk({ subj: pack.subj, title: pack.lecTitle }, `${pack.lecTitle} HW: ${summary}`);
        if (r.ok) M.notify?.(`Added HW to Today's desk: ${r.item.title}`);
        return;
      }
      if (act === 'hwclear') {
        L().moduleHw = ensureHwStore().filter(p => p && p.id !== id);
        M.save?.();
        paintModules();
        return;
      }
      if (act === 'viewclose') { st.viewId = ''; st.viewPage = 0; st.bankPreview = null; paintModules(); renderOpenViewer(); return; }
      if (act === 'attach') { triggerAttach(id, pane.querySelector('[data-mod-status]')); return; }
      if (act === 'reindex') {
        const mod = ensureStore().find(x => x && x.id === id);
        if (mod) {
          await indexModulePdf(mod, t => M.notify?.(t));
          refreshAllHwMatches();
          paintModules();
          if (st.viewId === id) renderOpenViewer();
        }
        return;
      }
      if (act === 'pushhw') {
        const mod = ensureStore().find(x => x && x.id === id);
        const r = pushHomeworkToDesk(mod);
        const sEl = pane.querySelector('[data-mod-status]');
        if (sEl) sEl.textContent = r.ok ? '✓ Added to desk homework list' : r.msg;
        if (r.ok) M.notify?.(`Added homework: ${r.item.title}`);
        return;
      }
      if (act === 'ask') {
        const mod = ensureStore().find(x => x && x.id === id);
        if (!mod) return;
        const msg = `Help me with ${mod.subj} ${mod.kind || 'Module'} "${mod.title}"${mod.hw ? ' (HW: ' + mod.hw + ')' : ''}${mod.page ? ' [' + mod.page + ']' : ''}: `;
        box.remove();
        window.__irohaAsk?.(msg);
        return;
      }
      if (act === 'del') {
        const mod = ensureStore().find(x => x && x.id === id);
        if (!mod) return;
        if (typeof window.confirm === 'function' && !window.confirm(`Delete module "${mod.title}" and its saved PDFs?`)) return;
        if (st.viewId === id) st.viewId = '';
        if (st.editId === id) st.editId = '';
        await deleteModule(id);
        paintModules();
        renderOpenViewer();
      }
    });

    pane.addEventListener('submit', async ev => {
      const f = ev.target;
      if (!f || !f.dataset || !f.dataset.modf) return;
      ev.preventDefault();
      ev.stopPropagation();
      if (f.dataset.modf === 'fetchhw') {
        const sEl = f.querySelector('[data-mod-fstatus]');
        const setSt = t => { if (sEl) sEl.textContent = t; };
        const manual = String(f.manualHw ? f.manualHw.value : '').trim();
        const subj = f.subj ? f.subj.value : 'Maths';
        if (manual) {
          const g = guessMeta(manual, subj, 'Module');
          const pack = createHomeworkPackFromText(manual, { subj, ch: g.ch, lecTitle: `${subj} Homework` });
          if (!pack) { setSt('No recognizable Race / Exercise / Q numbers found.'); return; }
          st.fetchingHw = false;
          paintModules();
          M.notify?.(`Fetched ${pack.items.length} homework item(s) and matched to your modules.`);
          return;
        }
        const directFile = f.lecPdf && f.lecPdf.files && f.lecPdf.files[0];
        if (directFile) {
          const g = guessMeta(directFile.name, subj, 'Module');
          const res = await extractHomeworkFromBlob(directFile, { subj: g.subj || subj, ch: g.ch, chapterText: g.title }, setSt);
          if (!res.items.length) { setSt('No HW lines found on the last pages — paste the HW text above instead.'); return; }
          const pack = createHomeworkPackFromText(res.rawText, { subj: g.subj || subj, ch: g.ch, lecTitle: g.title, slidePage: res.matchedPage });
          st.fetchingHw = false;
          paintModules();
          M.notify?.(`Fetched ${pack ? pack.items.length : res.items.length} HW item(s) from ${g.title} (slide p.${res.matchedPage}).`);
          return;
        }
        const lecId = f.lecId ? f.lecId.value : '';
        if (!lecId) { setSt('Pick a saved lecture, upload a lecture PDF, or paste HW text.'); return; }
        const lec = (L().lectures || []).find(x => x && x.id === lecId);
        const res = await fetchHomeworkFromLecture(lec, setSt);
        if (!res.items.length) { setSt(res.error || 'No homework detected.'); return; }
        st.fetchingHw = false;
        paintModules();
        M.notify?.(`Fetched ${res.items.length} HW item(s) from ${lec.topic || 'lecture'}.`);
        return;
      }
      const sEl = f.querySelector('[data-mod-status]');
      if (f.dataset.modf === 'add') {
        if (sEl) sEl.textContent = 'Saving…';
        const res = await addModulesFromForm({
          subj: f.subj.value,
          kind: f.kind.value,
          ch: f.ch.value,
          title: f.title.value,
          hw: f.hw.value,
          page: f.page.value,
          splitEach: !!(f.splitEach && f.splitEach.checked),
          keepSubj: true,
          files: f.files ? f.files.files : [],
          onStatus: t => { if (sEl) sEl.textContent = t; }
        });
        if (!res.created.length) {
          if (sEl) sEl.textContent = res.errors.join('; ') || 'Could not save.';
          return;
        }
        st.adding = false;
        st.q = modalState.q = '';
        searchInp.value = '';
        paintModules();
        M.notify?.(`Saved & indexed ${res.created.length} module${res.created.length === 1 ? '' : 's'}.`);
        return;
      }
      if (f.dataset.modf === 'edit') {
        const mod = updateModule(f.dataset.v, {
          subj: f.subj.value,
          kind: f.kind.value,
          ch: f.ch.value,
          title: f.title.value,
          hw: f.hw.value,
          page: f.page.value
        });
        st.editId = '';
        paintModules();
        if (mod && st.viewId === mod.id) renderOpenViewer();
        if (mod) M.notify?.(`Updated "${mod.title}".`);
      }
    });

    applyTab(st.tab);
    return box;
  }

  if (typeof M.lecPicker === 'function' && !M.lecPicker.__modScrollWrapped) {
    const origLecPicker = M.lecPicker;
    const wrapped = function (opt = {}) {
      const box = origLecPicker.call(M, opt);
      try { enhanceLecPickerDialog(box, opt); } catch (e) { console.error('[module-scroll:modal]', e); }
      return box;
    };
    wrapped.__modScrollWrapped = true;
    M.lecPicker = wrapped;
  }

  // ---- 2) Enhance Active Session Notes Card (window.__kgMountSessionNotes -> #hb-session-card) ----
  function enhanceSessionNotes(active) {
    if (typeof document === 'undefined' || !active) return;
    const host = document.getElementById('hb-session-card');
    if (!host) return;
    const lecBox = host.querySelector('.kg-ss-lec');
    if (!lecBox) return;
    if (lecBox.dataset.modMounted) {
      lecBox.__modSync?.();
      return;
    }
    lecBox.dataset.modMounted = '1';
    injectStyles();

    const noteSection = lecBox.parentElement;
    const head = lecBox.querySelector('.kg-ss-head');
    const headTitle = head && head.querySelector('b');
    const headCount = head && head.querySelector('[data-focus-count]');
    const lecSearch = lecBox.querySelector('[data-focus-search]');
    const lecChips = lecBox.querySelector('.kg-ss-chips');
    const lecList = lecBox.querySelector('[data-focus-list]');
    const lecUploadDiv = noteSection && noteSection.firstElementChild && noteSection.firstElementChild.querySelector('[data-new-upload]') ? noteSection.firstElementChild : null;
    const lecFileLabel = noteSection && noteSection.querySelector('[data-focus-file]')?.closest('label');
    const lecView = noteSection && noteSection.querySelector('[data-focus-view]');

    const tabRow = document.createElement('div');
    tabRow.className = 'kg-ss-modtabs';
    tabRow.setAttribute('role', 'tablist');
    tabRow.innerHTML = `<button type="button" role="tab" data-ss-tab="lectures" aria-selected="true">📜 Lectures</button>
      <button type="button" role="tab" data-ss-tab="modules" aria-selected="false">📘 Modules &amp; Races</button>`;
    if (head) head.after(tabRow); else lecBox.prepend(tabRow);

    const modPane = document.createElement('div');
    modPane.className = 'kg-ss-modpane';
    modPane.hidden = true;
    modPane.innerHTML = `
      <form class="kg-ss-search" data-ss-msearch role="search"><input type="search" data-ss-mfind placeholder="Search modules, races, chapters, or HW…" aria-label="Search modules" autocomplete="off"></form>
      <div class="kg-ss-chips" data-ss-mchips role="group" aria-label="Subject"></div>
      <div class="kg-ss-chips" data-ss-mkchips role="group" aria-label="Type"></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 6px">
        <button type="button" style="border:1px dashed rgba(217,188,121,.55);background:none;color:#e9d39f;border-radius:8px;padding:4px 10px;font:700 12px inherit;cursor:pointer" data-ss-madd>+ Upload Module / Race</button>
        <button type="button" style="border:1px dashed rgba(143,227,176,.55);background:none;color:#b7f5cf;border-radius:8px;padding:4px 10px;font:700 12px inherit;cursor:pointer" data-ss-mfetch>✨ Fetch HW from Lecture PDF</button>
      </div>
      <div data-ss-mhwbox></div>
      <div data-ss-maddbox></div>
      <ul class="kg-ss-list" data-ss-mlist role="list"></ul>`;
    lecBox.append(modPane);

    const modView = document.createElement('div');
    modView.className = 'kg-ss-modview';
    modView.hidden = true;
    modView.innerHTML = `
      <div class="kg-ss-modbar" data-ss-mbar hidden></div>
      <label data-ss-mfilewrap style="display:none">Module PDF<select data-ss-mfile style="width:100%;margin:6px 0"></select></label>
      <div data-ss-mviewer aria-live="polite"></div>`;
    lecBox.after(modView);

    const defSubj = SUBJS.includes(active.subject) ? active.subject : '';
    const ss = { tab: 'lectures', subj: defSubj, kind: '', q: '', pickId: '', pickPage: 0, adding: false, req: 0, records: [] };
    const mFind = modPane.querySelector('[data-ss-mfind]');
    const mChips = modPane.querySelector('[data-ss-mchips]');
    const mKChips = modPane.querySelector('[data-ss-mkchips]');
    const mHwBox = modPane.querySelector('[data-ss-mhwbox]');
    const mAddBox = modPane.querySelector('[data-ss-maddbox]');
    const mList = modPane.querySelector('[data-ss-mlist]');
    const mBar = modView.querySelector('[data-ss-mbar]');
    const mFileWrap = modView.querySelector('[data-ss-mfilewrap]');
    const mFileSel = modView.querySelector('[data-ss-mfile]');
    const mViewerEl = modView.querySelector('[data-ss-mviewer]');
    const viewer = makeViewerBox();

    function updateTabs() {
      const cnt = ensureStore().length;
      const bLec = tabRow.querySelector('[data-ss-tab="lectures"]');
      const bMod = tabRow.querySelector('[data-ss-tab="modules"]');
      if (bLec) bLec.setAttribute('aria-selected', String(ss.tab === 'lectures'));
      if (bMod) { bMod.textContent = `📘 Modules & Races (${cnt})`; bMod.setAttribute('aria-selected', String(ss.tab === 'modules')); }
    }

    function paintList() {
      updateTabs();
      const all = ensureStore();
      if (!ss.pickId && all.length) {
        const pref = all.find(m => m.subj === active.subject) || all[0];
        ss.pickId = pref ? pref.id : '';
      }
      const sCounts = {};
      for (const m of all) sCounts[m.subj] = (sCounts[m.subj] || 0) + 1;
      mChips.innerHTML = ['', ...SUBJS].map(s =>
        `<button type="button" data-ss-msubj="${s}" aria-pressed="${ss.subj === s}">${s || 'All'} <small>${s ? (sCounts[s] || 0) : all.length}</small></button>`
      ).join('');
      const subjPool = all.filter(m => !ss.subj || m.subj === ss.subj);
      const kCounts = {};
      for (const m of subjPool) { const k = m.kind || 'Module'; kCounts[k] = (kCounts[k] || 0) + 1; }
      mKChips.innerHTML = ['', 'Module', 'Race', 'Sheet', 'DPP'].map(k =>
        `<button type="button" data-ss-mkind="${k}" aria-pressed="${ss.kind === k}">${k || 'All'}${k && kCounts[k] ? ' <small>' + kCounts[k] + '</small>' : ''}</button>`
      ).join('');

      mHwBox.innerHTML = renderHwPackCardHTML(ensureHwStore(), true);

      const found = searchModules(all, ss.q, ss.subj, ss.kind);
      if (ss.tab === 'modules' && headCount) {
        headCount.textContent = ss.q ? `${found.length} of ${subjPool.length} match` : `${found.length} module${found.length === 1 ? '' : 's'}`;
      }
      mList.innerHTML = found.length ? found.map(m => {
        const cur = m.id === ss.pickId, nf = (m.files || []).length;
        const badge = KIND_BADGE[m.kind || 'Module'] || 'MOD';
        return `<li class="kg-ss-row${cur ? ' cur' : ''}">
          <button type="button" class="kg-ss-main" data-ss-mpick="${esc(m.id)}" aria-pressed="${cur}">
            <span class="kg-ss-no" style="background:rgba(143,227,176,.16);color:#9de8bc">${esc(badge)}</span>
            <span class="kg-ss-t">
              <b>${esc(m.title)}</b>
              <small>${esc(m.subj)}${m.ch ? ' · ' + esc(chTitle(m.ch)) : ''} · ${nf ? nf + ' file' + (nf === 1 ? '' : 's') : 'no PDF'}${m.hw ? ' · 📌 ' + esc(m.hw.slice(0, 60)) : ''}</small>
            </span>
          </button>
          <span class="kg-ss-btns"><button type="button" class="kg-ss-use" data-ss-mpick="${esc(m.id)}">${cur ? 'In use' : 'Use'}</button></span>
        </li>`;
      }).join('') : `<li class="kg-ss-none">${all.length ? 'No module matches your search.' : 'No modules saved yet. Tap "+ Upload Module / Race" above.'}</li>`;

      mAddBox.innerHTML = ss.adding ? `<form class="kg-ss-modupload" data-ss-maddform>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <select name="subj" style="flex:1 1 110px" aria-label="Subject">${SUBJS.map(s => `<option ${s === (ss.subj || active.subject || 'Maths') ? 'selected' : ''}>${s}</option>`).join('')}</select>
          <select name="kind" style="flex:1 1 100px" aria-label="Type">${KINDS.map(k => `<option ${k === (ss.kind || 'Module') ? 'selected' : ''}>${k}</option>`).join('')}</select>
        </div>
        <input name="title" maxlength="120" placeholder="Title (optional — auto-named from PDF)" aria-label="Module title">
        <input name="hw" maxlength="600" placeholder="Homework note (optional), e.g. Ex O-1 Q1–20" aria-label="Homework note">
        <input type="file" name="files" accept="application/pdf,.pdf,text/html,.html,.htm,image/*" multiple aria-label="Module PDF files">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <button type="submit" class="kg-ss-use" style="border-radius:999px;padding:4px 12px;font:700 12px inherit;cursor:pointer">Upload &amp; Open</button>
          <button type="button" data-ss-maddclose style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:4px 10px;font:700 12px inherit;cursor:pointer">Cancel</button>
          <small data-ss-mstatus role="status"></small>
        </div>
      </form>` : '';
    }

    async function loadSelectedModule() {
      const token = ++ss.req;
      const mod = ensureStore().find(x => x && x.id === ss.pickId);
      if (!mod) {
        mBar.hidden = true;
        mFileWrap.style.display = 'none';
        mViewerEl.innerHTML = '<p class="kl-small">Pick a module above or upload a PDF to view it right here while your timer runs.</p>';
        return;
      }
      const keyPage = (mod.index && mod.index.answerKeyPage) || 0;
      mBar.hidden = false;
      mBar.innerHTML = `<div style="display:flex;gap:6px;justify-content:space-between;align-items:center;flex-wrap:wrap">
          <b style="font-size:13px">📘 ${esc(mod.title)}${ss.pickPage ? ' · p.' + ss.pickPage : ''}</b>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${keyPage ? `<button type="button" data-ss-mkey="${keyPage}" style="border:1px solid rgba(143,227,176,.5);background:none;color:#b7f5cf;border-radius:999px;padding:3px 9px;font:700 11.5px inherit;cursor:pointer">🔑 Key p.${keyPage}</button>` : ''}
            <button type="button" data-ss-mattach="${esc(mod.id)}" style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:3px 9px;font:700 11.5px inherit;cursor:pointer">📎 Attach PDF</button>
            <button type="button" data-ss-mpushhw="${esc(mod.id)}" style="border:1px solid rgba(239,230,211,.25);background:none;color:inherit;border-radius:999px;padding:3px 9px;font:700 11.5px inherit;cursor:pointer">+ Today's HW</button>
          </div>
        </div>
        <form data-ss-mhwform="${esc(mod.id)}" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <input name="hw" value="${esc(mod.hw || '')}" maxlength="600" placeholder="📌 Teacher homework note (e.g. Ex O-1 Q1–25)" style="flex:1 1 180px">
          <input name="page" value="${esc(mod.page || '')}" maxlength="40" placeholder="p. 14" style="width:70px;flex:0 0 70px">
          <button type="submit" style="border:1px solid #d9bc79;background:#d9bc79;color:#1b1b17;border-radius:8px;padding:5px 10px;font:700 12px inherit;cursor:pointer">Save HW</button>
          <small data-ss-mhwst role="status"></small>
        </form>`;

      const fids = mod.files || [];
      if (!fids.length) {
        mFileWrap.style.display = 'none';
        mViewerEl.innerHTML = '<p class="kl-small">No PDF attached yet. Click <b>📎 Attach PDF</b> above to add one.</p>';
        return;
      }
      mViewerEl.innerHTML = '<p class="kl-small">Loading module PDF…</p>';
      const recs = await Promise.all(fids.map(async fid => ({ fid, rec: M.notesFile?.get ? await M.notesFile.get(fid) : null })));
      if (token !== ss.req) return;
      ss.records = recs;
      mFileWrap.style.display = recs.length > 1 ? 'block' : 'none';
      mFileSel.innerHTML = recs.map((x, i) => `<option value="${i}">${esc(x.rec?.name || 'Attachment ' + (i + 1))}</option>`).join('');
      await viewer.renderRecord(mViewerEl, recs[0] && recs[0].rec, { title: mod.title, height: '65vh', page: ss.pickPage });
    }

    function applySessionTab(tabName) {
      ss.tab = tabName === 'modules' ? 'modules' : 'lectures';
      const isMod = ss.tab === 'modules';
      if (headTitle) headTitle.textContent = isMod ? '📘 Modules & Races' : '📜 Lecture scroll';
      if (!isMod && headCount?.dataset.lectureCount) headCount.textContent = headCount.dataset.lectureCount;
      if (lecSearch) lecSearch.hidden = isMod;
      if (lecChips) lecChips.hidden = isMod;
      if (lecList) lecList.hidden = isMod;
      if (lecUploadDiv) lecUploadDiv.hidden = isMod;
      if (lecFileLabel) lecFileLabel.hidden = isMod;
      if (lecView) lecView.hidden = isMod;
      modPane.hidden = !isMod;
      modView.hidden = !isMod;
      updateTabs();
      if (isMod) {
        paintList();
        if (!mViewerEl.querySelector('.kg-pdfview') || !ss.records.length) loadSelectedModule();
      }
    }

    tabRow.addEventListener('click', ev => {
      const b = ev.target.closest('[data-ss-tab]');
      if (!b) return;
      applySessionTab(b.dataset.ssTab);
    });
    modPane.querySelector('[data-ss-msearch]').addEventListener('submit', ev => ev.preventDefault());
    mFind.addEventListener('input', () => { ss.q = mFind.value.trim(); paintList(); });
    mChips.addEventListener('click', ev => {
      const b = ev.target.closest('[data-ss-msubj]');
      if (!b) return;
      ss.subj = b.dataset.ssMsubj;
      paintList();
    });
    mKChips.addEventListener('click', ev => {
      const b = ev.target.closest('[data-ss-mkind]');
      if (!b) return;
      ss.kind = b.dataset.ssMkind;
      paintList();
    });
    modPane.addEventListener('change', ev => {
      const cb = ev.target.closest('[data-mod="hwtoggle"]');
      if (!cb) return;
      const pack = ensureHwStore().find(p => p && p.id === cb.dataset.pack);
      const it = pack && pack.items.find(x => x && x.id === cb.dataset.v);
      if (it) { it.done = !!cb.checked; M.save?.(); paintList(); }
    });
    modPane.addEventListener('click', async ev => {
      if (ev.target.closest('[data-ss-madd]')) { ss.adding = !ss.adding; paintList(); return; }
      if (ev.target.closest('[data-ss-maddclose]')) { ss.adding = false; paintList(); return; }
      if (ev.target.closest('[data-ss-mfetch]')) { M.lecPicker?.({ tab: 'modules', fetchHw: true, subj: ss.subj || active.subject }); return; }
      const hwBtn = ev.target.closest('[data-mod]');
      if (hwBtn && hwBtn.dataset.mod !== 'hwtoggle') {
        const act = hwBtn.dataset.mod;
        if (act === 'hwopen') {
          ss.pickId = hwBtn.dataset.v;
          ss.pickPage = Number(hwBtn.dataset.page) || 1;
          paintList();
          await loadSelectedModule();
          return;
        }
        if (act === 'hwpushall') {
          const pack = ensureHwStore().find(p => p && p.id === hwBtn.dataset.v);
          if (pack) pushHomeworkToDesk({ subj: pack.subj, title: pack.lecTitle }, `${pack.lecTitle} HW: ${pack.items.filter(x => !x.done).map(x => x.raw).join('; ')}`);
          return;
        }
        if (act === 'hwclear') {
          L().moduleHw = ensureHwStore().filter(p => p && p.id !== hwBtn.dataset.v);
          M.save?.();
          paintList();
          return;
        }
      }
      const pick = ev.target.closest('[data-ss-mpick]');
      if (pick) {
        const id = pick.dataset.ssMpick;
        if (!id) return;
        ss.pickId = id;
        ss.pickPage = 0;
        paintList();
        loadSelectedModule();
      }
    });
    modPane.addEventListener('submit', async ev => {
      const f = ev.target;
      if (!f || !f.matches('[data-ss-maddform]')) return;
      ev.preventDefault();
      const sEl = f.querySelector('[data-ss-mstatus]');
      if (sEl) sEl.textContent = 'Saving…';
      const res = await addModulesFromForm({
        subj: f.subj.value,
        kind: f.kind.value,
        title: f.title.value,
        hw: f.hw.value,
        keepSubj: true,
        files: f.files ? f.files.files : [],
        onStatus: t => { if (sEl) sEl.textContent = t; }
      });
      if (!res.created.length) {
        if (sEl) sEl.textContent = res.errors.join('; ') || 'Enter a title or pick a PDF.';
        return;
      }
      ss.adding = false;
      ss.pickId = res.created[0].id;
      ss.pickPage = 0;
      paintList();
      await loadSelectedModule();
    });
    mFileSel.addEventListener('change', () => {
      const idx = Number(mFileSel.value) || 0;
      const mod = ensureStore().find(x => x && x.id === ss.pickId);
      const hit = ss.records[idx];
      viewer.renderRecord(mViewerEl, hit && hit.rec, { title: mod ? mod.title : 'Module PDF', height: '65vh', page: ss.pickPage });
    });
    modView.addEventListener('click', async ev => {
      const keyBtn = ev.target.closest('[data-ss-mkey]');
      if (keyBtn) {
        ss.pickPage = Number(keyBtn.dataset.ssMkey) || 1;
        await loadSelectedModule();
        return;
      }
      const att = ev.target.closest('[data-ss-mattach]');
      if (att) {
        const mod = ensureStore().find(x => x && x.id === att.dataset.ssMattach);
        if (!mod) return;
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = 'application/pdf,.pdf,text/html,.html,.htm,image/*';
        inp.multiple = true;
        inp.addEventListener('change', async () => {
          if (!inp.files || !inp.files.length) return;
          await saveFilesToModule(mod, inp.files);
          mod.updatedAt = Date.now();
          M.save?.();
          await indexModulePdf(mod);
          refreshAllHwMatches();
          paintList();
          await loadSelectedModule();
        });
        inp.click();
        return;
      }
      const hwBtn = ev.target.closest('[data-ss-mpushhw]');
      if (hwBtn) {
        const mod = ensureStore().find(x => x && x.id === hwBtn.dataset.ssMpushhw);
        const r = pushHomeworkToDesk(mod);
        const stEl = modView.querySelector('[data-ss-mhwst]');
        if (stEl) stEl.textContent = r.ok ? '✓ Added to Today HW' : r.msg;
      }
    });
    modView.addEventListener('submit', ev => {
      const f = ev.target;
      if (!f || !f.matches('[data-ss-mhwform]')) return;
      ev.preventDefault();
      const mod = updateModule(f.dataset.ssMhwform, { hw: f.hw.value, page: f.page.value });
      const stEl = f.querySelector('[data-ss-mhwst]');
      if (stEl) stEl.textContent = mod ? '✓ Saved' : '';
      paintList();
    });

    lecBox.__modSync = () => {
      if (tabRow.querySelector('[data-ss-hwtab][aria-selected="true"]')) return;
      updateTabs();
      if (ss.tab === 'modules') paintList();
    };
    updateTabs();
  }

  if (typeof window.__kgMountSessionNotes === 'function' && !window.__kgMountSessionNotes.__modWrapped) {
    const origMount = window.__kgMountSessionNotes;
    const wrappedMount = function (active, keepScroll, keepListY) {
      const res = origMount.call(this, active, keepScroll, keepListY);
      try { if (active) enhanceSessionNotes(active); } catch (e) { console.error('[module-scroll:session]', e); }
      return res;
    };
    wrappedMount.__modWrapped = true;
    window.__kgMountSessionNotes = wrappedMount;
  }

  // ---- 3) Quick-open buttons in Study > Notes & Study > Saved notes ----
  M.ACTIONS = M.ACTIONS || {};
  M.ACTIONS.kgmodscroll = () => M.lecPicker?.({ tab: 'modules' });
  M.ACTIONS.kgmodfetchhw = () => M.lecPicker?.({ tab: 'modules', fetchHw: true });

  function addQuickBtn(html) {
    const cnt = ensureStore().length;
    const btn = `<button type="button" data-a="kgmodscroll">📘 Modules &amp; Races${cnt ? ' (' + cnt + ')' : ''}</button>`;
    if (!html || html.includes('data-a="kgmodscroll"')) return html;
    return html.replace(/(<button[^>]*data-a="kglecscroll"[^>]*>[\s\S]*?<\/button>)/, '$1' + btn);
  }
  if (M.PANELS && typeof M.PANELS.notes === 'function' && !M.PANELS.notes.__modBtn) {
    const orig = M.PANELS.notes;
    M.PANELS.notes = () => addQuickBtn(orig());
    M.PANELS.notes.__modBtn = true;
  }
  if (M.PANELS && typeof M.PANELS.savednotes === 'function' && !M.PANELS.savednotes.__modBtn) {
    const orig = M.PANELS.savednotes;
    M.PANELS.savednotes = () => addQuickBtn(orig());
    M.PANELS.savednotes.__modBtn = true;
  }

  window.KgModuleScroll = {
    SUBJS,
    KINDS,
    ensureStore,
    ensureHwStore,
    guessMeta,
    normalizeSection,
    expandQList,
    formatQList,
    parseHomeworkText,
    indexModulePages,
    matchHomeworkToModules,
    fallbackBankQuestions,
    fetchHomeworkFromLecture,
    createHomeworkPackFromText,
    refreshAllHwMatches,
    searchModules,
    addModulesFromForm,
    updateModule,
    deleteModule,
    pushHomeworkToDesk,
    open: (opts = {}) => M.lecPicker?.(Object.assign({ tab: 'modules' }, opts))
  };
})();
