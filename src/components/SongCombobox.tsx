'use client';

import useSongs from '@/hooks/useSongs';
import Image from 'next/image';
import { ALBUM_COLORS } from '@/utils/albumColors';
import { ALBUM_ART, TRACK_ORDER } from '@/utils/trackOrder';
import { cn } from '@/utils/helpers';
import { Song } from '@prisma/client';
import { useEffect, useId, useMemo, useRef, useState, Fragment, KeyboardEvent, MouseEvent } from 'react';

const nonAlphanumeric = new RegExp('[^\\p{L}\\p{N}]', 'gu');

// ignores case, spacing and punctuation, so "startend" finds "Start//End"
const normalize = (text: string) => text.toLowerCase().replace(nonAlphanumeric, '');

const SINGLES = 'Singles';
const SORT_KEY = 'eden_heardle_song_sort';
const SORT_OPTIONS = [
  { id: 'album', label: 'Albums' },
  { id: 'az', label: 'A-Z' }
] as const;
type Sort = (typeof SORT_OPTIONS)[number]['id'];

// the main albums come first, in the same order as the color menu, then other releases, then singles
function groupByAlbum(songs: Song[]) {
  const groups = new Map<string, Song[]>();
  for (const song of songs) {
    const hasAlbum = songs.filter((other) => other.album === song.album).length > 1;
    const album = hasAlbum && song.album ? song.album : SINGLES;
    groups.set(album, [...(groups.get(album) ?? []), song]);
  }

  // songs without a listed position keep their alphabetical order, after the listed ones
  for (const [album, albumSongs] of Array.from(groups)) {
    const order = TRACK_ORDER[album] ?? [];
    const position = (song: Song) => (order.includes(song.name) ? order.indexOf(song.name) : order.length);
    albumSongs.sort((a, b) => position(a) - position(b));
  }

  const rank = (album: string) => {
    const index = ALBUM_COLORS.findIndex(({ name }) => name.toLowerCase() === album.toLowerCase());
    if (index !== -1) return index;
    return album === SINGLES ? ALBUM_COLORS.length + 1 : ALBUM_COLORS.length;
  };

  return Array.from(groups).sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b));
}

interface ComboboxProps {
  onSelect: (song: Song) => void;
  disabled?: boolean;
  isOptionDisabled?: (song: Song) => boolean;
  // for inputs at the bottom of the screen
  opensUpward?: boolean;
  className?: string;
}

export default function SongCombobox({ onSelect, disabled, isOptionDisabled = () => false, opensUpward = false, className }: ComboboxProps) {
  const { songs, songsPending } = useSongs();
  const listId = useId();

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  // on phones, the first tap only opens the list; a second tap brings up the keyboard
  const [keyboard, setKeyboard] = useState(false);
  const tappedWhileOpen = useRef(false);
  const [sort, setSort] = useState<Sort>('album');

  // read on every opening, since the game and the custom heardle modal each have a list
  useEffect(() => {
    if (open) setSort(window.localStorage.getItem(SORT_KEY) === 'az' ? 'az' : 'album');
  }, [open]);

  const changeSort = (next: Sort) => {
    window.localStorage.setItem(SORT_KEY, next);
    setSort(next);
    setActiveIndex(0);
  };

  // keep the highlighted song in view while using the arrow keys
  useEffect(() => {
    document.getElementById(listId)?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [listId, activeIndex, open]);

  const search = normalize(query);
  const isMatch = (song: Song) => (search ? normalize(song.name).includes(search) : song.name.toLowerCase().includes(query.trim().toLowerCase()));
  // grouped from the full list, so filtering doesn't turn an album into a single
  const groups = useMemo(() => groupByAlbum(songs ?? []), [songs]);
  // A-Z is one group without a heading, in the order the API already sorts songs
  const shownGroups: [string | null, Song[]][] = sort === 'az' ? [[null, songs ?? []]] : groups;
  const matchingGroups = shownGroups.map(([album, albumSongs]) => [album, albumSongs.filter(isMatch)] as const).filter(([, albumSongs]) => albumSongs.length > 0);
  // the same songs in display order, for the arrow keys
  const matches = matchingGroups.flatMap(([, albumSongs]) => albumSongs);

  const selectSong = (song: Song) => {
    if (isOptionDisabled(song)) return;

    setQuery('');
    setOpen(false);
    setActiveIndex(0);
    // puts away the on-screen keyboard after picking a song
    if (window.matchMedia('(pointer: coarse)').matches) (document.activeElement as HTMLElement | null)?.blur();

    onSelect(song);
  };

  const handleClick = (e: MouseEvent<HTMLInputElement>) => {
    setOpen(true);
    if (!tappedWhileOpen.current || keyboard) return;

    // phones only show the keyboard on focus, so refocus once the input accepts one
    const input = e.currentTarget;
    input.inputMode = 'search';
    input.blur();
    input.focus();
    setOpen(true);
    setKeyboard(true);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return setOpen(true);

      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex((index) => Math.min(Math.max(index + step, 0), Math.max(matches.length - 1, 0)));
    } else if (e.key === 'Enter' && open && matches[activeIndex]) {
      e.preventDefault();
      selectSong(matches[activeIndex]);
    } else if (e.key === 'Escape' && open) {
      // closes only the list, not a modal around it
      e.preventDefault();
      setOpen(false);
    }
  };

  // focus alone doesn't open the list, since modals focus their first input when shown
  return (
    <div className={cn('relative w-full', className)}>
      <input
        type="text"
        role="combobox"
        aria-label="Select or type"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && matches[activeIndex] ? `${listId}_${matches[activeIndex].id}` : undefined}
        autoComplete="off"
        inputMode={keyboard ? 'search' : 'none'}
        className="input input-primary w-full"
        placeholder="Select or type"
        value={query}
        disabled={songsPending || disabled}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActiveIndex(0);
        }}
        onPointerDown={() => (tappedWhileOpen.current = open)}
        onClick={handleClick}
        onBlur={() => {
          setOpen(false);
          setKeyboard(false);
        }}
        onKeyDown={handleKeyDown}
      />
      {open && (
        <ul
          id={listId}
          role="listbox"
          className={cn('menu flex-nowrap absolute left-0 z-20 w-full overflow-y-auto rounded-box bg-base-200 p-2 shadow-xl', opensUpward ? 'bottom-full mb-2 max-h-64' : 'top-full mt-2 max-h-52')}
          // stops the input from losing focus, which would close the list before the click lands
          onMouseDown={(e) => e.preventDefault()}
        >
          {/* stays in view while the songs scroll */}
          <li role="presentation" className="menu-title sticky -top-2 z-30 -mt-2 bg-base-200 px-0 pt-2">
            <div className="join w-full p-0">
              {SORT_OPTIONS.map(({ id, label }) => (
                <button key={id} type="button" tabIndex={-1} aria-pressed={sort === id} className={cn('btn btn-xs join-item flex-1', sort === id && 'btn-primary')} onClick={() => changeSort(id)}>
                  {label}
                </button>
              ))}
            </div>
          </li>
          {matchingGroups.map(([album, albumSongs]) => (
            <Fragment key={album ?? 'all'}>
              {album !== null && (
                <li role="presentation" className={cn('menu-title relative flex h-9 shrink-0 justify-center overflow-hidden rounded-lg bg-black uppercase text-white')}>
                  {/* singles have no shared cover, so theirs sit side by side */}
                  {album === SINGLES && (
                    <span className="absolute inset-0 flex opacity-40">
                      {albumSongs.map((song) => (
                        <span key={song.id} className="relative flex-1">
                          <Image src={song.cover} alt="" fill loading="eager" sizes="128px" className="object-cover" />
                        </span>
                      ))}
                    </span>
                  )}
                  {/* other releases use a song's cover. unoptimized: Apple serves it at this size already */}
                  {/* dimmed so the name stays readable on light covers; a gradient overlay turns solid under Dark Reader */}
                  {/* loaded eagerly, since phones can leave lazy images in a scrolling list blank until it's touched */}
                  {album !== SINGLES && (
                    <Image src={ALBUM_ART[album] ?? albumSongs[0].cover} alt="" fill loading="eager" sizes="(min-width: 768px) 60vw, 100vw" unoptimized={album in ALBUM_ART} className="object-cover opacity-40" />
                  )}
                  <span className="relative z-10 font-bold [text-shadow:0_1px_3px_rgb(0_0_0/80%)]">{album}</span>
                </li>
              )}
              {albumSongs.map((song) => {
                const index = matches.indexOf(song);
                return (
                  <li key={song.id} id={`${listId}_${song.id}`} role="option" aria-selected={index === activeIndex} aria-disabled={isOptionDisabled(song)} className={cn('scroll-mt-10', isOptionDisabled(song) && 'disabled')}>
                    {/* normal-case keeps song titles as written */}
                    <button type="button" tabIndex={-1} className={cn('normal-case', index === activeIndex && !isOptionDisabled(song) && 'active')} onClick={() => selectSong(song)}>
                      {album === SINGLES && <Image src={song.cover} alt="" width={20} height={20} loading="eager" className="rounded" />}
                      {song.name}
                    </button>
                  </li>
                );
              })}
            </Fragment>
          ))}
          {matches.length === 0 && <li className="disabled"><span>No songs found</span></li>}
        </ul>
      )}
    </div>
  );
}
