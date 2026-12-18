import { useMusicCore } from '../../audio/music';
import { findTrack, trackDisplayName } from '../../data/site-content';
import PlaybackControls from './PlaybackControls';
import styles from './MiniPlayer.module.css';

export default function MiniPlayer() {
  const music = useMusicCore();
  const track = findTrack(music.currentId);
  if (!track) return null;
  return (
    <section className={styles.mini} aria-label="迷你播放器">
      <a href="#songs" title="打开播放器">{trackDisplayName(track.title)}</a>
      <PlaybackControls styles={styles} className={styles.controls} />
    </section>
  );
}
