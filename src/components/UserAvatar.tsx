'use client';

import { cn } from '@/utils/helpers';
import Image from 'next/image';
import { useState } from 'react';

interface UserAvatarProps {
  src?: string | null;
  alt: string;
  size: number;
}

export default function UserAvatar({ src, alt, size }: UserAvatarProps) {
  // remember which URL failed, so a refreshed one gets another try
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const showLogo = !src || src === failedSrc;

  // inverting the black logo by 75% gives a light gray, and the padding keeps round masks from clipping it
  return <Image className={cn(showLogo && 'p-[12%] invert-[75%]')} src={showLogo ? '/icon-black.png' : src} alt={alt} height={size} width={size} onError={() => setFailedSrc(src ?? null)} />;
}
