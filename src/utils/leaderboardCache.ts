import { redis } from './redis';
import { LeaderboardStats } from './types';

// The key, TTL, and cached shape are shared with eden-heardle-server
const KEY = 'leaderboard';
const TTL_SECONDS = 60;

// Cache failures are logged and swallowed so that the leaderboard still works without Redis
export const getCachedLeaderboard = async (): Promise<LeaderboardStats | null> => {
  try {
    const cached = await redis.get(KEY);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.log('Failed to read leaderboard cache: ', error);
    return null;
  }
};

export const cacheLeaderboard = async (leaderboard: LeaderboardStats) => {
  try {
    await redis.set(KEY, JSON.stringify(leaderboard), 'EX', TTL_SECONDS);
  } catch (error) {
    console.log('Failed to write leaderboard cache: ', error);
  }
};

export const clearCachedLeaderboard = async () => {
  try {
    await redis.del(KEY);
  } catch (error) {
    console.log('Failed to clear leaderboard cache: ', error);
  }
};
