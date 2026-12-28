import prisma from '@/utils/db';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const userId = params.id;
  if (!userId) return NextResponse.json({ error: 'User id is required' }, { status: 400 });

  try {
    const stats = await prisma.statistics.findUnique({
      where: {
        userId
      }
    });
    if (!stats) return NextResponse.json({ error: 'Failed to find user stats' }, { status: 404 });

    return NextResponse.json({ stats }, { status: 200 });
  } catch (err) {
    return NextResponse.json(err, { status: 400 });
  }
}
