import { options } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/utils/db';
import { clientEnv } from '@/utils/env/client';
import { serverEnv } from '@/utils/env/server';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
// creating one downloads and trims the song
export const maxDuration = 60;

// only the server's token lets a request through, so the user id comes from the session and can't be faked
const forwardToServer = (method: 'POST' | 'DELETE', body: object) =>
  fetch(`${clientEnv.NEXT_PUBLIC_EXPRESS_URL}/heardles/custom`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${serverEnv.DISCORD_CLIENT_SECRET}`
    },
    body: JSON.stringify(body),
    cache: 'no-store'
  });

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(options);
    if (!session?.user.id) return NextResponse.json({ error: 'Sign in to create a Custom Heardle' }, { status: 401 });

    const { songId, startTime }: { songId?: string; startTime?: number } = await req.json();
    if (!songId || typeof startTime !== 'number') return NextResponse.json({ error: 'Song id and start time are required' }, { status: 400 });

    // looked up here, so the client can't make up song details
    const song = await prisma.song.findUnique({ where: { id: songId } });
    if (!song) return NextResponse.json({ error: 'Song not found' }, { status: 404 });
    if (!Number.isInteger(startTime) || startTime < 0 || startTime > Math.max((song.duration ?? 0) - 6, 0)) {
      return NextResponse.json({ error: 'Invalid start time' }, { status: 400 });
    }

    const response = await forwardToServer('POST', { song, startTime, userId: session.user.id });
    if (!response.ok) return NextResponse.json({ error: 'Failed to create Custom Heardle' }, { status: response.status });

    return NextResponse.json(await response.json(), { status: 200 });
  } catch (err) {
    console.log('Failed to create Custom Heardle: ', err);
    return NextResponse.json({ error: 'Failed to create Custom Heardle' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(options);
    if (!session?.user.id) return NextResponse.json({ error: 'Sign in to delete your Custom Heardle' }, { status: 401 });

    const { heardleId }: { heardleId?: string } = await req.json();
    if (!heardleId) return NextResponse.json({ error: 'Heardle id is required' }, { status: 400 });

    // the server only deletes it if it belongs to this user
    const response = await forwardToServer('DELETE', { heardleId, userId: session.user.id });
    if (!response.ok) return NextResponse.json({ error: 'Failed to delete Custom Heardle' }, { status: response.status });

    return NextResponse.json(await response.json(), { status: 200 });
  } catch (err) {
    console.log('Failed to delete Custom Heardle: ', err);
    return NextResponse.json({ error: 'Failed to delete Custom Heardle' }, { status: 400 });
  }
}
