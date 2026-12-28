import prisma from '@/utils/db';
import { NextResponse } from 'next/server';

// Next 14 built this once per deploy by default; keep it that way
export const dynamic = 'force-static';

export async function GET() {
  try {
    const songs = await prisma.song.findMany();
    if (!songs) return NextResponse.json({ error: 'Songs collection not found' }, { status: 404 });

    const sortedSongs = songs.sort((a, b) => {
      if (a.name.toLowerCase() < b.name.toLowerCase()) return -1;
      if (a.name.toLowerCase() > b.name.toLowerCase()) return 1;
      return 0;
    });

    return NextResponse.json({ songs: sortedSongs }, { status: 200 });
  } catch (err) {
    return NextResponse.json(err, { status: 400 });
  }
}
