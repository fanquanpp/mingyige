import { toggleFavorite, useLibrary } from '../../data/library';

export default function Favorite({ id, name }: { id: string; name: string }) {
  const selected = useLibrary().favorites.includes(id);
  const label = (selected ? '取消收藏' : '收藏') + name;
  return (
    <button type="button" className="favorite" aria-pressed={selected} aria-label={label}
      title={label} onClick={() => toggleFavorite(id)}>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z"
          stroke="currentColor" strokeWidth="1.6" fill={selected ? 'currentColor' : 'none'} />
      </svg>
    </button>
  );
}
