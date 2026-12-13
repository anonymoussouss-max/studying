#!/usr/bin/env node
/* Makes the key pair for room alerts with the room closed (Web Push). Run once, then store both as worker secrets:
     node tools/make-vapid-keys.cjs
     npx wrangler secret put VAPID_PUBLIC  --config worker/wrangler.toml
     npx wrangler secret put VAPID_PRIVATE --config worker/wrangler.toml
     npx wrangler secret put VAPID_SUBJECT --config worker/wrangler.toml   (optional: mailto:you@… or your site address)
   Keep VAPID_PRIVATE secret. Changing the pair later means every phone has to turn alerts on again. */
const P = require('../universe/webpush.js');
P.makeKeys().then(k => { console.log('VAPID_PUBLIC=' + k.publicKey); console.log('VAPID_PRIVATE=' + k.privateKey); });
