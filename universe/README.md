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

## What a deployed room still needs

The public page is served over HTTPS, so the server also has to be reachable over HTTPS. That needs one of:

- any small Node host, with `OLU_PUBLIC_URL` set to its address, `OLU_PAGE` set to the public `universe.html` address, `OLU_ORIGINS` set to the site origin, and its storage kept private;
- a tunnel from a machine that stays on.

Both need an account that this repository does not have. Until one exists, the room works as a local preview only: two browser profiles on one machine.

## Privacy

- The desk sends the room only the stable keys and stages of earned Gu. It never sends notes, chats, study records or settings.
- The room never reads or writes study data, and playing there awards nothing academic.
- Chat, letters, sealed answers and temporary round talk never go to an AI.
- Kaguya and Iroha use written lines only.
