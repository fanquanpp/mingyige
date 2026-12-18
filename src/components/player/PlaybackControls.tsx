import Favorite from './Favorite';
import { cyclePlayMode, pauseMusic, startMusic, stepTrack, useMusicCore } from '../../audio/music';
import { MODE_META } from './playerBits';

type Props = { styles: Record<string, string>; className: string; iconSize?: number };

export default function PlaybackControls({ styles, className, iconSize = 18 }: Props) {
  const music = useMusicCore();
  const playing = music.status === 'playing';
  return (
    <div className={className}>
      <button
        type="button"
        className={styles.ctrlBtn}
        onClick={() => stepTrack(-1)}
        aria-label="上一首"
        data-cursor-label="上一首"
      >
        <svg width={iconSize} height={iconSize} viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
          <path d="M11.5 3.5v11L4 9l7.5-5.5zM14 3.5h2v11h-2z" />
        </svg>
      </button>
      <button
        type="button"
        className={`${styles.playBtn} cursor-target`}
        onClick={() => (playing ? pauseMusic() : startMusic())}
        aria-label={playing ? '暂停' : '播放'}
        data-cursor-label={playing ? '暂停' : '播放'}
      >
        {playing ? (
          <svg width={iconSize} height={iconSize} viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <rect x="3.5" y="3" width="4" height="12" rx="0.5" />
            <rect x="10.5" y="3" width="4" height="12" rx="0.5" />
          </svg>
        ) : (
          <svg width={iconSize} height={iconSize} viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <path d="M5 3l10 6-10 6V3z" />
          </svg>
        )}
      </button>
      <button
        type="button"
        className={styles.ctrlBtn}
        onClick={() => stepTrack(1)}
        aria-label="下一首"
        data-cursor-label="下一首"
      >
        <svg width={iconSize} height={iconSize} viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
          <path d="M6.5 3.5v11L14 9 6.5 3.5zM2 3.5h2v11H2z" />
        </svg>
      </button>
      <button
        type="button"
        className={styles.ctrlBtn}
        onClick={cyclePlayMode}
        aria-label={`播放模式：${MODE_META[music.mode].label}`}
        data-cursor-label={MODE_META[music.mode].cursor}
        title={MODE_META[music.mode].label}
      >
        {MODE_META[music.mode].icon}
      </button>
      <Favorite id={music.currentId} name="当前歌曲" />
    </div>
  );
}
