import prisma from '@/utils/db';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { id } = params;
  if (!id) return NextResponse.json({ error: 'Custom Heardle id is required' }, { status: 400 });

  try {
    const customHeardle = await prisma.customHeardle.findUnique({
      where: {
        id
      }
    });
    if (!customHeardle) return NextResponse.json({ error: 'Custom Heardle song not found' }, { status: 404 });

    return NextResponse.json({ customHeardle }, { status: 200 });
  } catch (err) {
    return NextResponse.json(err, { status: 400 });
  }
}
