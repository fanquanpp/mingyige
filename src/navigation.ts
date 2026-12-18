import { ALBUMS } from './data/site-content.ts';
import type { PillNavItem } from './components/nav/PillNav';
import type { StaggeredMenuItem } from './components/nav/StaggeredMenu';

export type PageView = 'home' | 'songs' | 'lyrics' | 'gallery' | 'disclaimer' | 'space';

// 兼容旧的专辑链接。无效专辑也留在阅读页，避免误入播放器。
export function viewFromHash(hash = window.location.hash): PageView | null {
  const [page, album] = hash.replace(/^#/, '').split('/');
  if (page === 'lyrics' || (page === 'songs' && album)) return 'lyrics';
  if (page === 'home' || page === 'songs' || page === 'gallery' || page === 'disclaimer' || page === 'space') return page;
  return null;
}

export function albumFromHash(hash = window.location.hash): string | null {
  if (viewFromHash(hash) !== 'lyrics') return null;
  const key = hash.split('/')[1] || ALBUMS[0].key;
  return ALBUMS.some(album => album.key === key) ? key : null;
}

/* 主功能菜单（顶栏 PillNav） */
export const PAGE_NAV: PillNavItem[] = [
  { label: '首页', href: '#home', ariaLabel: '回到首页' },
  { label: '播放', href: '#songs', ariaLabel: '打开播放器' },
  { label: '图集', href: '#gallery', ariaLabel: '去图集页' },
  { label: '纪念与设置', href: '#space', ariaLabel: '纪念日历与设置' }
];

/* 侧边栏目录：全部（首页）/ 五本歌词本（#lyrics/<key> 阅读页）/ 图集 / 免责声明。
   职能划分：顶栏 nav = 页面（播放器/图集）；侧边栏 = 歌词本与声明。 */
export const MENU_ITEMS: StaggeredMenuItem[] = [
  { label: '全部', ariaLabel: '回到首页', link: '#home' },
  ...ALBUMS.map(({ key, title }) => ({
    label: title, ariaLabel: `翻阅${title}歌词本`, link: `#lyrics/${key}`
  })),
  { label: '图集', ariaLabel: '查看图集', link: '#gallery' },
  { label: '纪念与设置', ariaLabel: '纪念日历与设置', link: '#space' },
  { label: '免责声明', ariaLabel: '查看免责声明', link: '#disclaimer' }
];
