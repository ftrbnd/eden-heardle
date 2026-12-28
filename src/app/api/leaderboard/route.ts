import prisma from '@/utils/db';
import { cacheLeaderboard, getCachedLeaderboard } from '@/utils/leaderboardCache';
import { IndividualLeaderboardStat, LeaderboardStats } from '@/utils/types';
import { GuessedSong } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';

// at most one decimal place, so whole numbers stay whole
const toPercent = (ratio: number) => Math.round(ratio * 1000) / 10;

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 25;

// which list of the cached leaderboard each tab reads from
const LISTS: Record<IndividualLeaderboardStat['type'], keyof LeaderboardStats> = {
  Today: 'today',
  WinPct: 'winPercentages',
  Accuracy: 'accuracies',
  CurStrk: 'currentStreaks',
  MaxStrk: 'maxStreaks'
};

const isTab = (type: string | null): type is IndividualLeaderboardStat['type'] => type !== null && Object.hasOwn(LISTS, type);

function guessStatuses(songs: GuessedSong[]): string[] {
  const statuses: string[] = [];

  for (const song of songs) {
    statuses.push(song.correctStatus);
  }

  return statuses;
}

// returns every entry of every tab, which is what gets cached
async function buildLeaderboard(): Promise<LeaderboardStats> {
  // fetch every user's guesses up front rather than querying once per user
  const allStats = await prisma.statistics.findMany({
    include: {
      user: {
        // only expose public profile fields, never email
        select: {
          id: true,
          name: true,
          image: true,
          earlySupporter: true,
          guesses: {
            include: {
              songs: true
            }
          }
        }
      }
    }
  });
  const leaderboard: LeaderboardStats = {
    today: [],
    winPercentages: [],
    accuracies: [],
    currentStreaks: [],
    maxStreaks: []
  };

  for (const userStat of allStats) {
    const { guesses: userGuesses, ...user } = userStat.user;

    if (!userGuesses) throw new Error('Failed to find user guesses from userStat');

    // daily stats
    if (userGuesses.songs.length === 6 || userGuesses.songs.at(-1)?.correctStatus === 'CORRECT') {
      leaderboard.today.push({
        data: guessStatuses(userGuesses.songs),
        user,
        type: 'Today'
      });
    }

    // win percentages and accuracies (minimum of 2 games played)
    if (userStat.gamesPlayed >= 2) {
      leaderboard.winPercentages.push({
        data: toPercent((userStat?.gamesWon ?? 0) / (userStat?.gamesPlayed || 1)),
        user,
        type: 'WinPct'
      });

      leaderboard.accuracies.push({
        data: toPercent((userStat.accuracy ?? 0) / (userStat.gamesPlayed * 6)),
        user,
        type: 'Accuracy'
      });
    }

    // current streaks (streaks start at 2)
    if (userStat.currentStreak >= 2) {
      leaderboard.currentStreaks.push({
        data: userStat.currentStreak,
        user,
        type: 'CurStrk'
      });
    }

    // max streaks
    if (userStat.maxStreak >= 2) {
      leaderboard.maxStreaks.push({
        data: userStat.maxStreak,
        user,
        type: 'MaxStrk'
      });
    }
  }

  return leaderboard;
}

// the order has to be the same on every request, or entries get repeated or skipped between pages
async function sortedEntries(leaderboard: LeaderboardStats, type: IndividualLeaderboardStat['type']) {
  const entries: IndividualLeaderboardStat[] = [...leaderboard[LISTS[type]]];

  // lower is better for today: the number of the guess that got it, or last if none did
  const rank = (entry: IndividualLeaderboardStat) => {
    if (entry.type !== 'Today') return -entry.data;
    const index = entry.data.indexOf('CORRECT');
    return index === -1 ? 99 : index;
  };
  entries.sort((a, b) => rank(a) - rank(b) || a.user.id.localeCompare(b.user.id));

  // whoever completed today's heardle first goes at the top, even if they'd otherwise be on a later page
  if (type === 'Today') {
    const first = await prisma.firstCompletedDaily.findFirst({ select: { userId: true } });
    entries.sort((a, b) => Number(b.user.id === first?.userId) - Number(a.user.id === first?.userId));
  }

  return entries;
}

export async function GET(request: NextRequest) {
  try {
    const type = request.nextUrl.searchParams.get('type');
    const offset = Number(request.nextUrl.searchParams.get('offset') ?? 0);
    if (!isTab(type) || !Number.isInteger(offset) || offset < 0) return NextResponse.json({ error: 'Invalid type or offset' }, { status: 400 });

    let leaderboard = await getCachedLeaderboard();
    if (!leaderboard) {
      leaderboard = await buildLeaderboard();
      await cacheLeaderboard(leaderboard);
    }

    const entries = await sortedEntries(leaderboard, type);
    const end = offset + PAGE_SIZE;

    return NextResponse.json({ entries: entries.slice(offset, end), nextOffset: end < entries.length ? end : null }, { status: 200 });
  } catch (err) {
    return NextResponse.json(err, { status: 400 });
  }
}
