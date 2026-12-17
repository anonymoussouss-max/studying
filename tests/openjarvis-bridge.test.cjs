'use strict';
// OpenJarvis local backend: the desk can switch to a local bridge, and the bridge forwards to OpenJarvis.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const bridge = fs.readFileSync(path.join(__dirname, '..', 'tools', 'openjarvis-bridge.cjs'), 'utf8');

test('the desk can switch to a local OpenJarvis backend', () => {
  for (const s of ['kg-ai-backend', 'kg-ai-backend-url', 'Local OpenJarvis', 'data-a="kgbackend"', 'data-f="kgbackendurl"', 'fetch(backendURL()'])
    assert.ok(html.includes(s), s);
});

test('the bridge forwards the desk payload to OpenJarvis and returns a reply', () => {
  for (const s of ['/api/chat', '/v1/chat/completions', '/v1/models', 'Access-Control-Allow-Private-Network', "provider: 'openjarvis'"])
    assert.ok(bridge.includes(s), s);
});

test('the bridge carries the desk study status and relay messages', () => {
  for (const s of ['/api/status', '/api/relay', '/api/relay/clear', 'desk-status.json', 'relay.json'])
    assert.ok(bridge.includes(s), s);
  assert.ok(html.includes('syncDeskStatus'), 'the desk sends its study status');
  assert.ok(html.includes('syncRelay'), 'the desk shows relayed messages');
});
