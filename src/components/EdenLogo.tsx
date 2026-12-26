import Image from 'next/image';

interface LogoProps {
  height: number;
  width: number;
}

// inverted by CSS in dark mode: the server can't know the theme, so picking a file in JS mismatches on load
export default function EdenLogo({ height, width }: LogoProps) {
  return <Image className="self-center [[data-theme=dark]_&]:invert" src="/icon-black.png" alt="EDEN logo" height={height} width={width} />;
}
