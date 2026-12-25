import { GuessCardSkeletons } from '@/components/GuessCardSkeletons';
import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';

export default function LoadingPlayPage() {
  return (
    <div className="flex flex-col items-center h-full justify-between">
      {/* Navbar */}
      <div className="navbar bg-base-200">
        <div className="navbar-start">
          <div className="dropdown">
            <label tabIndex={0} className="btn btn-ghost lg:hidden">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" />
              </svg>
            </label>
          </div>
          <Link href={'/'} className="btn btn-ghost normal-case text-xl">
            EDEN Heardle
          </Link>
        </div>
        <div className="navbar-center hidden lg:flex"></div>

        {/* children are modal server components, stats modal is client component */}

        <div className="navbar-end menu menu-horizontal px-1">
          <li>
            <label className="swap swap-rotate">
              <input type="checkbox" />
              <FontAwesomeIcon icon={faMoon} className="w-6 h-6 swap-on" />
              <FontAwesomeIcon icon={faSun} className="w-6 h-6 swap-off" />
            </label>
          </li>
        </div>
      </div>

      <div className="flex-1 flex w-full justify-center items-center md:grid md:grid-cols-3 md:gap-16 md:place-items-center">
        <div className="grid grid-rows-2-auto place-items-center gap-1 px-4 h-full w-full md:max-w-md pt-4 md:col-start-2">
          {/* 6 shimmering guess card placeholders */}
          <div className="grid grid-rows-6 w-full gap-2" role="status" aria-label="Loading">
            <GuessCardSkeletons />
          </div>
          {/* second row, as in play/content, so the cards sit where they will mid-game */}
          <div></div>
        </div>
      </div>
      <div className="grid grid-rows-2-auto flex-col gap-2 items-center w-full card shadow-2xl px-4 pb-4">
        {/* SongSelectInput placeholder, so the play area above has its final height */}
        <div className="skeleton h-12 w-full md:w-3/5 xl:w-2/5 place-self-center"></div>
        {/* Audio Player */}
        <div className="flex flex-col items-center gap-2 w-full">
          <progress className="progress progress-primary w-full md:w-3/5 xl:w-2/5"></progress>

          <div className="flex justify-between pt-2 w-full md:w-3/5 xl:w-2/5">
            <kbd className="kbd">00:00</kbd>
            <button className="btn btn-ghost btn-disabled">
              <span className="loading loading-ring loading-md"></span>
            </button>
            <kbd className="kbd">00:06</kbd>
          </div>
        </div>
      </div>
    </div>
  );
}
