# Our Little Universe

This is the shared pavilion: `universe.html`, plus the rules in `universe/core.js` and the content in `universe/content.js`. You enter it from the quarters through **🌙 Moon window**.

## Why it needs a small server

GitHub Pages only serves files, so two browsers cannot share a room through it. `tools/pavilion-server.cjs` is a zero-dependency Node server. It:

- holds the two memberships, the room state and the keepsakes;
- checks every action through `core.js`;
- sends each person only what they are entitled to see.

Tokens and invitation codes are stored only as SHA-256 hashes, in a data file outside the repository (by default `~/.our-little-universe/room.json`).

## Running it

```
node tools/pavilion-server.cjs serve                  # PORT (8790), OLU_DATA, OLU_ORIGINS, OLU_PUBLIC_URL, OLU_PAGE
node tools/pavilion-server.cjs invite ayan            # prints a one-time link (7 days); open it on your device
node tools/pavilion-server.cjs invite partner         # her private way in; send it to her directly
node tools/pavilion-server.cjs revoke partner         # a lost phone: signs that person out everywhere, then invite again
```

Inside the room, **☰ → Make a device link** signs in another device for the same person.

## Free hosting on Cloudflare (recommended)

`worker/pavilion-worker.mjs` is the same room as a Cloudflare Worker with one Durable Object. It uses the same rules file and the same page. It runs on the free plan, needs no card, stays on so either person can visit alone, and is served over HTTPS at a `workers.dev` address.

Run these from the repository folder:

1. `npx wrangler login`: approve access in the browser window that opens.
2. `npx wrangler secret put ADMIN_KEY --config worker/wrangler.toml`: a long random phrase. It only makes invitations, so keep it to yourself.
3. `npx wrangler secret put OLU_ORIGINS --config worker/wrangler.toml`: your site's origin, for example `https://NAME.github.io`.
4. `npx wrangler secret put OLU_PAGE --config worker/wrangler.toml`: the full address of `universe.html` on your site.
5. `npx wrangler deploy --config worker/wrangler.toml`: this prints the room's `https://our-little-universe.<you>.workers.dev` address.
6. Make the invitations by setting `OLU_URL` to that address and `OLU_ADMIN_KEY` to the phrase, then run `node tools/pavilion-admin.cjs invite ayan` and `node tools/pavilion-admin.cjs invite partner`. Use `revoke` in place of `invite` for a lost phone.

While someone has the room open, the Durable Object counts as active. An evening for two is well inside the free daily allowance. Check the current limits on Cloudflare's pricing page if you're unsure.

## Other hosts

`tools/pavilion-server.cjs` also runs on any Node host that stays on and serves HTTPS. Set `OLU_PUBLIC_URL`, `OLU_PAGE` and `OLU_ORIGINS`, and keep its data file private.

## Privacy

- The desk sends the room only the stable keys and stages of earned Gu. It never sends notes, chats, study records or settings.
- The room never reads or writes study data, and playing there awards nothing academic.
- Chat, letters, sealed answers and temporary round talk never go to an AI.
- Kaguya and Iroha use written lines only.
- Music (♫ Music, `universe/music.js`) uses the official YouTube player (privacy-enhanced youtube-nocookie.com), so YouTube sees that this device loaded its player. The room stores only the provider name and the playlist id. The last playlist is remembered on the device that played it.
- YouTube plays full songs with no sign-in. A video whose owner blocks embedding is skipped or shows an error. Each person starts and stops music on their own device. "Play for both" counts down and then starts each device's player; a phone may still ask for one tap on Play.

## Simulating evenings

`node tools/simulate-universe.cjs [runs] [seed] [--browser] [--from=N] [--only=game,game]` plays whole evenings for two: every game through the rules, a dozen games over the real server with two live event streams (taps at the same moment, resends, refreshes, a restart from the data file), and with `--browser` the real page in two headless Chromium windows. It prints how often each game and move ran and every rule that broke. About 35 s a run with `--browser`; split a long sweep with `--from` (each batch gets its own port).
