'use client';

import { faGear } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Session } from 'next-auth';
import { useSession } from 'next-auth/react';
import UserAvatar from '@/components/UserAvatar';
import { ReactNode, Suspense, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import ColorSelect from '@/components/buttons/ColorSelect';
import ThemeButton from '../../../components/buttons/ThemeButton';
import StatsModal from '../../../components/modals/StatsModal';
import { LinkButton, ModalButton } from '@/components/buttons/RedirectButton';
import SignOutButton from '@/components/buttons/SignOutButton';
import { onCustomHeardlePage } from '@/utils/helpers';

export function ProfileDropdown({ session }: { session: Session | null }) {
  return (
    <div className="dropdown dropdown-end">
      <label tabIndex={0} className="btn btn-ghost btn-circle avatar">
        <div className="w-10 rounded-full">
          <UserAvatar src={session?.user.image} size={100} alt={`Avatar of ${session?.user.name}`} />
        </div>
      </label>
      <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
        <ModalButton title="Settings" modalId="settings_modal" />
        <li>
          <SignOutButton styled={false} />
        </li>
      </ul>
    </div>
  );
}

// an icon on phones, where there isn't room for the word
export function SettingsButton() {
  return (
    <ModalButton title="" modalId="settings_modal">
      <FontAwesomeIcon icon={faGear} className="w-6 h-6 sm:hidden" />
      <span className="sr-only sm:not-sr-only">Settings</span>
    </ModalButton>
  );
}

export function Tabs() {
  const pathname = usePathname();

  return (
    <>
      <ModalButton title="Rules" modalId="rules_modal" />
      {pathname === '/play' && (
        <>
          <ModalButton title="Statistics" modalId="stats_modal" />
          <ModalButton title="Leaderboard" modalId="leaderboard_modal" />
        </>
      )}
      {(pathname === '/play' || onCustomHeardlePage(pathname)) && <ModalButton title="Custom" modalId="custom_heardle_modal" />}
      {pathname !== '/play/unlimited' && <LinkButton title="Unlimited" href="/play/unlimited" />}
    </>
  );
}

// useSearchParams() client-renders everything up to the nearest Suspense boundary, so keep it in its own
function OpenRulesFromUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const openRules = useSearchParams().get('rules');

  useEffect(() => {
    if (openRules !== 'true') return;

    const modal = document.getElementById('rules_modal') as HTMLDialogElement;
    if (!modal.open) modal.showModal();

    // remove the query param once the modal is open
    router.replace(pathname);
  }, [openRules, pathname, router]);

  return null;
}

export default function Navbar({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  return (
    <div className="navbar bg-base-200">
      <div className="navbar-start">
        <div className="dropdown">
          <label tabIndex={0} className="btn btn-ghost lg:hidden">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" />
            </svg>
            {/* <div className="badge badge-primary badge-xs badge-success"></div> */}
          </label>
          <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
            <Tabs />
          </ul>
        </div>
        <Link href={'/'} className="btn btn-ghost text-xl text-primary px-2 lg:px-4">
          EDEN Heardle
        </Link>
      </div>

      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1">
          <Tabs />
        </ul>
      </div>

      {/* children are modal server components, stats modal is client component */}
      {children}
      <StatsModal />
      <Suspense fallback={null}>
        <OpenRulesFromUrl />
      </Suspense>

      <div className="navbar-end menu menu-horizontal px-1">
        {/* not in list items, so the menu's styles don't apply to the group */}
        <div className="join self-center">
          <ThemeButton />
          <ColorSelect />
        </div>
        {session ? <ProfileDropdown session={session} /> : <SettingsButton />}
      </div>
    </div>
  );
}
