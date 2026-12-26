'use client';

import { useTheme } from 'next-themes';
import Image from 'next/image';

interface LogoProps {
  height: number;
  width: number;
}

export default function EdenLogo({ height, width }: LogoProps) {
  // resolvedTheme also covers the "system" setting, where theme is never 'dark'
  const { resolvedTheme } = useTheme();

  return <Image className="self-center" src={`${resolvedTheme === 'dark' ? '/icon-white.png' : '/icon-black.png'}`} alt="EDEN logo" height={height} width={width} />;
}
