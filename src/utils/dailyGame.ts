import prisma from '@/utils/db';
import { serverEnv } from '@/utils/env/server';
import { Prisma } from '@prisma/client';
import { createHmac, timingSafeEqual } from 'crypto';
import { CorrectStatus, DailyAnswer } from './types';

// Everything here uses the daily answer, so it must only run on the server.

export const getDailyAnswer = () => prisma.dailySong.findUnique({ where: { id: '0' } });

export const toAnswer = ({ name, album, cover }: DailyAnswer): DailyAnswer => ({ name, album, cover });

export function getCorrectStatus(guess: { name: string; album: string | null }, answer: { name: string; album: string | null }): CorrectStatus {
  if (guess.name === answer.name) return 'CORRECT';
  return guess.album && guess.album === answer.album ? 'ALBUM' : 'WRONG';
}

// Signed out players have no record in the database, so they carry a signed count of their guesses.
export interface GuessToken {
  day: number | null;
  count: number;
  solved: boolean;
}

const sign = (payload: string) => createHmac('sha256', serverEnv.NEXTAUTH_SECRET).update(`guess:${payload}`).digest('base64url');

export function createGuessToken(token: GuessToken) {
  const payload = Buffer.from(JSON.stringify(token)).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

// a missing, altered or previous day's token counts as no guesses yet
export function readGuessToken(value: string | null | undefined, day: number | null): GuessToken {
  const empty = { day, count: 0, solved: false };
  const [payload, signature] = (value ?? '').split('.');
  if (!payload || !signature) return empty;

  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return empty;

  const token: GuessToken = JSON.parse(Buffer.from(payload, 'base64url').toString());
  return token.day === day ? token : empty;
}

async function recordResult(tx: Prisma.TransactionClient, userId: string, songs: { correctStatus: string }[]) {
  const stats = await tx.statistics.findUnique({ where: { userId } });
  if (!stats) return;

  const greenSquareIndex = songs.findIndex((song) => song.correctStatus === 'CORRECT');
  const won = greenSquareIndex !== -1;
  const currentStreak = won ? stats.currentStreak + 1 : 0;
  let firstStreak = stats.firstStreak;

  // only a win counts towards being the first of the day
  if (won) {
    const alreadyCompleted = await tx.firstCompletedDaily.findFirst();
    if (alreadyCompleted) {
      firstStreak = 0;
    } else {
      await tx.firstCompletedDaily.create({ data: { userId } });
      firstStreak += 1;
    }
  }

  await tx.statistics.update({
    where: { userId },
    data: {
      gamesPlayed: stats.gamesPlayed + 1,
      gamesWon: won ? stats.gamesWon + 1 : stats.gamesWon,
      currentStreak,
      maxStreak: Math.max(stats.maxStreak, currentStreak),
      accuracy: stats.accuracy + (won ? 6 - greenSquareIndex : 0),
      firstStreak
    }
  });
}

export const isFinished = (songs: { correctStatus: string }[]) => songs.length >= 6 || songs.some((song) => song.correctStatus === 'CORRECT');

export const NEW_DAY_MESSAGE = 'A new Heardle is out, try your guess again';

// saves a signed in user's guess, and their statistics once the game ends
export async function recordGuess(userId: string, songId: string, day: number | null | undefined) {
  return prisma.$transaction(
    async (tx) => {
      const [song, answer, guesses] = await Promise.all([
        tx.song.findUnique({ where: { id: songId } }),
        tx.dailySong.findUnique({ where: { id: '0' } }),
        tx.guesses.findUnique({ where: { userId }, include: { songs: true } })
      ]);
      if (!song || !answer || !guesses) return { error: 'Failed to find the song or your guesses', status: 404 } as const;
      // the guess was meant for a different day's song
      if (day !== answer.heardleDay) return { error: NEW_DAY_MESSAGE, status: 409 } as const;
      if (isFinished(guesses.songs)) return { error: "Today's Heardle is already finished", status: 403 } as const;
      if (guesses.songs.some((guess) => guess.name === song.name)) return { error: 'Song already guessed', status: 409 } as const;

      const correctStatus = getCorrectStatus(song, answer);
      const { songs } = await tx.guesses.update({
        where: { userId },
        data: { songs: { create: { name: song.name, album: song.album, cover: song.cover, correctStatus } } },
        include: { songs: true }
      });

      const finished = isFinished(songs);
      if (finished) {
        await tx.guesses.update({ where: { userId }, data: { completedAt: new Date() } });
        await recordResult(tx, userId, songs);
      }

      return { guesses: songs, finished } as const;
    },
    // stops simultaneous requests from going past six guesses or counting a game twice
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 15000 }
  );
}
