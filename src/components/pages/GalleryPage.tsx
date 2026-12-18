import { useLayoutEffect, useRef, useState } from 'react';
import { GALLERY, type GalleryItem } from '../../data/gallery';
import SiteChrome from '../site/SiteChrome';
import styles from './GalleryPage.module.css';

/**
 * 图集页：素材以响应式网格摆放（缩略图 contain 居中，不裁切原图），
 * 点击放大浏览（Esc/点遮罩关闭，灯箱期间锁定背景滚动）。
 */
export default function GalleryPage() {
  const [zoom, setZoom] = useState<GalleryItem | null>(null);

  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const open = zoom !== null;
  const index = zoom ? GALLERY.indexOf(zoom) : -1;
  function step(delta: number) {
    setZoom(GALLERY[(index + delta + GALLERY.length) % GALLERY.length]);
  }

  useLayoutEffect(() => {
    if (!open) return;
    const element = dialog.current!;
    const previousOverflow = document.body.style.overflow;
    const trigger = document.activeElement;
    element.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element.close();
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const categories = [...new Set(GALLERY.map(item => item.category))];

  return (
    <SiteChrome view="gallery">
      <section className={styles.header}>
        <h1 className={styles.title}>图集</h1>
      </section>

      {categories.map(category => {
        const items = GALLERY.filter(item => item.category === category);
        return (
          <section key={category} className={styles.catSection}>
            <p className={styles.catHead}>{category}</p>
            <ul className={styles.masonry}>
              {items.map(item => (
                <li key={item.src}>
                  <figure
                    className={`${styles.item} cursor-target`}
                    data-cursor-label="放大"
                    role="button"
                    tabIndex={0}
                    onClick={() => setZoom(item)}
                    onKeyDown={event => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setZoom(item);
                      }
                    }}
                  >
                    <img className={styles.thumb} src={item.src} alt={item.title} loading="lazy" />
                    <figcaption className={styles.caption}>
                      <span className={styles.itemTitle}>{item.title}</span>
                      <span className={styles.itemNote}>{item.note}</span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {zoom && (
        <dialog
          ref={dialog}
          className={styles.lightbox}
          aria-label={zoom.title}
          onCancel={() => setZoom(null)}
          onClick={event => {
            if (event.target === event.currentTarget) setZoom(null);
          }}
          onKeyDown={event => {
            if (event.key === 'ArrowLeft') step(-1);
            if (event.key === 'ArrowRight') step(1);
          }}
          onTouchStart={event => {
            const point = event.touches[0];
            swipe.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
          }}
          onTouchEnd={event => {
            if (!swipe.current) return;
            const dx = event.changedTouches[0].clientX - swipe.current.x;
            const dy = event.changedTouches[0].clientY - swipe.current.y;
            swipe.current = null;
            if (Math.abs(dx) > Math.max(52, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
          }}
        >
          <figure className={styles.zoomCard}>
            <img key={zoom.src} className={styles.zoomImg} src={zoom.src} alt={zoom.title} />
            <figcaption className={styles.zoomCaption} aria-live="polite">
              {zoom.title} · {zoom.note}
            </figcaption>
            <div className={styles.pager}>
              <button type="button" onClick={() => step(-1)}>上一张</button>
              <span>{index + 1} / {GALLERY.length}</span>
              <button type="button" onClick={() => step(1)}>下一张</button>
            </div>
          </figure>
          <button type="button" className={styles.zoomClose} onClick={() => setZoom(null)}>
            关闭
          </button>
        </dialog>
      )}
    </SiteChrome>
  );
}
