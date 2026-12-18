import { ALBUMS } from './data/site-content.ts';
import type { PillNavItem } from './components/nav/PillNav';
import type { StaggeredMenuItem } from './components/nav/StaggeredMenu';

/** 页面清单与导航锚点；页面切换统一走 hash，App 监听 hashchange 切页。
 *  专辑筛选视图：#songs/<albumKey>（见 albumFromHash）。 */

export type PageView = 'home' | 'songs' | 'gallery' | 'disclaimer';

export const PAGE_VIEWS: PageView[] = ['home', 'songs', 'gallery', 'disclaimer'];

const ALBUM_KEYS = new Set(ALBUMS.map(album => album.key));

export function viewFromHash(hash?: string): PageView | null {
  const key = (hash ?? window.location.hash).replace(/^#/, '').split('/')[0];
  return PAGE_VIEWS.includes(key as PageView) ? (key as PageView) : null;
}

/** '#songs/<albumKey>' 里的专辑筛选段（无则 null） */
export function albumFromHash(hash?: string): string | null {
  if (viewFromHash(hash) !== 'songs') return null;
  const seg = (hash ?? window.location.hash).replace(/^#/, '').split('/')[1];
  return seg && ALBUM_KEYS.has(seg) ? seg : null;
}

/* 主功能菜单（顶栏 PillNav） */
export const PAGE_NAV: PillNavItem[] = [
  { label: '首页', href: '#home', ariaLabel: '回到首页' },
  { label: '歌曲', href: '#songs', ariaLabel: '去歌曲页' },
  { label: '图集', href: '#gallery', ariaLabel: '去图集页' }
];

/* 侧边栏目录：全部（首页）/ 五本歌词本（#songs/<key> 隐藏页）/ 图集 / 免责声明。
   职能划分：顶栏 nav = 页面（播放器/图集）；侧边栏 = 歌词本与声明。 */
export const MENU_ITEMS: StaggeredMenuItem[] = [
  { label: '全部', ariaLabel: '回到首页', link: '#home' },
  ...ALBUMS.map(({ key, title }) => ({
    label: title, ariaLabel: `翻阅${title}歌词本`, link: `#songs/${key}`
  })),
  { label: '图集', ariaLabel: '查看图集', link: '#gallery' },
  { label: '免责声明', ariaLabel: '查看免责声明', link: '#disclaimer' }
];
