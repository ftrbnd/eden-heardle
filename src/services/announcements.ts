import { Announcement } from '@/utils/redis';

const announcementsUrlEndpoint = '/api/announcements';

export const getAnnouncement = async () => {
  try {
    const response = await fetch(announcementsUrlEndpoint, {
      cache: 'no-store'
    });
    if (!response.ok) throw new Error('Failed to get announcements');

    const { announcements }: { announcements: Announcement[] } = await response.json();
    // a query can't resolve to undefined, so no announcement is null
    return announcements[0] ?? null;
  } catch (err) {
    throw new Error('Failed to get announcements');
  }
};
