'use client';

import SongCombobox from '@/components/SongCombobox';
import useGuesses from '@/hooks/useGuesses';
import { DailyHeardle, LocalGuessedSong } from '@/utils/types';
import { UPDATING_MESSAGE, finishedHeardle } from '@/utils/helpers';
import { createId } from '@paralleldrive/cuid2';
import { Song, CustomHeardle, GuessedSong, UnlimitedHeardle } from '@prisma/client';
import { useEffect, useState, Dispatch, SetStateAction } from 'react';

interface SelectProps {
  // the daily song doesn't include its name: the server checks those guesses
  heardleSong?: DailyHeardle | CustomHeardle | UnlimitedHeardle;
  songPending: boolean;
  guesses: GuessedSong[] | LocalGuessedSong[];
  setOtherGuesses?: Dispatch<SetStateAction<GuessedSong[]>>;
}

export default function SongSelectInput({ heardleSong, songPending, guesses, setOtherGuesses }: SelectProps) {
  const { submitGuess } = useGuesses();
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!notice) return;

    const timeout = setTimeout(() => setNotice(''), 5000);
    return () => clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (guesses && finishedHeardle(guesses) && !setOtherGuesses) {
      const modal = document.getElementById('stats_modal') as HTMLDialogElement;
      if (!modal.open) modal.showModal();
    }
  }, [guesses, setOtherGuesses]);

  const updating = !!heardleSong && 'updating' in heardleSong && heardleSong.updating;
  const message = updating ? UPDATING_MESSAGE : notice;

  // disable the song if it has already been selected, a guess is being checked or the game is over
  const disableOption = (song: Song) => {
    return guesses.some((guess) => guess.name === song.name || guess.correctStatus === 'PENDING') || finishedHeardle(guesses);
  };

  const selectSong = (selectedSong: Song) => {
    if (!setOtherGuesses) {
      setNotice('');
      submitGuess(selectedSong, (heardleSong as DailyHeardle).heardleDay)
        // the loading message follows the daily song, so it isn't kept as a notice
        .catch((err: Error) => setNotice(err.message === UPDATING_MESSAGE ? '' : err.message));
      return;
    }

    // unlimited and custom heardles aren't ranked, so they're checked here
    const answer = heardleSong as CustomHeardle | UnlimitedHeardle;
    const correctStatus = selectedSong.name === answer.name ? 'CORRECT' : selectedSong.album === answer.album ? 'ALBUM' : 'WRONG';

    setOtherGuesses((prev) => [...prev, { ...selectedSong, correctStatus, id: createId(), guessListId: createId() }]);
  };

  return (
    <div className="flex w-full flex-col items-center gap-1">
      {message && (
        <p role="alert" className="text-sm text-warning">
          {message}
        </p>
      )}
      <SongCombobox className="md:w-3/5 xl:w-2/5" opensUpward disabled={songPending || !heardleSong || updating} isOptionDisabled={disableOption} onSelect={selectSong} />
    </div>
  );
}
