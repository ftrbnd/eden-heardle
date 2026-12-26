import { DailyAnswer, DailyHeardle } from '@/utils/types';
import { Song } from '@prisma/client';

const songsUrlEndpoint = '/api/songs';

export const getSongs = async () => {
  try {
    const response = await fetch(songsUrlEndpoint, {
      cache: 'no-store'
    });
    if (!response.ok) throw new Error('Failed to get songs collection');

    const { songs }: { songs: Song[] } = await response.json();
    return songs;
  } catch (err) {
    throw new Error('Failed to get songs collection');
  }
};

export const getDailySong = async () => {
  try {
    const response = await fetch(`${songsUrlEndpoint}/daily`, {
      cache: 'no-store'
    });
    if (!response.ok) throw new Error('Failed to get daily song');

    const { dailySong }: { dailySong: DailyHeardle } = await response.json();
    return dailySong;
  } catch (err) {
    throw new Error('Failed to get daily song');
  }
};

// signed out players prove they've finished with this
export const GUESS_TOKEN_KEY = 'eden_heardle_guess_token';

export const checkDailyGuess = async (songId: string, day: number | null) => {
  const response = await fetch(`${songsUrlEndpoint}/daily/guess`, {
    method: 'POST',
    body: JSON.stringify({ songId, day, token: window.localStorage.getItem(GUESS_TOKEN_KEY) }),
    cache: 'no-store'
  });
  if (!response.ok) {
    const { error } = await response.json().catch(() => ({}));
    throw new Error(error ?? 'Failed to check guess');
  }

  return response.json();
};

export const getDailyAnswer = async () => {
  const response = await fetch(`${songsUrlEndpoint}/daily/answer`, {
    headers: { 'x-guess-token': window.localStorage.getItem(GUESS_TOKEN_KEY) ?? '' },
    cache: 'no-store'
  });
  if (!response.ok) throw new Error('Failed to get the answer');

  const { answer }: { answer: DailyAnswer } = await response.json();
  return answer;
};
