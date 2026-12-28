import { options } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/utils/db';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const id = params.id;
  if (!id) return NextResponse.json({ error: 'User id is required' }, { status: 400 });

  // someone else's guesses would reveal the answer
  const session = await getServerSession(options);
  if (session?.user.id !== id) return NextResponse.json({ error: 'You can only see your own guesses' }, { status: 403 });

  try {
    const user = await prisma.user.findUnique({
      where: {
        id
      },
      select: {
        guesses: {
          select: {
            songs: true
          }
        }
      }
    });
    if (!user) return NextResponse.json({ error: 'Failed to find user' }, { status: 404 });

    return NextResponse.json({ guesses: user.guesses?.songs }, { status: 200 });
  } catch (err) {
    return NextResponse.json(err, { status: 400 });
  }
}
