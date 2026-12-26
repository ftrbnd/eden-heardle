export const ALBUM_STORAGE_KEY = 'eden_heardle_album_color';
export const DEFAULT_ALBUM = 'icymi';

// the theme colors for each album are in globals.css
export const ALBUM_COLORS = [
  { id: 'end-credits', name: 'End Credits', color: '#c0a694' },
  { id: 'ityttmom', name: 'I Think You Think Too Much of Me', color: '#b8ffe4' },
  { id: 'vertigo', name: 'Vertigo', color: '#8dbff3' },
  { id: 'no-future', name: 'No Future', color: '#f03200' },
  { id: 'icymi', name: 'ICYMI', color: '#e6d503' },
  { id: 'dark', name: 'Dark', color: '#ff6201' }
] as const;
