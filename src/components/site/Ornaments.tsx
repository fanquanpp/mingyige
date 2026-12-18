import { useLibrary } from '../../data/library';
import { useEffect, useRef } from 'react';
import { readSpectrum, useMusicCore } from '../../audio/music';
import { albumForTrack } from '../../data/site-content';
import type { PageView } from '../../navigation';
import styles from './Ornaments.module.css';

function Cloud({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 300 94" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M0 72h136c30 0 35-32 13-32-14 0-15 17-5 17 5 0 6-5 3-6M12 63h102c-20-11-11-37 9-37 4-25 54-32 64 4 18-11 40 4 35 23h58"/>
      <path d="M50 81h97c37 0 40-50 4-50-21 0-27 28-11 32M173 68h79m-61-9c-12 0-11-19 3-19s17 19 6 19h100M85 55h12M25 81h16"/>
      <path fill="currentColor" stroke="none" d="M61 37l5 7-5 7-5-7zm169-23 4 6-4 6-4-6z"/>
    </svg>
  );
}

function Knot() {
  return (
    <svg className={styles.knot} viewBox="0 0 64 240" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M32 0v46m0 52v36"/>
      {[0,90,180,270].map(angle => (
        <g key={angle} transform={`rotate(${angle} 32 72)`}>
          <path d="M22 61C4 41 28 39 32 55c4-16 28-14 10 6L22 81"/>
          <path d="M26 64 32 58 46 72"/>
        </g>
      ))}
      <path d="M32 108l6 9-6 9-6-9z" fill="currentColor"/>
      <path d="M32 132q-5 24-2 44t-4 49m6-93q4 23 3 48t5 30m-8-78q-12 28-10 71m10-71q13 24 11 57"/>
      <path d="M26 136h12" stroke="var(--pg-pop)" strokeWidth="5"/>
    </svg>
  );
}

// 五条谱线分别偏移，交叠处形成水纹。音符随同一坐标系缩放。
function River() {
  const { motion, decor } = useLibrary();
  const trace = useRef<SVGPathElement>(null);
  const { status, muted } = useMusicCore();
  useEffect(() => {
    const path = trace.current;
    if (motion !== 'standard' || decor !== 'standard' || !path || muted || status !== 'playing') return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = 0;
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (now - last < 42) return;
      last = now;
      const bins = readSpectrum();
      let d = '';
      if (bins) {
        // 对数分频，两侧镜像，低频落在水纹中央。
        for (let i = 0; i < 120; i++) {
          const band = Math.abs(i - 59.5) / 60;
          const level = bins[Math.floor(2 ** (band * 8))] / 255;
          d += `M${5 + i * 10} 118v-${Math.round(level ** 2 * 77)}`;
        }
      }
      path!.setAttribute('d', d);
    }
    function sync() {
      cancelAnimationFrame(frame);
      path!.removeAttribute('d');
      if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(draw);
    }
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      path.removeAttribute('d');
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [status, muted, motion, decor]);

  return (
    <svg className={styles.river} viewBox="0 0 1200 120" preserveAspectRatio="none" fill="none">
      <path ref={trace} stroke="currentColor" strokeWidth="5" opacity=".76" />
      {[0,1,2,3,4].map(i => (
        <path key={i} stroke="currentColor" strokeWidth={i === 4 ? 2 : 1} vectorEffect="non-scaling-stroke"
          d={`M-10 ${24+i*10} C185 ${-24+i*18} 228 ${138-i*14} 470 ${84+i*6} S795 ${8+i*20} 938 ${62+i*5} S1110 ${12+i*10} 1210 ${23+i*12}`} />
      ))}
      <path fill="currentColor" opacity=".32" d="M0 72Q132 24 327 90T764 80T1200 68V120H0Z"/>
      <path fill="currentColor" opacity=".24" d="M0 90Q130 68 290 96T620 93T956 95T1200 61V120H0Z"/>
      {[[106,32],[256,86],[885,57],[1110,68]].map(([x,y]) => (
        <g key={x} transform={`translate(${x} ${y})`} fill="currentColor">
          <ellipse rx="6" ry="4" transform="rotate(-25)" />
          <path d="M4 0v-27q12 8 9 15l-7-7V0Z"/>
        </g>
      ))}
    </svg>
  );
}

export function LyricOrnament() {
  return (
    <div aria-hidden="true" className={styles.lyric}>
      <Cloud className={styles.scroll} />
      <Knot />
    </div>
  );
}

// 每张专辑沿用同一幅宽的边饰，随当前曲目更新。
function AlbumMark({ album }: { album?: string }) {
  return (
    <svg className={styles.mark} viewBox="0 0 160 160" fill="none" stroke="currentColor" strokeWidth="1.5">
      {album === 'zaisheng' ? (
        Array.from({ length: 12 }, (_, i) => (
          <path key={i} transform={`rotate(${30 * i} 80 80)`} d="M80 80Q38 42 80 5Q122 42 80 80Z" />
        ))
      ) : album === 'wujinlan' ? (
        Array.from({ length: 8 }, (_, i) => (
          <path key={i} transform={`translate(0 ${i * 9})`} d="M0 36Q40 5 80 36T160 36" />
        ))
      ) : album === 'sichongzou' ? (
        [0, 90, 180, 270].map(angle => (
          <path key={angle} transform={`rotate(${angle} 80 80)`} d="M80 80Q8 65 48 18Q80 0 80 80L52 26" />
        ))
      ) : album === 'lostintianyi' ? (
        <path d="M6 99 43 52 80 82 92 19 146 80 104 143 80 82 6 99M43 52 92 19M80 82 146 80" />
      ) : (
        <path d="M6 74Q35 57 60 86Q72 52 110 50M82 107Q107 88 122 110Q127 91 157 81" />
      )}
    </svg>
  );
}

export default function Ornaments({ view }: { view: PageView }) {
  const { currentId } = useMusicCore();
  const album = albumForTrack(currentId);
  return (
    <div aria-hidden="true" data-album={album?.key} className={styles.scene} data-view={view}>
      <AlbumMark key={album?.key} album={album?.key} />
      <Cloud className={styles.west} />
      <Cloud className={styles.east} />
      <Knot />
      <River />
    </div>
  );
}
