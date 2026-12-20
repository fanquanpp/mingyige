import { useEffect, useState, type CSSProperties } from 'react';
import { useLibrary } from '../../data/library';
import { INTRO_LINES, REVEAL_DELAY, REVEAL_DURATION } from './introLines';
import Nav from '../nav/Nav';
import landscape from '../../assets/intro/poster-landscape.webp';
import portrait from '../../assets/intro/poster-portrait.webp';
import styles from './Intro.module.css';

type Props = {
  loading: boolean;
  leaving: boolean;
  onEnter: (withMusic: boolean) => void;
  onExit: () => void;
};

export default function Intro({ loading, leaving, onEnter, onExit }: Props) {
  const { motion, decor } = useLibrary();
  const [still] = useState(() => motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [ready, setReady] = useState(still);
  const [posterLoaded, setPosterLoaded] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const busy = loading || leaving;

  useEffect(() => {
    const change = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, []);

  return (
    <section
      aria-label="鸣依阁开场"
      className={styles.intro}
      data-still={still}
      data-light={motion === 'light'}
      data-poster={posterLoaded}
      data-paused={hidden || busy}
      data-ready={ready}
      data-leaving={leaving}
      style={{ '--reveal': REVEAL_DELAY + 's', '--duration': REVEAL_DURATION + 's' } as CSSProperties}
      onAnimationEnd={event => {
        if (leaving && event.target === event.currentTarget) onExit();
      }}
    >
      <div className={styles.backdrop} aria-hidden="true" />
      <Nav>
        <button
          type="button"
          className={styles.skip}
          aria-label="跳过开场"
          disabled={busy}
          onClick={() => onEnter(false)}
        >Skip</button>
      </Nav>

      <div className={styles.stage}>
        {/* 海报未到或加载失败时保留星海和文案，不阻塞入站。 */}
        {!(ready && posterLoaded) && (
          <div className={styles.scene}>
            <div className={styles.concert} />
            {!still && motion === 'standard' && decor === 'standard' && (
              <div className={styles.stars} aria-hidden="true">
                {Array.from({ length: 10 }, (_, i) => <i key={i} />)}
              </div>
            )}
            <div className={styles.copy}>
              {INTRO_LINES.map(line => (
                <p
                  key={line.className}
                  className={`${styles.line} ${styles[line.className]}`}
                  style={{ '--delay': line.delay + 's', '--from': line.slideFrom + 'em' } as CSSProperties}
                >{line.text}</p>
              ))}
            </div>
          </div>
        )}
        {/* 由 CSS 终幕动画本身解锁点击，切后台暂停时无需另行校正计时器。 */}
        <div
          className={styles.finale}
          onAnimationEnd={event => {
            if (event.target === event.currentTarget) setReady(true);
          }}
        >
          <picture>
            <source media="(orientation: portrait)" srcSet={portrait} />
            <img src={landscape} alt="" decoding="async" fetchPriority="low"
              onLoad={() => setPosterLoaded(true)} onError={() => setPosterLoaded(false)} />
          </picture>
        </div>
      </div>

      {ready && !busy && (
        <button type="button" data-resonate="" className={styles.enter} onClick={() => onEnter(true)}>
          <span>轻触共鸣</span>
        </button>
      )}
      {loading && <span role="status" className={styles.loading}>正在加载…</span>}
    </section>
  );
}
