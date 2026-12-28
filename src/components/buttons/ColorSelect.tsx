'use client';

import { ALBUM_COLORS, ALBUM_STORAGE_KEY, DEFAULT_ALBUM } from '@/utils/albumColors';
import { cn } from '@/utils/helpers';
import { useEffect, useState } from 'react';

export default function ColorSelect() {
  const [album, setAlbum] = useState<string>(DEFAULT_ALBUM);

  // the script in layout.tsx has already applied the saved color
  useEffect(() => {
    setAlbum(document.documentElement.dataset.accent ?? DEFAULT_ALBUM);
  }, []);

  const selectAlbum = (id: string) => {
    // setting it on <html> is the point: the theme's CSS reads it from there
    // eslint-disable-next-line react-hooks/immutability
    document.documentElement.dataset.accent = id;
    window.localStorage.setItem(ALBUM_STORAGE_KEY, id);
    setAlbum(id);
    (document.activeElement as HTMLElement | null)?.blur(); // closes the menu
  };

  return (
    <div className="dropdown dropdown-end">
      {/* looks like an empty daisyUI select, so only its arrow shows; a real <select> would open the browser's own list */}
      <div tabIndex={0} role="button" aria-label="Theme color" className="select join-item w-7 px-0 border-0 bg-base-200 hover:bg-base-300 focus:outline-none focus-visible:bg-base-300"></div>
      <ul tabIndex={0} className="menu dropdown-content mt-3 z-[1] p-2 shadow bg-base-200 rounded-box w-64">
        {ALBUM_COLORS.map(({ id, name, color }) => (
          <li key={id}>
            <button className={cn('uppercase', album === id && 'active')} aria-pressed={album === id} onClick={() => selectAlbum(id)}>
              <span className="w-4 h-4 shrink-0 rounded-sm" style={{ backgroundColor: color }}></span>
              {name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
