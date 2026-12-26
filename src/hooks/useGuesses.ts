import { GuessedSong, Song } from '@prisma/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { createId } from '@paralleldrive/cuid2';
import { GuessType } from '@/utils/types';
import { finishedHeardle } from '@/utils/helpers';
import useLocalUser from './useLocalUser';
import { getGuessedSongs } from '@/services/users';
import { checkDailyGuess } from '@/services/songs';

const useGuesses = () => {
  const { data: session, status: sessionStatus } = useSession();
  const localUser = useLocalUser();
  const queryClient = useQueryClient();

  const { data: sessionGuesses, isLoading: initialLoadingSessionGuesses } = useQuery<GuessedSong[]>({
    queryKey: ['guesses'],
    queryFn: () => getGuessedSongs(session?.user.id),
    enabled: session?.user.id !== null && session?.user.id !== undefined,
    refetchInterval: 30000, // 30 seconds,
    refetchIntervalInBackground: true
  });

  // the server checks the guess and saves it, along with statistics once the game ends
  const guessMutation = useMutation({
    mutationFn: async ({ song, day }: { song: Song; day: number | null }): Promise<GuessedSong[]> => (await checkDailyGuess(song.id, day)).guesses,
    onMutate: async ({ song }) => {
      await queryClient.cancelQueries({ queryKey: ['guesses'] });

      const prevGuesses = queryClient.getQueryData<GuessedSong[]>(['guesses']);
      // shown right away, with the result filled in by the response
      queryClient.setQueryData<GuessedSong[]>(['guesses'], [...(prevGuesses ?? []), { ...song, correctStatus: 'PENDING', id: createId(), guessListId: createId() }]);

      return { prevGuesses };
    },
    onError: (error, _variables, context) => {
      console.log('GUESS MUTATION ERROR: ', error);
      queryClient.setQueryData(['guesses'], context?.prevGuesses);
    },
    onSuccess: async (newGuesses) => {
      queryClient.setQueryData(['guesses'], newGuesses);

      if (finishedHeardle(newGuesses)) {
        await Promise.all(['stats', 'leaderboard', 'first'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
      }
    }
  });

  // throws with a message to show the player if the guess wasn't accepted
  const submitGuess = async (song: Song, day: number | null) => {
    try {
      if (session) {
        await guessMutation.mutateAsync({ song, day });
      } else {
        await localUser.submitGuess(song, day);
      }
    } catch (err) {
      // the day may have changed
      queryClient.invalidateQueries({ queryKey: ['daily'] });
      queryClient.invalidateQueries({ queryKey: ['guesses'] });
      throw err;
    }
  };

  const getGuessType = (): GuessType => (session ? 'session' : 'local');

  return { guesses: session ? sessionGuesses ?? [] : localUser.guesses, loadingGuesses: sessionStatus === 'loading' || initialLoadingSessionGuesses, guessType: getGuessType(), submitGuess };
};

export default useGuesses;
