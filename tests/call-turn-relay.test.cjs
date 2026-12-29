// Built-in WebRTC TURN Relay + Overnight Sleep VC Engine for Our Little Universe Calls (universe/wheel-engine.js):
// Verifies Metered TURN iceServers configuration (UDP/TCP/TLS ports 80 & 443), /api/turn browser fetch fallback,
// RTCPeerConnection TURN injection & relay-only failover, non-zero PCM background audio keep-alive WAV,
// and EventSource 'view' shield that prevents locked-phone 60s SSE timeouts (why:'left') from dropping a live sleep call.
const test = require('node:test'), assert = require('node:assert/strict');
const WE = require('../universe/wheel-engine.js');

test('DEFAULT_TURN, mergeIceConfig, and makeKeepAliveWavBytes produce valid TURN servers and non-zero PCM dither WAV', () => {
  assert.ok(Array.isArray(WE.DEFAULT_TURN) && WE.DEFAULT_TURN.length === 2);
  const allUrls = WE.DEFAULT_TURN.flatMap(s => s.urls);
  assert.ok(allUrls.includes('turn:standard.relay.metered.ca:80'));
  assert.ok(allUrls.includes('turn:standard.relay.metered.ca:80?transport=tcp'));
  assert.ok(allUrls.includes('turns:standard.relay.metered.ca:443?transport=tcp'));
  assert.ok(allUrls.includes('turns:global.relay.metered.ca:443?transport=tcp'));

  const cfg = WE.mergeIceConfig({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] }, false);
  assert.equal(cfg.iceServers.length, 3);
  assert.equal(cfg.iceCandidatePoolSize, 1);
  assert.equal(cfg.iceTransportPolicy, undefined);

  const forcedCfg = WE.mergeIceConfig(cfg, true);
  assert.equal(forcedCfg.iceServers.length, 3, 'does not duplicate TURN entries on re-merge');
  assert.equal(forcedCfg.iceTransportPolicy, 'relay');

  const wav = WE.makeKeepAliveWavBytes();
  assert.equal(wav.length, 8044, '0.5s 8kHz 16-bit mono WAV is 8044 bytes');
  assert.equal(String.fromCharCode(wav[0], wav[1], wav[2], wav[3]), 'RIFF');
  assert.equal(String.fromCharCode(wav[8], wav[9], wav[10], wav[11]), 'WAVE');
  const dv = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  assert.equal(dv.getInt16(44, true), 1);
  assert.equal(dv.getInt16(46, true), -1);
});

test('installBrowserTurnRelay shields live sleep calls from locked-phone 60s SSE timeouts (why:left) while allowing real hangups', async () => {
  const store = {};
  let wakeLocks = 0;

  class FakePC {
    constructor(cfg) {
      this.cfg = Object.assign({}, cfg);
      this.connectionState = 'new';
      this.signalingState = 'stable';
      this.listeners = {};
    }
    setConfiguration(c) { this.cfg = Object.assign({}, c); }
    restartIce() { this.restarted = true; }
    close() {
      this.signalingState = 'closed';
      this.connectionState = 'closed';
      this.emit('connectionstatechange');
    }
    addEventListener(k, fn) { (this.listeners[k] = this.listeners[k] || []).push(fn); }
    emit(k, ev) { for (const fn of (this.listeners[k] || [])) fn(ev); }
  }

  class FakeEventSource {
    constructor(url) {
      this.url = url;
      this.readyState = 1;
      this.listeners = {};
    }
    addEventListener(k, fn) { (this.listeners[k] = this.listeners[k] || []).push(fn); }
    emit(k, ev) { for (const fn of (this.listeners[k] || [])) fn(ev); }
    close() { this.readyState = 2; }
  }
  FakeEventSource.CONNECTING = 0;
  FakeEventSource.OPEN = 1;
  FakeEventSource.CLOSED = 2;

  const win = {
    localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = String(v); } },
    navigator: {
      wakeLock: {
        request: async () => {
          wakeLocks++;
          return { released: false, release() { this.released = true; }, addEventListener() {} };
        }
      }
    },
    fetch: async url => {
      if (String(url).includes('/api/turn')) return { ok: true, json: async () => ({ iceServers: [] }), clone() { return this; } };
      return { ok: true, json: async () => ({ ok: 1 }) };
    },
    RTCPeerConnection: FakePC,
    EventSource: FakeEventSource
  };

  WE.installBrowserTurnRelay(win);

  const es = new win.EventSource('https://room.example.workers.dev/api/events?t=tok');
  const seenViews = [];
  es.addEventListener('view', e => seenViews.push(JSON.parse(e.data)));

  // 1) Start a live WebRTC voice call
  const pc = new win.RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] });
  assert.equal(pc.cfg.iceServers.length, 3);
  pc.connectionState = 'connected';
  pc.emit('connectionstatechange');
  assert.ok(wakeLocks >= 1, 'requests Screen WakeLock when call starts');

  es.emit('view', {
    data: JSON.stringify({
      call: { id: 'c1', by: 'ayan', kind: 'voice', st: 'live', rev: 1 },
      here: { ayan: { here: true }, partner: { here: true } }
    })
  });
  assert.equal(seenViews.at(-1).call.st, 'live');

  // 2) Partner locks their phone screen -> 60s later server emits why:'left' (no endedBy), while WebRTC audio is still connected!
  es.emit('view', {
    data: JSON.stringify({
      call: { id: 'c1', by: 'ayan', kind: 'voice', st: 'ended', why: 'left' },
      here: { ayan: { here: true }, partner: { here: false } }
    })
  });
  assert.equal(seenViews.at(-1).call.st, 'live', 'shields live WebRTC sleep call from server why:left SSE timeout');
  assert.equal(seenViews.at(-1).here.partner.here, true, 'keeps partner presence indicator steady during live sleep call');

  // 3) If partner actually closes their WebRTC peer connection while server already said left, call ends cleanly
  pc.close();
  assert.equal(seenViews.at(-1).call.st, 'ended', 'flushes server ended view once WebRTC peer connection actually closes');

  // 4) Explicit hangup (endedBy set / why:'hung up') always passes straight through immediately even if PC hasn't closed yet
  const pc2 = new win.RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] });
  pc2.connectionState = 'connected';
  pc2.emit('connectionstatechange');
  es.emit('view', { data: JSON.stringify({ call: { id: 'c2', by: 'ayan', kind: 'voice', st: 'live', rev: 1 } }) });
  es.emit('view', { data: JSON.stringify({ call: { id: 'c2', by: 'ayan', kind: 'voice', st: 'ended', why: 'hung up', endedBy: 'partner' } }) });
  assert.equal(seenViews.at(-1).call.st, 'ended', 'explicit hangup passes through immediately');
  assert.equal(seenViews.at(-1).call.endedBy, 'partner');
  const count = seenViews.length;
  pc2.close();
  assert.equal(seenViews.length, count, 'closing after explicit hangup does not replay the end event');
});
