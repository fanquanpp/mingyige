import { useState } from 'react';
import { ALBUMS, trackDisplayName } from '../../data/site-content';
import { useLyrics } from '../../audio/lyrics';
import SiteChrome from '../site/SiteChrome';
import styles from './SongsPage.module.css';

/** 歌词本独立翻阅，切换专辑时由路由的 key 重置选曲。 */
export default function LyricBook({ albumKey }: { albumKey: string }) {
  const album = ALBUMS.find(a => a.key === albumKey);
  const [selectedId, setSelectedId] = useState(album?.tracks[0]?.id);
  const track = album?.tracks.find(item => item.id === selectedId);
  const lyrics = useLyrics(track?.id, track?.lyric);

  if (!album) {
    return (
      <SiteChrome view="songs">
        <div className={styles.bookEmpty}>专辑不存在</div>
      </SiteChrome>
    );
  }

  const row = (item: { id: string; title: string }, no: string) => {
    const isCurrent = selectedId === item.id;
    return (
      <li key={item.id} className={styles.rowItem}>
        <button
          type="button"
          className={`${styles.textBtn} ${isCurrent ? styles.textBtnCurrent : ''} cursor-target`}
          aria-current={isCurrent ? 'true' : undefined}
          data-cursor-label="查看歌词"
          onClick={() => setSelectedId(item.id)}
        >
          <span className={styles.no}>{no}</span>
          <span className={styles.trackTitle}>{trackDisplayName(item.title)}</span>
        </button>
      </li>
    );
  };

  /* 全专辑共用的曲目本 */
  const trackList = (
    <>
      <p className={styles.bookGroup}>
        《{album.title}》<span className={styles.paneGroupSub}>{album.year} · {album.tracks.length} 曲</span>
      </p>
      <ul className={styles.list}>
        {album.tracks.map(item => row(item, item.id.split('-')[1]))}
      </ul>
    </>
  );

  return (
    <SiteChrome view="songs">
      <div className={styles.book}>
        <i className={styles.stageNo} aria-hidden="true">{String(ALBUMS.findIndex(a => a.key === albumKey) + 2).padStart(2, '0')}</i>

        {/* 左页：曲目本 */}
        <section className={styles.bookTracks} aria-label={`${album.title}曲目`}>
          <p className={styles.bookLabel}>歌词本</p>
          <h1 className={styles.bookTitle}>{album.title}</h1>
          <p className={styles.bookSub}>{album.subtitle} · {album.year}</p>
          <div className={styles.bookList}>{trackList}</div>
        </section>

        <section className={styles.bookLyric} aria-label="歌词">
          <p className={styles.bookTrackName}>{track ? trackDisplayName(track.title) : ''}</p>
          <div key={selectedId} className={styles.bookLyricBox}>
            {lyrics && lyrics.length ? (
              lyrics.map((line, index) => (
                <p key={index} className={styles.lyricLine}>
                  {line.text}
                </p>
              ))
            ) : (
              <p className={styles.lyricEmpty}>
                {track && !track.lyric ? '纯音乐，请静静聆听' : '歌词整理中'}
              </p>
            )}
          </div>
          <img className={styles.paneDeco} src="images/deco/tianyi-yi.webp" alt="" aria-hidden="true" />
        </section>
      </div>
    </SiteChrome>
  );
}
