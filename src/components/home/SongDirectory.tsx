import { useState } from 'react';
import { ALBUMS, trackDisplayName, type MusicTrack } from '../../data/site-content';
import { pauseMusic, playTrack, useMusicCore } from '../../audio/music';
import styles from './SongDirectory.module.css';

/**
 * 歌曲目录（首页右栏）：默认曲 + 四张专辑按序分组，点播切全局播放器。
 * 播放中的曲目带跳动的小均衡条（纯 CSS 几何）。
 */
export default function SongDirectory({ onReplay }: { onReplay: () => void }) {
  // 低频订阅（status/currentId）：不随 timeupdate 高频重渲染整棵目录树
  const music = useMusicCore();

  const [query, setQuery] = useState('');
  const keyword = query.trim().toLowerCase();
  const albums = ALBUMS.map(album => ({
    ...album,
    tracks: album.tracks.filter(track =>
      [album.title, track.title, trackDisplayName(track.title)].some(text =>
        text.toLowerCase().includes(keyword)
      )
    )
  })).filter(album => album.tracks.length);
  const count = albums.reduce((total, album) => total + album.tracks.length, 0);

  const row = (track: MusicTrack, no: string) => {
    const isCurrent = music.currentId === track.id;
    const isPlaying = isCurrent && music.status === 'playing';
    return (
      <li key={track.id}>
        <button
          type="button"
          className={`${styles.track} ${isCurrent ? styles.trackOn : ''}`}
          onClick={() => {
            if (isPlaying) pauseMusic();
            else playTrack(track.id);
          }}
          aria-label={`${isPlaying ? '暂停' : '播放'}${track.title}`}
          data-cursor-label={isPlaying ? '暂停' : '播放'}
        >
          <span className={styles.no}>{no}</span>
          <span className={styles.trackTitle}>{trackDisplayName(track.title)}</span>
          {isPlaying ? (
            <span className={styles.eq} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          ) : null}
        </button>
      </li>
    );
  };

  return (
    <aside className={styles.directory} aria-label="歌曲目录">
      <div className={styles.search}>
        <input type="search" value={query} placeholder="搜索歌曲或专辑" aria-label="搜索歌曲或专辑"
          onChange={event => setQuery(event.target.value)} />
        <span role="status">{count} 首</span>
      </div>
      <div className={styles.scroll} key={keyword}>
        {!count && <p>没有匹配的歌曲，试试其他关键词。</p>}
        {albums.map(album => (
          <section key={album.key}>
            <p className={styles.albumHead}>
              《{album.title}》<span className={styles.albumYear}>{album.year}</span>
            </p>
            <ul className={styles.list}>
              {album.tracks.map(track => row(track, track.id.split('-')[1]))}
            </ul>
          </section>
        ))}
      </div>

      <div className={styles.footer}>
        <a className={styles.more} href="#gallery">
          更多图集 →
        </a>
        <button type="button" className={styles.replay} onClick={onReplay}>
          重看开场
        </button>
      </div>
    </aside>
  );
}
