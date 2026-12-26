import AuthSessionProvider from '@/context/AuthSessionProvider';
import TanstackProvider from '@/context/TanstackProvider';
import NextThemesProvider from '@/context/NextThemesProvider';
import './globals.css';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { LocalUserProvider } from '@/context/LocalUserProvider';
import { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { ALBUM_STORAGE_KEY, DEFAULT_ALBUM } from '@/utils/albumColors';
import { clientEnv } from '@/utils/env';
import { AdsProvider } from '@/context/AdsProvider';

const peace = localFont({ src: './fonts/peace2020.woff2', fallback: ['Arial', 'sans-serif'] });

export const metadata: Metadata = {
  title: 'EDEN Heardle',
  description: 'Get 6 chances to guess the EDEN song'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* applies the saved album color before first paint */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.dataset.accent = localStorage.getItem('${ALBUM_STORAGE_KEY}') || '${DEFAULT_ALBUM}'` }} />
        <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientEnv.NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID}`} crossOrigin="anonymous" />
      </head>
      <body className={peace.className}>
        <NextThemesProvider>
          <AuthSessionProvider>
            <TanstackProvider>
              <LocalUserProvider>
                <AdsProvider>
                  {children}
                  <Analytics />
                  <SpeedInsights />
                </AdsProvider>
              </LocalUserProvider>
            </TanstackProvider>
          </AuthSessionProvider>
        </NextThemesProvider>
        <Analytics />
      </body>
    </html>
  );
}
