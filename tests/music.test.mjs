import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALBUMS, albumForTrack, findTrack } from '../src/data/site-content.ts';
import { albumFromHash, viewFromHash, MENU_ITEMS } from '../src/navigation.ts';
import { activeLyricIndex } from '../src/audio/lyrics.ts';

test('album links and unique track indexes', () => {
  assert.equal(albumFromHash('#songs'), null);
  assert.equal(albumFromHash('#songs/unknown'), null);
  for (const album of ALBUMS) {
    const hash = '#lyrics/' + album.key;
    assert.equal(viewFromHash('#songs'), 'songs');
    assert.equal(viewFromHash('#songs/' + album.key), 'lyrics');
    assert.equal(viewFromHash(hash + '/' + album.tracks[0].id), 'lyrics');
    assert.ok(MENU_ITEMS.some(item => item.link === hash));
    assert.equal(albumFromHash(hash), album.key);
    assert.ok(album.tracks.length);
    for (const track of album.tracks) {
      assert.equal(findTrack(track.id), track);
      assert.equal(albumForTrack(track.id), album);
    }
  }
});

test('lyric timestamps are sorted and binary search matches linear lookup', () => {
  assert.equal(activeLyricIndex(null, 10), -1);
  assert.equal(activeLyricIndex([{ t: 1 }, { t: 1 }], 0.65), 1);
  for (const track of ALBUMS.flatMap(album => album.tracks)) {
    if (!track.lyric) continue;
    const { lines } = JSON.parse(readFileSync('public/' + track.lyric, 'utf8'));
    for (const [i, line] of lines.entries()) {
      assert.ok(Number.isFinite(line.t) && (!i || lines[i - 1].t <= line.t), track.id);
      assert.equal(typeof line.text, 'string');
      for (const time of [line.t - 0.36, line.t - 0.35, line.t]) {
        assert.equal(activeLyricIndex(lines, time), lines.findLastIndex(l => l.t <= time + 0.35));
      }
    }
  }
});

test('disc artwork stays independent of the playing album', () => {
  for (const path of ['brand/site-seal.webp', 'deco/tianyi-yi.webp']) {
    assert.equal(readFileSync('public/images/' + path).toString('ascii', 8, 12), 'WEBP');
  }
});

import { anniversary, parseLibrary } from '../src/data/library.ts';

test('library drops unknown tracks, duplicates and invalid settings', () => {
  const id = ALBUMS[0].tracks[0].id;
  const data = parseLibrary(JSON.stringify({ recent: [id, 'invalid', id], motion: 'invalid' }));
  assert.deepEqual(data.recent, [id]);
  assert.equal(data.motion, 'standard');
  assert.deepEqual(parseLibrary('{').favorites, []);
});

test('anniversary follows local dates and leap years', () => {
  assert.deepEqual(anniversary(new Date(2026, 6, 12, 23)), { years: 14, days: 0 });
  assert.deepEqual(anniversary(new Date(2027, 6, 13)), { years: 16, days: 365 });
});
