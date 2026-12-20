import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { preload } from 'react-dom';
import siteFont from './assets/fonts/site.woff2';
import Intro from './components/intro/Intro';
import TargetCursor from './components/fx/TargetCursor';
import { prepareMusic, resonate } from './audio/music';
import { albumFromHash, viewFromHash } from './navigation';
import styles from './App.module.css';

const loadHome = () => import('./components/home/Home');
const Home = lazy(loadHome);
const Space = lazy(() => import('./components/pages/Space'));
const LyricBook = lazy(() => import('./components/pages/LyricBook'));
const SongsPage = lazy(() => import('./components/pages/SongsPage'));
const GalleryPage = lazy(() => import('./components/pages/GalleryPage'));
const DisclaimerPage = lazy(() => import('./components/pages/DisclaimerPage'));

type Stage = 'intro' | 'loading' | 'leaving' | 'done';

// 仅在目标路由的 Suspense 真正提交之后，才允许舞台淡出。
function PageReady({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady]);
  return null;
}

// 部署换版或离线时，旧标签里的动态模块可能已经失效。保留地址，允许显式重试。
class PageBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert">
        页面加载失败，<button className={styles.retry} onClick={() => location.reload()}>重新加载</button>
      </div>
    );
  }
}

export default function App() {
  const [hash, setHash] = useState(() => location.hash);
  const [stage, setStage] = useState<Stage>(() =>
    document.documentElement.hasAttribute('data-intro') ? 'intro' : 'done'
  );
  const view = viewFromHash(hash) ?? 'home';

  useEffect(() => {
    document.documentElement.removeAttribute('data-intro');
    const onHash = () => {
      setHash(location.hash);
      if (viewFromHash()) setStage(s => s === 'intro' ? 'loading' : s);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => { window.scrollTo(0, 0); }, [view]);

  useEffect(() => {
    const preloadFont = () => preload(siteFont, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
    if (stage !== 'intro') {
      preloadFont();
      return;
    }
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    // 让出首屏带宽给星海和手写体。提前跳过时由 React.lazy 直接发起加载。
    const timer = setTimeout(() => {
      if (document.hidden) return;
      preloadFont();
      void loadHome().catch(() => {});
      preload(matchMedia('(max-width: 540px)').matches
        ? 'images/deco/tianyi-low-poly-mobile.webp'
        : 'images/deco/tianyi-low-poly.webp', { as: 'image', fetchPriority: 'low' });
    }, 1800);
    return () => clearTimeout(timer);
  }, [stage]);

  const pageReady = useCallback(() => {
    prepareMusic();
    setStage(s => s === 'loading' ? 'leaving' : s);
  }, []);

  function enter(withMusic: boolean) {
    if (stage !== 'intro') return;
    if (withMusic) resonate();
    if (!viewFromHash()) {
      history.replaceState(history.state, '', '#home');
      setHash('#home');
    }
    setStage('loading');
  }

  return (
    <div className={styles.app}>
      <TargetCursor
        targetSelector="a, button:not([data-resonate]), [role='button'], .cursor-target"
        cursorColor="#66ccff"
        blendMode="normal"
        size={52}
        cornerSize={18}
        thickness={4}
        padding={8}
        dotSize={6}
      />
      {stage !== 'done' && (
        <Intro
          loading={stage === 'loading'}
          leaving={stage === 'leaving'}
          onEnter={enter}
          onExit={() => setStage('done')}
        />
      )}
      {stage !== 'intro' && (
        <Suspense fallback={stage === 'done' && <span className={styles.loading} role="status">加载中…</span>}>
          <div className={styles.content} inert={stage !== 'done'}>
            <PageBoundary key={view}>
              {view === 'space' && <Space />}
              {view === 'home' && <Home onReplay={() => setStage('intro')} />}
              {view === 'songs' && <SongsPage />}
              {view === 'lyrics' && <LyricBook key={albumFromHash(hash)} albumKey={albumFromHash(hash)} trackId={hash.split('/')[2]} />}
              {view === 'gallery' && <GalleryPage />}
              {view === 'disclaimer' && <DisclaimerPage />}
            </PageBoundary>
            <PageReady onReady={pageReady} />
          </div>
        </Suspense>
      )}
    </div>
  );
}
