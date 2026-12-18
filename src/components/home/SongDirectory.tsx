import Favorite from '../player/Favorite';
import { saveLibrary, useLibrary } from '../../data/library';
import { useState } from 'react';
import { ALBUMS, trackDisplayName, type MusicTrack } from '../../data/site-content';
import { pauseMusic, playTrack, useMusicCore } from '../../audio/music';
import styles from './SongDirectory.module.css';

/**
 * 歌曲目录（首页右栏）：五张专辑按序分组，点播切全局播放器。
 * 播放中的曲目带跳动的小均衡条（纯 CSS 几何）。
 */
export default function SongDirectory({ onReplay }: { onReplay: () => void }) {
  // 低频订阅（status/currentId）：不随 timeupdate 高频重渲染整棵目录树
  const music = useMusicCore();

  const [list, setList] = useState<'all' | 'favorites' | 'recent'>('all');
  const library = useLibrary();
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
  const matches = albums.flatMap(album => album.tracks);
  const tracks = list === 'all' ? matches : library[list].flatMap(id =>
    matches.filter(track => track.id === id)
  );
  const count = tracks.length;

  const row = (track: MusicTrack, no: string) => {
    const isCurrent = music.currentId === track.id;
    const isPlaying = isCurrent && music.status === 'playing';
    return (
      <li key={track.id} className={styles.entry}>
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
        <Favorite id={track.id} name={track.title} />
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
      <div className={styles.filters}>
        {(['all', 'favorites', 'recent'] as const).map((key, i) => (
          <button key={key} type="button" aria-pressed={list === key}
            onClick={() => setList(key)}>{['全部', '收藏', '最近播放'][i]}</button>
        ))}
        {list === 'recent' && library.recent.length > 0 && (
          <button type="button" onClick={() => {
            if (window.confirm('清空本机最近播放记录？')) saveLibrary({ recent: [] });
          }}>清空</button>
        )}
      </div>
      <div className={styles.scroll} key={list + keyword}>
        {!count && <p>{keyword ? '没有匹配的歌曲' : list === 'favorites' ? '点击歌曲旁的爱心添加收藏' : '还没有播放记录'}</p>}
        {list !== 'all' ? (
          <ul className={styles.list}>{tracks.map((track, i) => row(track, String(i + 1).padStart(2, '0')))}</ul>
        ) : albums.map(album => (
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
