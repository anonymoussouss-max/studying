// Built-in WebRTC TURN Relay & Auto-Relay Failover for Our Little Universe Calls (universe/wheel-engine.js):
// Verifies Metered TURN iceServers configuration (UDP/TCP/TLS ports 80 & 443), /api/turn browser fetch fallback,
// RTCPeerConnection TURN injection, and automatic iceTransportPolicy:'relay' failover on restartIce / failed calls.
const test = require('node:test'), assert = require('node:assert/strict');
const WE = require('../universe/wheel-engine.js');

test('DEFAULT_TURN and mergeIceConfig include Metered UDP, TCP, and TLS 443 relays without duplicates', () => {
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
});

test('installBrowserTurnRelay falls back when /api/turn is empty and promotes RTCPeerConnection to relay on restartIce', async () => {
  const created = [];
  const store = {};
  class FakePC {
    constructor(cfg) {
      this.cfg = Object.assign({}, cfg);
      this.connectionState = 'new';
      this.listeners = {};
      created.push(this);
    }
    setConfiguration(c) { this.cfg = Object.assign({}, c); }
    restartIce() { this.restarted = true; }
    addEventListener(k, fn) { (this.listeners[k] = this.listeners[k] || []).push(fn); }
  }

  const win = {
    localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = String(v); } },
    fetch: async url => {
      if (String(url).includes('/api/turn')) return { ok: true, json: async () => ({ iceServers: [] }), clone() { return this; } };
      return { ok: true, json: async () => ({ ok: 1 }) };
    },
    RTCPeerConnection: FakePC
  };

  WE.installBrowserTurnRelay(win);

  const turnRes = await win.fetch('https://room.example.workers.dev/api/turn');
  const turnJson = await turnRes.json();
  assert.equal(turnJson.iceServers.length, 2);

  const viewRes = await win.fetch('https://room.example.workers.dev/api/view');
  assert.deepEqual(await viewRes.json(), { ok: 1 });

  const pc1 = new win.RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] });
  assert.equal(pc1.cfg.iceServers.length, 3);
  assert.equal(pc1.cfg.iceTransportPolicy, undefined);

  pc1.restartIce();
  assert.equal(pc1.restarted, true);
  assert.equal(pc1.cfg.iceTransportPolicy, 'relay', 'restartIce promotes active connection to TURN relay-only');

  const pc2 = new win.RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] });
  assert.equal(pc2.cfg.iceTransportPolicy, 'relay', 'retry call within 3 minutes starts directly in TURN relay mode');
});
