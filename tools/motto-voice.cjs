// Makes the narrator's audio for the 160 Path Beyond Light quotes, once: motto-voice/001.mp3 … 160.mp3.
// Voice: the Fish Audio public "Fang Yuan" TTS voice (reference_id below), model s3-pro-free (personal use).
// The key is read from the FISH_API_KEY environment variable and is never printed or written anywhere.
// Run:  node tools/motto-voice.cjs            (skips files that already exist; add --force to remake them)
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'motto-voice');
const VOICE = 'e0d7279559794041979dcd8d4409d713', MODEL = process.env.FISH_MODEL || 's3-pro-free', SPEED = 0.84; // slower, more like the edits (7 Dec 2026)
const key = process.env.FISH_API_KEY;
if (!key) { console.error('Set FISH_API_KEY first (your Fish Audio API key).'); process.exit(1); }
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const src = /<script id="kg-motto-script">([\s\S]*?)<\/script>/.exec(html)[1], w = {};
vm.runInNewContext(src, { window: w, Math, JSON, Array, Date, Object, Number, Set, String });
const Q = w.KgMotto.QUOTES, force = process.argv.includes('--force');
fs.mkdirSync(OUT, { recursive: true });
const file = i => path.join(OUT, String(i + 1).padStart(3, '0') + '.mp3');
async function one(i) {
  for (let tries = 0; tries < 5; tries++) {
    const r = await fetch('https://api.fish.audio/v1/tts', { method: 'POST',
      headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json', model: MODEL },
      body: JSON.stringify({ text: Q[i], reference_id: VOICE, format: 'mp3', mp3_bitrate: 64, normalize: true, latency: 'normal', prosody: { speed: SPEED, volume: 0 } }) });
    if (r.ok) { const b = Buffer.from(await r.arrayBuffer()); if (b.length < 2000) throw new Error('quote ' + (i + 1) + ': audio too short'); fs.writeFileSync(file(i), b); return b.length; }
    if (r.status === 429 || r.status >= 500) { await new Promise(res => setTimeout(res, 2000 * 2 ** tries)); continue; }
    const t = await r.text().catch(() => ''); throw new Error('quote ' + (i + 1) + ': HTTP ' + r.status + ' ' + t.slice(0, 200));
  }
  throw new Error('quote ' + (i + 1) + ': gave up after retries');
}
(async () => {
  const todo = Q.map((_, i) => i).filter(i => force || !fs.existsSync(file(i)));
  console.log(Q.length + ' quotes, ' + todo.length + ' to make');
  let n = 0, bytes = 0; const work = async () => { while (todo.length) { const i = todo.shift(); bytes += await one(i); n++; if (n % 10 === 0) console.log(n + ' done'); } };
  await Promise.all([work(), work()]); // two at a time, inside the pay-as-you-go limit of five
  console.log('made ' + n + ' files, ' + Math.round(bytes / 1024) + ' KB');
})().catch(e => { console.error(e.message); process.exit(1); });
