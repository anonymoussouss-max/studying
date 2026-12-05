// Gu bestiary art (6 Dec 2026): 105 egg + creature cut-outs, one pair per Gu, keyed by stable id. Looks only.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const grab = id => { const t = `<script id="${id}">`, a = html.indexOf(t); return html.slice(a + t.length, html.indexOf('</script>', a)); };
const w = { KgCourseGuArt: {} }; vm.runInNewContext(grab('kg-gu-pix'), { window: w, document: { addEventListener() {} }, Set, String, Math, Number, Date });
const P = w.KgGuPix;
const gw = {}; vm.runInNewContext(grab('kg-gu-art-script'), { window: gw });
const line = html.split('\n').find(l => l.startsWith('window.KgCourseGuArt = '));
const CART = JSON.parse(line.slice('window.KgCourseGuArt = '.length).replace(/;$/, ''));
const webp = f => { const b = fs.readFileSync(f); return b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP' && /VP8X/.test(b.slice(12, 16).toString()) && (b[20] & 0x10) !== 0; };

test('every Gu has exactly one egg and one creature with alpha: 55 chapter + 49 course + 1 Immortal = 105', () => {
  const chap = Object.keys(gw.KgGuArt.ART).concat('m11:Basic Mathematics').map(k => P.slugOf('chapter', k));
  const course = Object.keys(CART).map(id => P.slugOf('course', id)), all = chap.concat(course, 'immortal');
  assert.strictEqual(chap.length, 55); assert.strictEqual(course.length, 49); assert.strictEqual(new Set(all).size, 105);
  for (const k of chap.concat('immortal')) assert.ok(P.SLUGS.has(k), k + ' is in the manifest');
  assert.strictEqual(P.SLUGS.size, 56);
  for (const part of ['egg', 'creature']) {
    const files = fs.readdirSync(path.join(root, 'gu', part)).filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5)).sort();
    assert.deepStrictEqual(files, all.slice().sort(), part + ': no missing, extra or doubled files');
    for (const f of files) assert.ok(webp(path.join(root, 'gu', part, f + '.webp')), `${part}/${f}.webp is webp with an alpha channel`);
  }
});
test('stages are layers only: unearned art is the egg, never the creature; retained carries the seal', () => {
  const box = { slug: 'm11-sets', x: 0, y: 0, w: 100, h: 80 };
  for (const stage of ['dormant', 'egg']) { const s = P.art(Object.assign({ stage, p: .5 }, box)); assert.match(s, /gu\/egg\/m11-sets\.webp/); assert.doesNotMatch(s, /creature/); }
  assert.match(P.art(Object.assign({ stage: 'egg', p: .4 }, box)), /stroke-dasharray="0\.4 1"/, 'cracks follow lecture progress');
  assert.match(P.art(Object.assign({ stage: 'learning', marks: .5 }, box)), /kgp-enso[^>]*stroke-dasharray="50 100"/);
  assert.doesNotMatch(P.art(Object.assign({ stage: 'proof' }, box)), /kgp-seal/);
  assert.match(P.art(Object.assign({ stage: 'retained' }, box)), /kgp-seal[\s\S]*固/);
  const h = P.hatch({ slug: 'm11-sets', vb: '0 0 160 120' });
  assert.match(h, /kgp-anim/); assert.strictEqual((h.match(/class="kgp-f /g) || []).length, 3, 'three still panels for reduced motion');
  assert.ok(!/setItem|localStorage/.test(grab('kg-gu-pix')), 'never touches saved data');
  assert.match(html, /@media \(prefers-reduced-motion:reduce\)\{\.kgp-anim\{display:none!important\}\.kgp-strip\{display:grid\}/);
});
