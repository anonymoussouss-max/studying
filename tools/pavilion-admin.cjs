#!/usr/bin/env node
/* Invitations for the Cloudflare room. Needs OLU_URL (the workers.dev address) and OLU_ADMIN_KEY (the ADMIN_KEY secret).
   node tools/pavilion-admin.cjs invite ayan|partner     print a one-time link (valid 7 days)
   node tools/pavilion-admin.cjs invite either           one shared link that asks "Ayan or Claire?" (any number of devices, 30 days)
   node tools/pavilion-admin.cjs revoke ayan|partner     sign that person out everywhere and cancel their invitations */
'use strict';
const [cmd, role] = process.argv.slice(2), url = (process.env.OLU_URL || '').replace(/\/$/, ''), key = process.env.OLU_ADMIN_KEY || '';
if (!['invite', 'revoke'].includes(cmd) || !['ayan', 'partner', 'either'].includes(role) || !url || !key) { console.log('usage: set OLU_URL and OLU_ADMIN_KEY, then: invite|revoke ayan|partner|either'); process.exit(1); }
fetch(`${url}/api/admin/${cmd}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-admin-key': key }, body: JSON.stringify({ role }) })
  .then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) { console.error(j.err || r.status); process.exit(1); } console.log(cmd === 'invite' ? j.link : (role === 'either' ? 'Shared links cancelled' : 'Signed out everywhere: ' + role + ' (shared links cancelled too)')); })
  .catch(e => { console.error('Could not reach the room: ' + e.message); process.exit(1); });
