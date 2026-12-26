import { options } from '@/app/api/auth/[...nextauth]/options';
import { getDailyAnswer, isFinished, readGuessToken, toAnswer } from '@/utils/dailyGame';
import prisma from '@/utils/db';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// only tells players who have finished today's game
export async function GET(req: NextRequest) {
  try {
    const answer = await getDailyAnswer();
    if (!answer) return NextResponse.json({ error: 'Daily song not found' }, { status: 404 });

    const session = await getServerSession(options);
    let finished: boolean;

    if (session?.user.id) {
      const guesses = await prisma.guesses.findUnique({ where: { userId: session.user.id }, include: { songs: true } });
      finished = isFinished(guesses?.songs ?? []);
    } else {
      const token = readGuessToken(req.headers.get('x-guess-token'), answer.heardleDay);
      finished = token.solved || token.count >= 6;
    }
    if (!finished) return NextResponse.json({ error: "Finish today's Heardle first" }, { status: 403 });

    return NextResponse.json({ answer: toAnswer(answer) }, { status: 200 });
  } catch (err) {
    console.log('Failed to get the daily answer: ', err);
    return NextResponse.json({ error: 'Failed to get the answer' }, { status: 400 });
  }
}
