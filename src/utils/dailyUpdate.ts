import { redis } from './redis';

// set by eden-heardle-server while it switches to the next day's song
const KEY = 'daily_update';

export const isDailyUpdating = async () => {
  try {
    return (await redis.exists(KEY)) > 0;
  } catch (error) {
    console.log('Failed to check for the daily update: ', error);
    return false;
  }
};
