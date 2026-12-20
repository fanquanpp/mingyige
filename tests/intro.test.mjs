import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { INTRO_LINES, REVEAL_DELAY, REVEAL_DURATION } from '../src/components/intro/introLines.ts';

// 在 React 接管之前执行真实的首帧脚本，避免主题和开场判定在刷新时失配。
const html = readFileSync('index.html', 'utf8');
const boot = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function firstFrame(hash, type, theme = 'dark') {
  const dataset = {};
  runInNewContext(boot, {
    document: { documentElement: { dataset } },
    performance: { getEntriesByType: () => type ? [{ type }] : [] },
    location: { hash },
    localStorage: { getItem() {
      if (theme === null) throw new Error('storage disabled');
      return theme;
    } },
    window: { matchMedia: () => ({ matches: true }) },
  });
  return dataset;
}

test('only a fresh root visit starts the intro, even before storage is available', () => {
  assert.deepEqual(firstFrame('', 'navigate', null), { intro: '' });
  assert.deepEqual(firstFrame('', 'navigate'), { intro: '', theme: 'dark' });
  assert.deepEqual(firstFrame('', undefined, 'light'), { intro: '', theme: 'light' });
  for (const type of ['reload', 'back_forward']) {
    assert.deepEqual(firstFrame('', type), { theme: 'dark' });
  }
});

test('deep links skip the intro on both navigation and reload', () => {
  for (const hash of ['#home', '#lyrics/zaisheng/zaisheng-03', '#songs', '#space', '#gallery']) {
    for (const type of ['navigate', 'reload']) {
      assert.equal('intro' in firstFrame(hash, type), false);
    }
  }
});

test('each phrase has a distinct cue before the final poster', () => {
  const classes = new Set(INTRO_LINES.map(line => line.className));
  assert.equal(classes.size, INTRO_LINES.length);
  for (const [i, line] of INTRO_LINES.entries()) {
    assert.ok(line.delay > (INTRO_LINES[i - 1]?.delay ?? 0));
  }
  assert.ok(REVEAL_DELAY > INTRO_LINES.at(-1).delay + 1.2);
  assert.ok(REVEAL_DURATION > 0);
});
