import { useMusicCore } from '../../audio/music';
import PlaybackControls from '../player/PlaybackControls';
import PlaybackProgress from '../player/PlaybackProgress';
import SyncedLyrics from '../player/SyncedLyrics';
import { albumForTrack, findTrack, flatTracks, trackDisplayName } from '../../data/site-content';
import SiteChrome from '../site/SiteChrome';
import styles from './SongsPage.module.css';

export default function SongsPage() {
  const music = useMusicCore();
  const track = findTrack(music.currentId);
  const playing = music.status === 'playing';

  // 当前曲所在专辑（信息行展示用）
  const currentAlbum = albumForTrack(music.currentId);

  /* 水印编号：播放列表全局序号（每曲必变） */
  const trackNo = track
    ? String(flatTracks().findIndex(t => t.id === track.id) + 1).padStart(2, '0')
    : '01';

  /* 黑胶盘心：一律天依小像（不用专辑封面） */
  const coverArt = (
    <img className={`${styles.cover} ${styles.coverDeco}`} src="images/deco/tianyi-yi.webp" alt="天依小像" />
  );

  return (
    <SiteChrome view="songs">
      <div className={styles.immersive}>
        {/* 背景水印大字：播放列表全局序号 */}
        <i className={styles.stageNo} aria-hidden="true">{trackNo}</i>

        <div className={styles.immStage}>
          {/* 左：黑胶唱片 */}
          <div className={styles.vinylStage}>
            <i className={styles.vinylBlock} aria-hidden="true" />
            <div className={`${styles.vinyl} ${playing ? '' : styles.vinylPaused}`}>
              {coverArt}
            </div>
          </div>

          {/* 右：纯歌词舞台（歌词 + 背景装饰，不放曲目信息） */}
          <section className={styles.lyricStage} aria-label="歌词">
            <p className={styles.lyricHead} aria-hidden="true">歌词</p>
            <SyncedLyrics track={track} styles={styles} instrumental="纯音乐，请静静聆听" />
            <img className={styles.paneDeco} src="images/deco/tianyi-yi.webp" alt="" aria-hidden="true" />
          </section>
        </div>

        {/* 底部左：曲目信息（红框外，图一布局） */}
        <div className={styles.nowInfo}>
          <p className={styles.nowLabel}>
            正在播放
            <i className={styles.labelDot} aria-hidden="true" />
          </p>
          <h1 className={styles.nowTitle}>{track ? trackDisplayName(track.title) : ''}</h1>
          <p className={styles.nowAlbum}>
            {currentAlbum ? (
              <>
                《{currentAlbum.title}》<span className={styles.nowYear}>{currentAlbum.year}</span>
                <span className={styles.nowCount}>全 {currentAlbum.tracks.length} 曲</span>
              </>
              ) : (
                '进站默认曲'
              )}
          </p>
        </div>

        {/* 底部控制通栏 */}
        <div className={styles.immBar}>
          <PlaybackControls styles={styles} className={styles.immControls} iconSize={20} />
          <PlaybackProgress styles={styles} />
        </div>
      </div>
    </SiteChrome>
  );
}
