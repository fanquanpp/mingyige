import { useEffect, useState } from 'react';

/** 同步歌词共享逻辑：MusicPanel（首页）与 SongsPage（歌曲页）共用。
 *  歌词按曲目懒加载（public/lyrics/<id>.json），模块级缓存跨切页不重请求。 */

export interface LyricLine {
  t: number;
  text: string;
}

// 共享正在加载的请求和成功结果，失败后再次打开可重试。
const lyricCache = new Map<string, Promise<LyricLine[]>>();

function loadLyrics(src: string) {
  const cached = lyricCache.get(src);
  if (cached) return cached;
  const request = fetch(src)
    .then(res => {
      if (!res.ok) throw new Error(String(res.status));
      return res.json();
    })
    .then(json => {
      if (!Array.isArray(json.lines)) throw new Error('Invalid lyrics');
      return json.lines as LyricLine[];
    })
    .catch(error => {
      lyricCache.delete(src);
      throw error;
    });
  lyricCache.set(src, request);
  return request;
}

export function useLyrics(trackId: string | undefined, lyricSrc: string | null | undefined): LyricLine[] | null {
  const [result, setResult] = useState<{ src: string; lines: LyricLine[] } | null>(null);

  useEffect(() => {
    if (!trackId || !lyricSrc) return;
    let alive = true;
    loadLyrics(lyricSrc).then(
      lines => { if (alive) setResult({ src: lyricSrc, lines }); },
      () => { if (alive) setResult(null); }
    );
    return () => { alive = false; };
  }, [trackId, lyricSrc]);

  return trackId && result && result.src === lyricSrc ? result.lines : null;
}

/** 当前行索引：time 之前最近的歌词行（+0.35s 视觉提前量） */
export function activeLyricIndex(lyrics: LyricLine[] | null, time: number): number {
  if (!lyrics) return -1;
  let low = 0;
  let high = lyrics.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (lyrics[mid].t <= time + 0.35) low = mid + 1;
    else high = mid;
  }
  return low - 1;
}

/** 歌词自动滚动：当前行固定对齐容器上 1/3 基准线（行中心贴线，CSS 顶部留白 33% 配合）。
 *  box 为滚动容器，行元素需带 data-line 索引。 */
export function scrollToActiveLine(box: HTMLElement | null, activeIndex: number) {
  if (!box) return;
  if (activeIndex < 0) {
    box.scrollTop = 0;
    return;
  }
  const lineEl = box.querySelector<HTMLElement>(`[data-line="${activeIndex}"]`);
  if (!lineEl) return;
  const lineTopInContent = lineEl.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
  const anchorInContent = box.clientHeight / 3;
  const lineH = lineEl.offsetHeight;
  box.scrollTo({
    top: Math.max(0, lineTopInContent + lineH / 2 - anchorInContent),
    behavior: box.closest('[data-motion=off]') || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  });
}
