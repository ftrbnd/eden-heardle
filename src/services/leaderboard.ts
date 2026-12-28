import { IndividualLeaderboardStat, LeaderboardPage } from '@/utils/types';
import { Prisma } from '@prisma/client';

const LEADERBOARD_ENDPOINT = '/api/leaderboard';
const FIRST_ENDPOINT = '/api/first';

type FirstCompletedWithUserStatistics = Prisma.FirstCompletedDailyGetPayload<{
  select: { userId: true; user: { select: { id: true; statistics: { select: { firstStreak: true } } } } };
}>;

export const getLeaderboard = async (type: IndividualLeaderboardStat['type'], offset: number) => {
  try {
    const response = await fetch(`${LEADERBOARD_ENDPOINT}?${new URLSearchParams({ type, offset: String(offset) })}`, {
      cache: 'no-store'
    });
    if (!response.ok) throw new Error('Failed to get leaderboard');

    const page: LeaderboardPage = await response.json();
    return page;
  } catch (err) {
    throw new Error(`Failed to get leaderboard`);
  }
};

export const getFirstCompletedDaily = async () => {
  try {
    const response = await fetch(FIRST_ENDPOINT, {
      cache: 'no-store'
    });
    if (!response.ok) throw new Error('Failed to get FirstCompletedDaily');

    const { first }: { first: FirstCompletedWithUserStatistics } = await response.json();
    return first;
  } catch (err) {
    throw new Error(`Failed to get FirstCompletedDaily`);
  }
};
