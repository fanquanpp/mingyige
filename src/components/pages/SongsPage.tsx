import { useMusicCore } from '../../audio/music';
import PlaybackControls from '../player/PlaybackControls';
import PlaybackProgress from '../player/PlaybackProgress';
import SyncedLyrics from '../player/SyncedLyrics';
import { albumForTrack, findTrack, flatTracks, trackDisplayName } from '../../data/site-content';
import LyricBook from './LyricBook';
import SiteChrome from '../site/SiteChrome';
import styles from './SongsPage.module.css';

/**
 * 歌曲页 = 网易云式全屏沉浸播放器（黑胶唱片 + 同步歌词 + 底部控制通栏）。
 * 侧边栏专辑入口（#songs/<key>）直达「歌词本」隐藏页（LyricBook）——
 * 播放器归顶栏 nav，歌词本归侧边栏，两套入口职能分开。
 * 播放器是全局单例（src/audio/music.ts）——点播切全局播放器，离开页面音乐继续放。
 */

export default function SongsPage({ albumKey }: { albumKey: string | null }) {
  return albumKey ? <LyricBook key={albumKey} albumKey={albumKey} /> : <SongsPlayer />;
}

function SongsPlayer() {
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
