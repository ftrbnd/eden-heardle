'use client';

import AudioPlayer from './AudioPlayer';
import Navbar from '@/app/play/content/Navbar';
import { ReactNode, useState } from 'react';
import { GuessCard } from '@/components/GuessCard';
import { GuessCardSkeletons } from '@/components/GuessCardSkeletons';
import SongSelectInput from '@/app/play/content/SongSelectInput';
import { AnimatePresence } from 'framer-motion';
import useGuesses from '@/hooks/useGuesses';
import useDailySong from '@/hooks/useDailySong';
import { correctlyGuessedHeardle, finishedHeardle } from '@/utils/helpers';
import WelcomeCard from '@/app/play/content/WelcomeCard';
import ResultCard from './ResultCard';
import AnnouncementBanner from './AnnouncementBanner';
import { useQuery } from '@tanstack/react-query';
import { getAnnouncement } from '@/services/announcements';
import { getDailyAnswer } from '@/services/songs';
import Banner from '@/components/ads/Banner';
import useAds from '@/hooks/useAds';

export default function PlayContent({ children }: { children: ReactNode }) {
  const { data: announcement } = useQuery({
    queryKey: ['announcement'],
    queryFn: getAnnouncement
  });

  const [showBanner, setShowBanner] = useState(true);

  const { guesses, loadingGuesses } = useGuesses();
  const { dailySong, dailySongPending } = useDailySong();
  const { preference } = useAds();

  // the server only hands out the answer once the game is over
  const { data: dailyAnswer } = useQuery({
    queryKey: ['answer', dailySong?.heardleDay],
    queryFn: getDailyAnswer,
    enabled: !loadingGuesses && !!dailySong && finishedHeardle(guesses)
  });

  // guesses that were there when loading finished fade in; ones made afterwards slide up
  const [loadedCount, setLoadedCount] = useState<number | null>(null);
  if (!loadingGuesses && (loadedCount === null || guesses.length < loadedCount)) setLoadedCount(guesses.length);

  const remainingGuesses = new Array<string>(6 - guesses.length).fill('');

  return (
    <div className="flex flex-col items-center h-full justify-between">
      {announcement?.showBanner && showBanner && <AnnouncementBanner setShowBanner={setShowBanner} />}
      <Navbar>{children}</Navbar>
      <div className="flex-1 flex w-full justify-center items-center md:grid md:grid-cols-[1fr_minmax(0,calc(60%+0.8rem))_1fr] xl:grid-cols-[1fr_minmax(0,calc(40%+1.2rem))_1fr] md:gap-16 md:place-items-center">
        <Banner desktopOnly data-ad-slot="7787337789" data-ad-format="autorelaxed" />
        <div className="grid grid-rows-2-auto place-items-center gap-1 px-4 h-full w-full pt-4 md:col-start-2">
          <AnimatePresence>
            <div className={`grid ${guesses?.length === 0 ? 'grid-rows-1' : preference ? 'auto-rows-auto' : 'grid-rows-6'} w-full gap-2 place-self-center`}>
              {loadingGuesses || !guesses ? (
                <GuessCardSkeletons />
              ) : (
                <>
                  {guesses.map((song, index) => (
                    <GuessCard key={index} name={song.name} album={song.album || ''} cover={song.cover} correctStatus={song.correctStatus} showAnimation={true} fadeIn={loadedCount === null || index < loadedCount} />
                  ))}
                  {guesses.length === 0 && <WelcomeCard heardleDay={dailySong?.heardleDay} />}
                  {finishedHeardle(guesses) && remainingGuesses.map((_, index) => <Banner key={`ad-${index}`} data-ad-slot="3330886325" data-ad-format="auto" data-full-width-responsive="true" isGuessCard />)}
                </>
              )}
            </div>
          </AnimatePresence>

          {finishedHeardle(guesses) ? (
            <ResultCard song={dailyAnswer} guessedSong={correctlyGuessedHeardle(guesses)} />
          ) : (
            <div></div>
          )}
        </div>
        <Banner desktopOnly data-ad-slot="7787337789" data-ad-format="autorelaxed" />
      </div>
      <div className="grid grid-rows-2-auto flex-col gap-2 items-center w-full card shadow-2xl px-4 pb-4">
        <SongSelectInput heardleSong={dailySong} songPending={dailySongPending} guesses={guesses} />
        <AudioPlayer song={dailySong} songPending={dailySongPending || loadingGuesses || !guesses} guesses={guesses} />
      </div>
    </div>
  );
}
