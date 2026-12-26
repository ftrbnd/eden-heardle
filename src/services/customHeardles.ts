import { CustomHeardle, Song } from '@prisma/client';

const CUSTOM_HEARDLE_ENDPOINT_NEXT = '/api/customHeardles';

export const getOtherCustomHeardle = async (heardleId: string) => {
  const response = await fetch(`${CUSTOM_HEARDLE_ENDPOINT_NEXT}/${heardleId}`);
  if (response.status === 404) throw new Error('This Custom Heardle no longer exists');
  if (!response.ok) throw new Error('Failed to get this Custom Heardle');

  const { customHeardle }: { customHeardle: CustomHeardle } = await response.json();
  return customHeardle;
};

export const createCustomHeardle = async (song: Song, startTime: number) => {
  try {
    const response = await fetch(CUSTOM_HEARDLE_ENDPOINT_NEXT, {
      method: 'POST',
      body: JSON.stringify({ songId: song.id, startTime })
    });
    if (!response.ok) throw new Error('Failed to create Custom Heardle');

    const { link }: { link: string } = await response.json();
    return link;
  } catch (err) {
    throw new Error('Failed to create Custom Heardle');
  }
};

export const deleteCustomHeardle = async (heardleId: string) => {
  try {
    const response = await fetch(CUSTOM_HEARDLE_ENDPOINT_NEXT, {
      method: 'DELETE',
      body: JSON.stringify({ heardleId })
    });
    if (!response.ok) throw new Error('Failed to delete Custom Heardle');

    const data = await response.json();
    return data;
  } catch (err) {
    throw new Error('Failed to delete Custom Heardle');
  }
};
