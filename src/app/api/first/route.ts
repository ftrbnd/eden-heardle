import prisma from '@/utils/db';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const first = await prisma.firstCompletedDaily.findMany({
      // anyone can call this, so never return the whole user, which has their email
      select: {
        userId: true,
        user: {
          select: {
            id: true,
            statistics: {
              select: {
                firstStreak: true
              }
            }
          }
        }
      }
    });
    if (!first) return NextResponse.json({ error: 'Failed to find FirstCompletedDaily' }, { status: 404 });

    return NextResponse.json({ first: first[0] ?? null }, { status: 200 });
  } catch (err) {
    return NextResponse.json(err, { status: 400 });
  }
}
