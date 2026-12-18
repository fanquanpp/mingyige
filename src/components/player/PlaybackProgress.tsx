import { seekTo, useMusic } from '../../audio/music';
import { fmt } from './playerBits';

export default function PlaybackProgress({ styles }: { styles: Record<string, string> }) {
  const { duration, time } = useMusic();
  const pct = duration ? Math.min(100, time / duration * 100) : 0;

  function seek(event: React.PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    if (!width || !duration) return;
    seekTo(duration * Math.max(0, Math.min(1, (event.clientX - left) / width)));
  }

  return (
    <>
      <div
        className={styles.progress}
        style={{ touchAction: 'none' }}
        role="slider"
        aria-label="播放进度"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={fmt(time)}
        tabIndex={0}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || !duration) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          seek(event);
        }}
        onPointerMove={event => {
          if (event.isPrimary && event.currentTarget.hasPointerCapture(event.pointerId)) seek(event);
        }}
        onKeyDown={event => {
          if (!duration) return;
          const targets: Record<string, number> = {
            ArrowLeft: time - 5, ArrowRight: time + 5, Home: 0, End: duration
          };
          if (!Object.hasOwn(targets, event.key)) return;
          event.preventDefault();
          seekTo(Math.max(0, Math.min(duration, targets[event.key])));
        }}
      >
        <i className={styles.progressFill} style={{ width: `${pct}%` }} />
        <i className={styles.progressKnob} style={{ left: `${pct}%` }} />
      </div>
      <div className={styles.timeRow}>
        <span>{fmt(time)}</span>
        <span>{fmt(duration)}</span>
      </div>
    </>
  );
}
