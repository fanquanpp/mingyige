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

test('each album has its own local, nonempty cover', () => {
  assert.equal(new Set(ALBUMS.map(album => album.cover)).size, ALBUMS.length);
  for (const { cover } of ALBUMS) {
    const file = readFileSync('public/' + cover);
    assert.ok(file.length > 0, cover);
    if (cover.endsWith('.svg')) assert.match(file.toString(), /<svg[^>]+viewBox=/);
    else assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});
