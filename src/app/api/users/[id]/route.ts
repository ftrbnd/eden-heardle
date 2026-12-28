import prisma from '@/utils/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(_req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { id } = params;
  if (!id) return NextResponse.json({ error: 'User id is required' }, { status: 400 });

  try {
    const user = await prisma.user.findUnique({
      where: {
        id
      },
      // anyone can call this, so never add the email
      select: {
        id: true,
        name: true,
        image: true
      }
    });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    return NextResponse.json({ user }, { status: 200 });
  } catch (err) {
    console.log(err);
    return NextResponse.json(err, { status: 400 });
  }
}
