import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import Intro from './components/intro/Intro';
import TargetCursor from './components/fx/TargetCursor';
import { armMusicOnGesture } from './audio/music';
import { albumFromHash, viewFromHash } from './navigation';
import styles from './App.module.css';

const Space = lazy(() => import('./components/pages/Space'));
const Home = lazy(() => import('./components/home/Home'));
const LyricBook = lazy(() => import('./components/pages/LyricBook'));
const SongsPage = lazy(() => import('./components/pages/SongsPage'));
const GalleryPage = lazy(() => import('./components/pages/GalleryPage'));
const DisclaimerPage = lazy(() => import('./components/pages/DisclaimerPage'));

/* 光标捕获所有可点击元素：链接、按钮等 */
const CURSOR_TARGET_SELECTOR = "a, button, [role='button'], .cursor-target";

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash);
  const [stage, setStage] = useState<'intro' | 'leaving' | 'hidden' | 'done'>('intro');
  const onStage = stage === 'intro' || stage === 'leaving';
  const view = viewFromHash(hash) ?? 'home';

  useEffect(() => { window.scrollTo(0, 0); }, [view]);

  useEffect(() => {
    armMusicOnGesture();
    const onHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // 保留同一个舞台实例直至淡出结束，避免重新挂载开场动画。
  useEffect(() => {
    if (stage === 'leaving') {
      const timer = window.setTimeout(() => {
        if (!viewFromHash()) {
          history.replaceState(null, '', '#home');
          setHash('#home');
        }
        setStage('hidden');
      }, 220);
      return () => window.clearTimeout(timer);
    }
    if (stage === 'hidden') {
      const timer = window.setTimeout(() => setStage('done'), 600);
      return () => window.clearTimeout(timer);
    }
  }, [stage]);

  const enter = () => {
    if (stage === 'intro') setStage('leaving');
  };

  return (
    <div className={`${styles.app} ${stage === 'leaving' ? styles.stageFading : ''}`}>
      {/* 自定义光标：四角括号锁定所有可点击目标（触屏设备自动禁用）。
          颜色固定品牌点缀 #66ccff（含开场深色舞台——夜幕底上对比度足够）；
          blendMode 必须为 normal——默认的 difference 差值混合会用 |光标色-背景色| 取色，
          浅色背景上天依蓝会被反成暗红 */}
      <TargetCursor
        targetSelector={CURSOR_TARGET_SELECTOR}
        cursorColor="#66ccff"
        blendMode="normal"
        size={52}
        cornerSize={18}
        thickness={4}
        padding={8}
        dotSize={6}
      />
      {/* S k i p 跳过：开场/海报阶段常驻，与「轻触共鸣」共用同一退场逻辑。
          data-skip-btn 供 Intro 的 window pointerdown 监听排除（防同帧双触发） */}
      <motion.button
        type="button"
        className={styles.skipBtn}
        data-skip-btn=""
        onClick={enter}
        disabled={stage !== 'intro'}
        initial={{ opacity: 0 }}
        animate={{ opacity: onStage ? 1 : 0 }}
        transition={onStage ? { delay: 0.6, duration: 0.8 } : { duration: 0.4 }}
        style={{ pointerEvents: onStage ? 'auto' : 'none' }}
        aria-hidden={!onStage}
      >
        S k i p
      </motion.button>
      {stage !== 'done' && (
        <div className={onStage ? styles.stageActive : styles.stageHidden} inert={!onStage}>
          <Intro onEnter={enter} frozen={!onStage} />
        </div>
      )}
      {!onStage && (
        <Suspense fallback={<span role="status" style={{ color: 'white' }}>加载中…</span>}>
          {view === 'space' && <Space />}
          {view === 'home' && <Home onReplay={() => setStage('intro')} />}
          {view === 'songs' && <SongsPage />}
          {view === 'lyrics' && <LyricBook key={albumFromHash(hash)} albumKey={albumFromHash(hash)} trackId={hash.split('/')[2]} />}
          {view === 'gallery' && <GalleryPage />}
          {view === 'disclaimer' && <DisclaimerPage />}
        </Suspense>
      )}
    </div>
  );
}
