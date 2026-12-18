import { useSyncExternalStore } from 'react';
import { findTrack } from './site-content.ts';

export const defaults = {
  favorites: [] as string[],
  recent: [] as string[],
  decor: 'standard',
  motion: 'standard',
  text: 'standard',
};

export function parseLibrary(raw: string | null) {
  try {
    const data = JSON.parse(raw || '{}');
    function ids(value: unknown) {
      if (!Array.isArray(value)) return [];
      return [...new Set(value.filter(id => typeof id === 'string' && findTrack(id)))] as string[];
    }
    return {
      favorites: ids(data.favorites),
      recent: ids(data.recent).slice(0, 30),
      decor: ['off', 'light'].includes(data.decor) ? String(data.decor) : 'standard',
      motion: ['off', 'light'].includes(data.motion) ? String(data.motion) : 'standard',
      text: ['large', 'small'].includes(data.text) ? String(data.text) : 'standard',
    };
  } catch {
    return defaults;
  }
}

const key = 'mingyige-library-v1';
const listeners = new Set<() => void>();
let library = defaults;
if (typeof window !== 'undefined') {
  try { library = parseLibrary(localStorage.getItem(key)); } catch { /* 内存模式 */ }
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      library = parseLibrary(event.newValue);
      listeners.forEach(fn => fn());
    }
  });
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useLibrary() {
  return useSyncExternalStore(subscribe, () => library);
}

export function saveLibrary(patch: Partial<typeof defaults>) {
  library = { ...library, ...patch };
  try { localStorage.setItem(key, JSON.stringify(library)); } catch { /* 内存模式 */ }
  listeners.forEach(fn => fn());
}

export function toggleFavorite(id: string) {
  const { favorites } = library;
  saveLibrary({ favorites: favorites.includes(id) ? favorites.filter(item => item !== id) : [id, ...favorites] });
}

export function recordPlay(id: string) {
  if (library.recent[0] !== id) {
    saveLibrary({ recent: [id, ...library.recent.filter(item => item !== id)].slice(0, 30) });
  }
}

export function anniversary(now: Date) {
  const year = now.getFullYear();
  const today = Date.UTC(year, now.getMonth(), now.getDate());
  const next = today > Date.UTC(year, 6, 12) ? year + 1 : year;
  return { years: next - 2012, days: (Date.UTC(next, 6, 12) - today) / 86400000 };
}
