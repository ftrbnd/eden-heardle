'use client';

import useDailySong from '@/hooks/useDailySong';
import { GUESS_TOKEN_KEY, checkDailyGuess } from '@/services/songs';
import { CorrectStatus, LocalUser, LocalGuessedSong, LocalStatistics, LocalUserState } from '@/utils/types';
import { Song } from '@prisma/client';
import { PropsWithChildren, createContext, useEffect, useState } from 'react';

const initialUser: LocalUser = {
  statistics: {
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    maxStreak: 0,
    accuracy: 0
  },
  guesses: [],
  name: 'anon'
};

export const LocalUserContext = createContext<LocalUserState | null>(null);

export const LocalUserProvider = (props: PropsWithChildren) => {
  const [user, setUser] = useState<LocalUser>(initialUser);
  const [pendingGuess, setPendingGuess] = useState<LocalGuessedSong | null>(null);

  const { dailySong } = useDailySong();

  useEffect(() => {
    const localUser = localStorage.getItem('eden_heardle_user');

    if (localUser) {
      setUser(JSON.parse(localUser));
    } else {
      localStorage.setItem('eden_heardle_user', JSON.stringify(initialUser));
      setUser(initialUser);
    }
  }, []);

  useEffect(() => {
    if (user !== initialUser) {
      localStorage.setItem('eden_heardle_user', JSON.stringify(user));
    }
  }, [user]);

  useEffect(() => {
    if (dailySong) {
      const lastLoggedIn = localStorage.getItem('eden_heardle_last_logged_in');
      const today = dailySong.heardleDay!;

      if (lastLoggedIn !== null && lastLoggedIn !== undefined) {
        // check streaks and reset guesses
        const lastDay = parseInt(lastLoggedIn);
        if (lastDay < today) {
          if (localStorage.getItem('eden_heardle_user')) {
            const oldUser: LocalUser = JSON.parse(localStorage.getItem('eden_heardle_user')!);

            const completedLastHeardle = oldUser.guesses.at(-1)?.correctStatus === 'CORRECT';

            const oldStats = { ...oldUser.statistics };
            const newStats: LocalStatistics = {
              gamesPlayed: oldStats.gamesPlayed,
              gamesWon: oldStats.gamesWon,
              currentStreak: completedLastHeardle ? oldStats.currentStreak : 0,
              maxStreak: oldStats.maxStreak,
              accuracy: oldStats.accuracy
            };

            setUser((prevUser) => ({
              name: prevUser.name,
              guesses: [],
              statistics: newStats
            }));

            localStorage.setItem(
              'eden_heardle_user',
              JSON.stringify({
                name: oldUser.name,
                guesses: [],
                statistics: newStats
              })
            );
          }

          localStorage.setItem('eden_heardle_last_logged_in', JSON.stringify(today));
        }
      } else {
        localStorage.setItem('eden_heardle_last_logged_in', JSON.stringify(today));
      }
    }
  }, [dailySong]);

  const updateGuesses = (guess: LocalGuessedSong) => {
    /**
     * Only runs when a user completes the game
     * @param guessedSong whether the user guessed the song within 6 attempts
     */
    function updateStatistics(guessedSong: boolean, finalGuesses: LocalGuessedSong[]) {
      const oldStats = { ...user.statistics };

      // find index of first green square
      const greenSquareIndex = finalGuesses.findIndex((guess) => guess.correctStatus === 'CORRECT');

      // calculate accuracy for this game [0,6]
      const gameAccuracy = greenSquareIndex === -1 ? 0 : 6 - greenSquareIndex;

      const newStats: LocalStatistics = {
        gamesPlayed: oldStats.gamesPlayed + 1,
        gamesWon: guessedSong ? oldStats.gamesWon + 1 : oldStats.gamesWon,
        currentStreak: guessedSong ? oldStats.currentStreak + 1 : 0,
        maxStreak: Math.max(oldStats.maxStreak, guessedSong ? oldStats.currentStreak + 1 : 0),
        accuracy: oldStats.accuracy + gameAccuracy
      };

      setUser((prevUser) => ({
        name: prevUser.name,
        guesses: prevUser.guesses,
        statistics: newStats
      }));

      localStorage.setItem(
        'eden_heardle_user',
        JSON.stringify({
          name: user.name,
          guesses: user.guesses,
          statistics: newStats
        })
      );
    }

    const newGuesses = [...user.guesses];
    newGuesses.push(guess);

    setUser((prevUser) => ({
      name: prevUser.name,
      statistics: prevUser.statistics,
      guesses: newGuesses
    }));
    localStorage.setItem(
      'eden_heardle_user',
      JSON.stringify({
        name: user.name,
        statistics: user.statistics,
        guesses: newGuesses
      })
    );

    if (newGuesses.at(-1)?.correctStatus === 'CORRECT') {
      updateStatistics(true, newGuesses);
    } else if (newGuesses.length === 6 && newGuesses.at(-1)?.correctStatus !== 'CORRECT') {
      updateStatistics(false, newGuesses);
    }
  };

  // shows the guess right away, and saves it once the server has checked it
  const submitGuess = async (song: Song, day: number | null) => {
    const guess = { name: song.name, album: song.album ?? '', cover: song.cover };
    setPendingGuess({ ...guess, correctStatus: 'PENDING' });

    try {
      const { correctStatus, token }: { correctStatus: CorrectStatus; token: string } = await checkDailyGuess(song.id, day);
      localStorage.setItem(GUESS_TOKEN_KEY, token);
      updateGuesses({ ...guess, correctStatus });
    } finally {
      setPendingGuess(null);
    }
  };

  const guesses = pendingGuess ? [...user.guesses, pendingGuess] : user.guesses;

  // FOR DEV ONLY:
  // const reset = () => {
  //   localStorage.setItem('eden_heardle_last_logged_in', '0');
  //   localStorage.setItem('eden_heardle_user', JSON.stringify(initialUser));
  //   setUser(initialUser);
  // };

  // const resetGuesses = () => {
  //   setUser((prevUser) => ({
  //     name: prevUser.name,
  //     guesses: [],
  //     statistics: prevUser.statistics
  //   }));

  //   localStorage.setItem(
  //     'eden_heardle_user',
  //     JSON.stringify({
  //       name: user.name,
  //       guesses: [],
  //       statistics: user.statistics
  //     })
  //   );
  // };

  return <LocalUserContext.Provider value={{ statistics: user.statistics, guesses, name: user.name, submitGuess }}>{props.children}</LocalUserContext.Provider>;
};
