// Music in Our Little Universe: which links become a player, and what the room stores and shares.
const test = require('node:test'), assert = require('node:assert/strict');
const M = require('../universe/music.js'), O = require('../universe/core.js');
const SP = '37i9dQZF1DXcBWIGoYBM5M', YT = 'PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG';

test('music links: Spotify and YouTube playlists are recognised, everything else gets a clear message', () => {
  assert.deepEqual(M.parse(`https://open.spotify.com/playlist/${SP}?si=abc123`), { provider: 'spotify', list: SP });
  assert.deepEqual(M.parse(`https://open.spotify.com/intl-de/playlist/${SP}`), { provider: 'spotify', list: SP });
  assert.deepEqual(M.parse(`spotify:playlist:${SP}`), { provider: 'spotify', list: SP });
  assert.deepEqual(M.parse(`open.spotify.com/playlist/${SP}`), { provider: 'spotify', list: SP });
  assert.deepEqual(M.parse(`https://www.youtube.com/playlist?list=${YT}`), { provider: 'youtube', list: YT });
  assert.deepEqual(M.parse(`https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=${YT}&index=3`), { provider: 'youtube', list: YT });
  assert.deepEqual(M.parse(`https://youtu.be/dQw4w9WgXcQ?list=${YT}`), { provider: 'youtube', list: YT });
  assert.deepEqual(M.parse(`https://music.youtube.com/playlist?list=${YT}`), { provider: 'youtube', list: YT });
  for (const [bad, why] of [['', /Paste/], ['hello there', /link/], [`https://open.spotify.com/album/${SP}`, /album/], [`https://open.spotify.com/playlist/short`, /complete/],
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', /single video/], ['https://www.youtube.com/playlist?list=WL', /private/], ['https://evil.example/playlist?list=' + YT, /Only Spotify and YouTube/],
    [`https://open.spotify.com.evil.example/playlist/${SP}`, /Only Spotify/], ['javascript:alert(1)', /Only Spotify|link/], [`https://www.youtube.com/playlist?list=${YT}"><script>`, /does not look right/]])
    assert.match(M.parse(bad).err || '', why, bad);
  assert.equal(M.openUrl({ provider: 'spotify', list: SP }), `https://open.spotify.com/playlist/${SP}`);
});

test('music in the room: share and cue store only a provider and a valid id, count down, and leave the game and chat alone', () => {
  let S = O.blank(); S.members = { ayan: { role: 'ayan', name: 'Ayan' }, partner: { role: 'partner', name: 'Claire' } };
  O.presence(S, 'ayan', +1, 1); O.presence(S, 'partner', +1, 1);
  S = O.apply(S, 'ayan', { id: 'n1', type: 'night.begin', target: 3 }, 1).S;
  S = O.apply(S, 'ayan', { id: 'r1', type: 'round.start', game: 'date', mood: 'us' }, 2).S;
  S = O.apply(S, 'partner', { id: 'd1', type: 'draft', text: 'half a thought' }, 3).S;
  const before = JSON.stringify([S.round, S.priv, S.chat]);
  S = O.apply(S, 'ayan', { id: 'm1', type: 'music.cue', provider: 'spotify', list: SP, extra: '<b>' }, 1000).S;
  assert.equal(JSON.stringify([S.round, S.priv, S.chat]), before, 'the game turn and drafts are untouched');
  const v = O.viewFor(S, 'partner', 2500).music; assert.equal(v.kind, 'cue'); assert.equal(v.inMs, 2500); assert.equal(v.extra, undefined);
  S = O.apply(S, 'partner', { id: 'm2', type: 'music.share', provider: 'youtube', list: YT }, 3000).S;
  assert.equal(O.viewFor(S, 'ayan', 3000).music.inMs, null);
  for (const act of [{ provider: 'spotify', list: 'x' }, { provider: 'soundcloud', list: SP }, { provider: 'youtube', list: 'PL<script>alert(1)</script>' }])
    assert.throws(() => O.apply(S, 'ayan', Object.assign({ id: 'z' + Math.random(), type: 'music.share' }, act), 4000), e => !!e.room);
});
