import { useEffect, useRef, useSyncExternalStore } from 'react';
import { getMusicState, playLine, subscribeMusic } from '../../audio/music';
import { activeLyricIndex, scrollToActiveLine, useLyrics } from '../../audio/lyrics';
import type { MusicTrack } from '../../data/site-content';

type Props = { styles: Record<string, string>; track: MusicTrack | null; instrumental?: string };

export default function SyncedLyrics({ styles, track, instrumental = '纯音乐' }: Props) {
  const lyricBoxRef = useRef<HTMLDivElement>(null);
  const lyrics = useLyrics(track?.id, track?.lyric);
  // 同一句内的播放时间变化无需重新渲染歌词列表。
  const activeIndex = useSyncExternalStore(subscribeMusic, () =>
    activeLyricIndex(lyrics, getMusicState().time)
  );

  useEffect(() => {
    scrollToActiveLine(lyricBoxRef.current, activeIndex);
  }, [activeIndex, track?.id]);

  useEffect(() => {
    const box = lyricBoxRef.current;
    if (!box || !lyrics?.length) return;
    const resize = new ResizeObserver(() => {
      scrollToActiveLine(box, activeLyricIndex(lyrics, getMusicState().time));
    });
    resize.observe(box);
    return () => resize.disconnect();
  }, [lyrics, track?.id]);

  return (
    <div key={track?.id} className={styles.lyricBox} ref={lyricBoxRef}>
      {lyrics && lyrics.length ? (
        lyrics.map((line, index) => (
          <p
            key={`${line.t}-${index}`}
            data-line={index}
            className={`${styles.lyricLine} ${index === activeIndex ? styles.lyricOn : ''}`}
          >
            <button type="button" className="lyricSeek" title="从这句播放"
              onClick={() => track && playLine(track.id, line.t)}>{line.text}</button>
          </p>
        ))
      ) : (
        <p className={styles.lyricEmpty}>{track && !track.lyric ? instrumental : '歌词整理中'}</p>
      )}
    </div>
  );
}
