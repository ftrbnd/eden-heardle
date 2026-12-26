import { options } from '@/app/api/auth/[...nextauth]/options';
import { NEW_DAY_MESSAGE, createGuessToken, getCorrectStatus, getDailyAnswer, readGuessToken, recordGuess } from '@/utils/dailyGame';
import { isDailyUpdating } from '@/utils/dailyUpdate';
import { UPDATING_MESSAGE } from '@/utils/helpers';
import prisma from '@/utils/db';
import { clearCachedLeaderboard } from '@/utils/leaderboardCache';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { songId, day, token }: { songId?: string; day?: number | null; token?: string } = await req.json();
    if (!songId) return NextResponse.json({ error: 'Song id is required' }, { status: 400 });

    if (await isDailyUpdating()) return NextResponse.json({ error: UPDATING_MESSAGE }, { status: 503 });

    const session = await getServerSession(options);

    if (session?.user.id) {
      const result = await recordGuess(session.user.id, songId, day);
      if ('error' in result) return NextResponse.json({ error: result.error }, { status: result.status });

      // a finished game shows up in the leaderboard
      if (result.finished) await clearCachedLeaderboard();

      return NextResponse.json({ guesses: result.guesses }, { status: 200 });
    }

    const [song, answer] = await Promise.all([prisma.song.findUnique({ where: { id: songId } }), getDailyAnswer()]);
    if (!song || !answer) return NextResponse.json({ error: 'Song not found' }, { status: 404 });

    if (day !== answer.heardleDay) return NextResponse.json({ error: NEW_DAY_MESSAGE }, { status: 409 });

    const previous = readGuessToken(token, answer.heardleDay);
    if (previous.solved || previous.count >= 6) return NextResponse.json({ error: "Today's Heardle is already finished" }, { status: 403 });

    const correctStatus = getCorrectStatus(song, answer);
    const next = createGuessToken({ day: answer.heardleDay, count: previous.count + 1, solved: correctStatus === 'CORRECT' });

    return NextResponse.json({ correctStatus, token: next }, { status: 200 });
  } catch (err) {
    console.log('Failed to check guess: ', err);
    return NextResponse.json({ error: 'Failed to check guess' }, { status: 400 });
  }
}
