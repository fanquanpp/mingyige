import { useEffect, useState } from 'react';
import { anniversary, saveLibrary, useLibrary } from '../../data/library';
import { ALBUMS } from '../../data/site-content';
import SiteChrome from '../site/SiteChrome';
import styles from './Space.module.css';

const timeline = [...ALBUMS].sort((a, b) => a.year.localeCompare(b.year));
const options = [
  ['decor', '背景装饰', [['off', '关闭'], ['light', '精简'], ['standard', '完整']]],
  ['motion', '页面动效', [['off', '关闭'], ['light', '轻柔'], ['standard', '标准']]],
  ['text', '歌词字号', [['small', '小'], ['standard', '标准'], ['large', '大']]],
] as const;

export default function Space() {
  const prefs = useLibrary();
  const [date, setDate] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setDate(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  const { years, days } = anniversary(date);

  return (
    <SiteChrome view="space">
      <div className={styles.layout}>
        <section>
          <span className={styles.date}>2012.07.12</span>
          <h1>天依纪念日</h1>
          <p className={styles.count}>
            {days ? <>距天依生日与出道 {years} 周年还有 <strong>{days}</strong> 天</> : <>今天是出道 {years} 周年，天依生日快乐！</>}
          </p>
          <h2>专辑年表</h2>
          {timeline.map(album => (
            <a className={styles.entry} href={'#lyrics/' + album.key} key={album.key}>
              <time>{album.year}</time>
              <span>{album.title}<small>{album.subtitle}</small></span>
              <small>读歌词</small>
            </a>
          ))}
        </section>
        <section className={styles.settings}>
          <h2>个性设置</h2>
          {options.map(([key, name, choices]) => (
            <fieldset key={key}>
              <legend>{name}</legend>
              {choices.map(([value, label]) => (
                <button key={value} aria-pressed={prefs[key] === value}
                  onClick={() => saveLibrary({ [key]: value })}>{label}</button>
              ))}
            </fieldset>
          ))}
          <p className={styles.sample}>华风夏韵 · 洛水天依</p>
          <small>收藏、最近播放和设置保存在本机浏览器中。</small>
          <button onClick={() => saveLibrary({ decor: 'standard', motion: 'standard', text: 'standard' })}>
            恢复默认显示
          </button>
        </section>
      </div>
    </SiteChrome>
  );
}
