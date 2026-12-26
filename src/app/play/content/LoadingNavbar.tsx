'use client';

import { ModalButton } from '@/components/buttons/RedirectButton';
import ColorSelect from '@/components/buttons/ColorSelect';
import ThemeButton from '@/components/buttons/ThemeButton';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { ProfileDropdown, Tabs } from './Navbar';

// Mirrors Navbar, without the modals. Links that open them do nothing until the page has loaded
export default function LoadingNavbar() {
  const { data: session } = useSession();

  return (
    <div className="navbar bg-base-200">
      <div className="navbar-start">
        <div className="dropdown">
          <label tabIndex={0} className="btn btn-ghost lg:hidden">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" />
            </svg>
          </label>
        </div>
        <Link href={'/'} className="btn btn-ghost text-xl px-2 lg:px-4">
          EDEN Heardle
        </Link>
      </div>

      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1 pointer-events-none">
          <Tabs />
        </ul>
      </div>

      <div className="navbar-end menu menu-horizontal px-1">
        <div className="join self-center">
          <ThemeButton />
          <ColorSelect />
        </div>
        <div className="contents pointer-events-none">{session ? <ProfileDropdown session={session} /> : <ModalButton title="Settings" modalId="settings_modal" />}</div>
      </div>
    </div>
  );
}
