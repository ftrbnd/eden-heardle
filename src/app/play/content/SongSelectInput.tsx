'use client';

import SongCombobox from '@/components/SongCombobox';
import useGuesses from '@/hooks/useGuesses';
import { LocalGuessedSong } from '@/utils/types';
import { finishedHeardle } from '@/utils/helpers';
import { createId } from '@paralleldrive/cuid2';
import { Song, DailySong, CustomHeardle, GuessedSong, UnlimitedHeardle } from '@prisma/client';
import { useEffect, Dispatch, SetStateAction } from 'react';

interface SelectProps {
  heardleSong?: DailySong | CustomHeardle | UnlimitedHeardle;
  songPending: boolean;
  guesses: GuessedSong[] | LocalGuessedSong[];
  setOtherGuesses?: Dispatch<SetStateAction<GuessedSong[]>>;
}

export default function SongSelectInput({ heardleSong, songPending, guesses, setOtherGuesses }: SelectProps) {
  const { submitGuess } = useGuesses();

  useEffect(() => {
    if (guesses && finishedHeardle(guesses) && !setOtherGuesses) {
      const modal = document.getElementById('stats_modal') as HTMLDialogElement;
      if (!modal.open) modal.showModal();
    }
  }, [guesses, setOtherGuesses]);

  // disable the song if it has already been selected or the user has completed today's heardle
  const disableOption = (song: Song) => {
    return guesses.some((guess) => guess.name === song.name) || finishedHeardle(guesses);
  };

  const selectSong = (selectedSong: Song) => {
    function getCorrectStatus(song: Song) {
      return song.name === heardleSong?.name ? 'CORRECT' : song?.album === heardleSong?.album ? 'ALBUM' : 'WRONG';
    }

    if (!setOtherGuesses) {
      submitGuess(selectedSong, getCorrectStatus(selectedSong));
    } else {
      setOtherGuesses((prev) => [...prev, { ...selectedSong, correctStatus: getCorrectStatus(selectedSong), id: createId(), guessListId: createId() }]);
    }
  };

  return (
    <SongCombobox
      className="md:w-3/5 xl:w-2/5 place-self-center"
      opensUpward
      disabled={songPending || !heardleSong}
      isOptionDisabled={disableOption}
      onSelect={selectSong}
    />
  );
}
