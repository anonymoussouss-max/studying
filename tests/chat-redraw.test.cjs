'use strict';
// The pavilion chat redraws on every server push. A picture used to be recreated empty on each redraw, so it
// blinked and the log jumped by its height; the message buttons also broke mid-word. These checks keep the log
// still: a fetched picture is drawn at once, its box is reserved, an unchanged conversation is not rebuilt, and
// the meta row wraps without breaking a label.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'universe.html'), 'utf8').replace(/\r\n/g, '\n');

test('a picture already fetched is drawn at once, with its box reserved', () => {
  assert.match(html, /const imgSrc = new Map\(\), imgSize = new Map\(\);/, 'the drawn pictures and their sizes are kept');
  const tag = /const imgTag = c => \{([\s\S]*?)\};/.exec(html);
  assert.ok(tag, 'the picture tag is built in one place');
  assert.ok(tag[1].includes('imgSrc.get(id)'), 'a fetched picture is drawn from the cache');
  assert.ok(tag[1].includes('src="${esc(src)}"'), 'the cached source goes straight into the tag');
  assert.ok(tag[1].includes('imgSize.get(id)'), 'the size is used to reserve the box');
  assert.ok(tag[1].includes('width="${sz.w}" height="${sz.h}"'), 'width and height are set before the picture loads');
  assert.ok(html.includes('+ (c.img ? imgTag(c) : \'\')'), 'the message body uses it');
});

test('loading a picture records its source and size, and never moves what you are reading', () => {
  const fn = /function loadImgs\(root\) \{([\s\S]*?)\n  \}/.exec(html);
  assert.ok(fn, 'loadImgs is on the page');
  assert.ok(fn[1].includes('imgSrc.set(id, src)'), 'the fetched source is remembered');
  assert.ok(fn[1].includes('imgSize.set(id, { w: el.naturalWidth, h: el.naturalHeight })'), 'the natural size is remembered');
  assert.ok(fn[1].includes('keepPlace(el)'), 'the reading position is kept after a load');
  const keep = /function keepPlace\(el\) \{([\s\S]*?)\n  \}/.exec(html);
  assert.ok(keep, 'keepPlace is on the page');
  assert.ok(keep[1].includes('lg.scrollTop = lg.scrollHeight'), 'at the bottom it stays at the bottom');
  assert.ok(keep[1].includes('lg.scrollTop += grew'), 'reading further up, a picture above does not push the lines');
});

test('an unchanged conversation is not rebuilt, so a heartbeat cannot make the log flicker', () => {
  const fn = /function renderChat\(\) \{([\s\S]*?)\n  \}/.exec(html);
  assert.ok(fn, 'renderChat is on the page');
  assert.ok(fn[1].includes('const sig = ['), 'the conversation is signed');
  assert.ok(fn[1].includes('if (sig === log.__sig)'), 'the same conversation is left alone');
  assert.ok(fn[1].includes('log.__sig = sig'), 'a rebuild records what it drew');
  assert.ok(fn[1].includes('log.__fromBottom = fromBottom'), 'the reading position is recorded for pictures that load later');
});

test('message buttons keep their label on one line and the row wraps instead', () => {
  assert.match(html, /\.msg \.meta\{[^}]*flex-wrap:wrap\}/, 'the meta row wraps');
  assert.match(html, /\.msg \.meta button\{[^}]*white-space:nowrap\}/, 'a button label never breaks mid-word');
});
