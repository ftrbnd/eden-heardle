'use client';

import useSongs from '@/hooks/useSongs';
import { ALBUM_ART } from '@/utils/trackOrder';
import { faRotateRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Song } from '@prisma/client';
import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { GuessCard } from '../GuessCard';

const pickRandom = (songs: Song[]) => songs[Math.floor(Math.random() * songs.length)];

// an answer, a guess from the same album and a guess from a different one
function pickExample(songs: Song[]) {
  const withAlbumMates = songs.filter((song) => songs.some((other) => other.id !== song.id && other.album === song.album));
  if (!withAlbumMates.length) return null;

  const answer = pickRandom(withAlbumMates);
  const sameAlbum = pickRandom(songs.filter((song) => song.id !== answer.id && song.album === answer.album));
  const otherAlbum = pickRandom(songs.filter((song) => song.album !== answer.album));

  return { answer, guesses: otherAlbum ? [sameAlbum, otherAlbum] : [sameAlbum] };
}

export default function RulesExample() {
  const { songs } = useSongs();
  const [example, setExample] = useState<ReturnType<typeof pickExample>>(null);

  // picked in the browser, so the server and the first render agree
  useEffect(() => {
    if (songs) setExample((current) => current ?? pickExample(songs));
  }, [songs]);

  if (!example) return <div className="skeleton h-40 w-full"></div>;

  const { answer, guesses } = example;
  // a new key for each example, so the old one fades out before the new one fades in
  const key = [answer, ...guesses].map((song) => song.id).join();
  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.2 } };

  return (
    <div>
      <p className="font-bold text-lg pb-2">Example</p>
      {/* the album art sits behind the answer, like the album headings in the song list */}
      <div className="relative flex h-[54px] w-full items-center justify-between gap-2 overflow-hidden rounded-box bg-black pl-4 pr-3 text-white">
        {/* only the song fades, so the button stays put */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={key} className="flex min-w-0 flex-1 self-stretch items-center" {...fade}>
            <Image src={ALBUM_ART[answer.album ?? ''] ?? answer.cover} alt="" fill loading="eager" sizes="(min-width: 640px) 448px, 100vw" unoptimized={(answer.album ?? '') in ALBUM_ART} className="object-cover opacity-40" />
            <h3 className="normal-case relative z-10 truncate [text-shadow:0_1px_3px_rgb(0_0_0/80%)]">
              <span className="font-bold">
                {answer.name} ({answer.album})
              </span>
            </h3>
          </motion.div>
        </AnimatePresence>
        <button type="button" className="btn btn-ghost btn-sm btn-square relative z-10 shrink-0 text-white" aria-label="New example" onClick={() => songs && setExample(pickExample(songs))}>
          <FontAwesomeIcon icon={faRotateRight} className="h-4 w-4" />
        </button>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={key} className="grid grid-rows-2 gap-2 py-2" {...fade}>
          {guesses.map((song) => (
            <GuessCard key={song.id} name={song.name} album={song.album || ''} cover={song.cover} correctStatus={song.album === answer.album ? 'ALBUM' : 'WRONG'} showAnimation={false} showTooltip />
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
