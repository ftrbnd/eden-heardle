'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export default function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // the server doesn't know the theme, so wait until mounted to reflect it
  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === 'dark';

  return (
    <label className="btn join-item swap swap-rotate !inline-grid place-content-center pl-2 pr-1 bg-base-200 border-0 hover:bg-base-300">
      <input type="checkbox" aria-label="Dark mode" checked={isDark} onChange={() => setTheme(isDark ? 'light' : 'dark')} />
      <FontAwesomeIcon icon={faMoon} className="w-6 h-6 swap-on" />
      <FontAwesomeIcon icon={faSun} className="w-6 h-6 swap-off" />
    </label>
  );
}
