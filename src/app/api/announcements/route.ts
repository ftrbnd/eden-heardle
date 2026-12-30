import { redis, redisSchema } from '@/utils/redis';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const showBanner = await redis.get('show_banner');
    const text = await redis.get('text');
    const link = await redis.get('link');
    const status = await redis.get('status');

    // nothing has been set yet, such as on a fresh database, so there's no banner to show
    if ([showBanner, text, link, status].includes(null)) return NextResponse.json({ announcements: [] }, { status: 200 });

    const announcement = redisSchema.parse({ showBanner, text, link, status });

    return NextResponse.json({ announcements: [announcement] }, { status: 200 });
  } catch (err) {
    return NextResponse.json(err, { status: 400 });
  }
}
