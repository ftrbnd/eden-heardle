import { isDailyUpdating } from '@/utils/dailyUpdate';
import prisma from '@/utils/db';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(_request: NextRequest) {
  try {
    // never add the name, album, cover or duration here: any of them gives the answer away
    const dailySong = await prisma.dailySong.findUnique({
      where: {
        id: '0'
      },
      select: {
        heardleDay: true,
        link: true
      }
    });
    if (!dailySong) return NextResponse.json({ error: 'Daily song not found' }, { status: 404 });

    return NextResponse.json({ dailySong: dailySong && { ...dailySong, updating: await isDailyUpdating() } }, { status: 200 });
  } catch (err) {
    return NextResponse.json(err, { status: 400 });
  }
}
