import { playLine } from '../../audio/music';
import { ALBUMS, trackDisplayName } from '../../data/site-content';
import { useLyrics } from '../../audio/lyrics';
import SiteChrome from '../site/SiteChrome';
import styles from './SongsPage.module.css';

export default function LyricBook({ albumKey, trackId }: { albumKey: string | null; trackId?: string }) {
  const album = ALBUMS.find(a => a.key === albumKey);
  const track = album?.tracks.find(item => item.id === trackId) ?? album?.tracks[0];
  const selectedId = track?.id;
  const link = (id: string) => `#lyrics/${albumKey}/${id}`;
  const lyrics = useLyrics(track?.id, track?.lyric);

  if (!album) {
    return (
      <SiteChrome view="lyrics">
        <div className={styles.bookEmpty}>专辑不存在，<a href="#lyrics">返回歌词本</a></div>
      </SiteChrome>
    );
  }

  const row = (item: { id: string; title: string }, no: string) => {
    const isCurrent = selectedId === item.id;
    return (
      <li key={item.id} className={styles.rowItem}>
        <a
          href={link(item.id)}
          className={`${styles.textBtn} ${isCurrent ? styles.textBtnCurrent : ''} cursor-target`}
          aria-current={isCurrent ? 'true' : undefined}
          data-cursor-label="查看歌词"
        >
          <span className={styles.no}>{no}</span>
          <span className={styles.trackTitle}>{trackDisplayName(item.title)}</span>
        </a>
      </li>
    );
  };

  /* 全专辑共用的曲目本 */
  const trackList = (
    <ul className={styles.list}>
      {album.tracks.map(item => row(item, item.id.split('-')[1]))}
    </ul>
  );

  return (
    <SiteChrome view="lyrics">
      <div className={styles.book}>
        <i className={styles.stageNo} aria-hidden="true">{String(ALBUMS.findIndex(a => a.key === albumKey) + 2).padStart(2, '0')}</i>

        {/* 左页：曲目本 */}
        <section className={styles.bookTracks} aria-label={`${album.title}曲目`}>
          <p className={styles.bookLabel}>歌词本</p>
          <h1 className={styles.bookTitle}>{album.title}</h1>
          <p className={styles.bookSub}>{album.year} · {album.tracks.length} 曲</p>
          <select className={styles.bookSelect} aria-label="选择阅读曲目" value={selectedId}
            onChange={event => { window.location.hash = link(event.target.value); }}>
            {album.tracks.map(item => (
              <option key={item.id} value={item.id}>{trackDisplayName(item.title)}</option>
            ))}
          </select>
          <div className={styles.bookList}>{trackList}</div>
        </section>

        <section className={styles.bookLyric} aria-label="歌词">
          <p className={styles.bookTrackName}>{track ? trackDisplayName(track.title) : ''}</p>
          <div tabIndex={0} key={selectedId} className={styles.bookLyricBox}>
            {lyrics && lyrics.length ? (
              lyrics.map((line, index) => (
                <p key={index} className={styles.lyricLine}>
                  <button type="button" className="lyricSeek" title="从这句播放"
                    onClick={() => track && playLine(track.id, line.t)}>{line.text}</button>
                </p>
              ))
            ) : (
              <p className={styles.lyricEmpty}>
                {track && !track.lyric ? '纯音乐，无歌词' : '歌词整理中'}
              </p>
            )}
          </div>
          <img className={styles.paneDeco} src="images/deco/tianyi-yi.webp" alt="" aria-hidden="true" />
        </section>
      </div>
    </SiteChrome>
  );
}
