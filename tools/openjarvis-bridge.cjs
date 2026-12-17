'use strict';
/*
 * Local bridge between the Kaguya Desk page and OpenJarvis.
 *
 * The desk normally posts to its cloud backend. This bridge accepts the same
 * payload and forwards it to OpenJarvis's OpenAI-compatible server, so Kaguya
 * and Iroha can run on a local model.
 *
 * Run:
 *   node tools/openjarvis-bridge.cjs
 *   (OpenJarvis must be running: jarvis serve)
 *
 * Then in the desk: Settings -> Companions -> AI backend -> Local OpenJarvis.
 * The default bridge URL is http://localhost:8787/api/chat.
 */
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = Number(process.env.PORT || 8787);
const OPENJARVIS = (process.env.OPENJARVIS_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const MODEL = process.env.OPENJARVIS_MODEL || '';
const STATUS_FILE = path.join(os.homedir(), '.openjarvis', 'desk-status.json');
const RELAY_FILE = path.join(os.homedir(), '.openjarvis', 'relay.json');

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Private-Network': 'true',
};

const PERSONA = {
  kaguya: 'You are Kaguya, the study companion in Ayan\'s Kaguya Desk. You are warm, a little teasing, and you care about his study. You help him plan, focus, and keep going. Keep replies short and natural. Use the desk context when relevant.',
  iroha: 'You are Dr. Iroha Sakayori, the study companion in Ayan\'s Kaguya Desk. You are a calm, precise tutor. You help him understand problems, quiz him, and diagnose mistakes. Keep replies clear and natural. Use the desk context when relevant.',
};

function send(res, status, body) {
  const text = JSON.stringify(body);
  res.writeHead(status, Object.assign({ 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(text) }, CORS));
  res.end(text);
}

let cachedModel = MODEL;
async function modelName() {
  if (cachedModel) return cachedModel;
  const r = await fetch(OPENJARVIS + '/v1/models');
  if (!r.ok) throw new Error('OpenJarvis /v1/models returned HTTP ' + r.status);
  const j = await r.json();
  cachedModel = (j.data && j.data[0] && j.data[0].id) || 'qwen3:8b';
  return cachedModel;
}

function toOpenAI(body) {
  const character = String(body.character || 'iroha').toLowerCase();
  const messages = Array.isArray(body.messages) ? body.messages.map(m => ({ role: m.role, content: m.content })) : [];
  const system = PERSONA[character] || PERSONA.iroha;
  const context = body.context ? '\n\nDesk context (JSON): ' + JSON.stringify(body.context) : '';
  const out = [{ role: 'system', content: system + context }].concat(messages);
  const images = Array.isArray(body.images) ? body.images : body.image ? [body.image] : [];
  if (images.length) {
    const last = out[out.length - 1];
    if (last && last.role === 'user') {
      const parts = [{ type: 'text', text: String(last.content || '') }];
      for (const img of images) {
        if (!img || !img.data) continue;
        parts.push({ type: 'image_url', image_url: { url: 'data:' + (img.media_type || 'image/jpeg') + ';base64,' + img.data } });
      }
      last.content = parts;
    }
  }
  return out;
}

async function chat(body) {
  const model = await modelName();
  const messages = toOpenAI(body);
  const r = await fetch(OPENJARVIS + '/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: body.long ? 2048 : 1024,
      stream: false,
    }),
  });
  const text = await r.text();
  if (!r.ok) {
    let why = text.slice(0, 300);
    try { const j = JSON.parse(text); why = j.detail || j.error || why; } catch (e) {}
    const err = new Error(String(why || ('HTTP ' + r.status)));
    err.status = r.status;
    throw err;
  }
  const data = JSON.parse(text);
  const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (!reply) throw new Error('OpenJarvis returned no reply');
  return { reply: String(reply).trim(), provider: 'openjarvis', model };
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS);
    res.end();
    return;
  }
  if (req.method === 'GET' && req.url === '/health') {
    fetch(OPENJARVIS + '/health')
      .then(r => r.json().then(j => send(res, r.ok ? 200 : 503, { bridge: 'ok', openjarvis: j })))
      .catch(e => send(res, 503, { bridge: 'ok', openjarvis: 'unreachable', error: String(e.message || e) }));
    return;
  }
  if (req.method === 'POST' && req.url === '/api/status') {
    let raw = '';
    req.on('data', chunk => raw += chunk);
    req.on('end', () => {
      try {
        const status = JSON.parse(raw || '{}');
        fs.mkdirSync(path.dirname(STATUS_FILE), { recursive: true });
        fs.writeFileSync(STATUS_FILE, JSON.stringify(status));
        send(res, 200, { ok: true });
      } catch (e) { send(res, 400, { error: String(e.message || e) }); }
    });
    return;
  }
  if (req.method === 'GET' && req.url === '/api/status') {
    try { send(res, 200, fs.existsSync(STATUS_FILE) ? JSON.parse(fs.readFileSync(STATUS_FILE, 'utf8')) : {}); }
    catch (e) { send(res, 200, {}); }
    return;
  }
  if (req.method === 'GET' && req.url === '/api/relay') {
    try { send(res, 200, { messages: fs.existsSync(RELAY_FILE) ? JSON.parse(fs.readFileSync(RELAY_FILE, 'utf8')) : [] }); }
    catch (e) { send(res, 200, { messages: [] }); }
    return;
  }
  if (req.method === 'POST' && req.url === '/api/relay/clear') {
    try { if (fs.existsSync(RELAY_FILE)) fs.unlinkSync(RELAY_FILE); send(res, 200, { ok: true }); }
    catch (e) { send(res, 500, { error: String(e.message || e) }); }
    return;
  }
  if (req.method === 'POST' && req.url === '/api/chat') {
    let raw = '';
    req.on('data', chunk => { raw += chunk; if (raw.length > 20 * 1024 * 1024) req.destroy(); });
    req.on('end', async () => {
      try {
        const body = JSON.parse(raw || '{}');
        const out = await chat(body);
        send(res, 200, out);
      } catch (e) {
        const status = e && e.status ? e.status : 502;
        send(res, status, { error: String(e && e.message || e) });
      }
    });
    return;
  }
  send(res, 404, { error: 'not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('OpenJarvis bridge listening on http://127.0.0.1:' + PORT);
  console.log('Forwarding to ' + OPENJARVIS + ' (model: ' + (MODEL || 'first available') + ')');
  console.log('In the desk: Settings -> Companions -> AI backend -> Local OpenJarvis');
});
