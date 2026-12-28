'use client';

import ModalBox from './ModalBox';
import { getFirstCompletedDaily, getLeaderboard } from '@/services/leaderboard';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import UserAvatar from '@/components/UserAvatar';
import { useEffect, useRef, useState } from 'react';
import SignInButton from '../buttons/SignInButton';
import ProfileModal from './ProfileModal';
import { faGem } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { statusSquares } from '@/utils/helpers';
import { getStats } from '@/services/users';
import { IndividualLeaderboardStat, LeaderboardUser } from '@/utils/types';

function ProfileColumn({ user, isFirst, streak }: { user: LeaderboardUser; isFirst: boolean; streak?: number }) {
  const [showProfile, setShowProfile] = useState(false);

  const queryClient = useQueryClient();

  const prefetchUserStats = async () => {
    await queryClient.prefetchQuery({
      queryKey: ['stats', user.id],
      queryFn: () => getStats(user.id)
    });
  };

  return (
    <td className="flex-1">
      <div onMouseOver={prefetchUserStats} onClick={() => setShowProfile(true)} className="flex items-center space-x-3 rounded hover:cursor-pointer hover:bg-base-200">
        <div className="avatar p-2">
          <div className="mask mask-squircle w-8 h-8">
            <UserAvatar src={user.image} alt={`${user.name}'s Avatar`} size={48} />
          </div>
        </div>
        <div className="flex gap-2 justify-center items-center text">
          <div className="font-bold max-w-36 truncate">{user.name}</div>
          {user.earlySupporter && (
            <div className="tooltip" data-tip="Early Supporter">
              <FontAwesomeIcon className="w-3 h-3 text-accent" icon={faGem} />
            </div>
          )}
          {isFirst && <div className="badge badge-secondary">First {`${streak && streak > 1 ? `(${streak})` : ''}`}</div>}
        </div>
      </div>
      {showProfile && <ProfileModal user={user} showProfile={showProfile} setShowProfile={setShowProfile} />}
    </td>
  );
}

const LoadingTableRow = () => {
  return (
    <tr className="flex gap-4 items-center h-12 w-full p-2 rounded-box shadow-md bg-base-200">
      <th className="skeleton w-8 h-8"></th>
      <td className="skeleton flex-1 h-8"></td>
      <td className="skeleton w-16 h-8 text-right"></td>
    </tr>
  );
};

type StatTableProps = {
  type: IndividualLeaderboardStat['type'];
  stat?: IndividualLeaderboardStat[];
  isPending: boolean;
  isOpen: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  loadMore: () => void;
};

const StatTable = ({ type, stat, isPending, isOpen, hasMore, isLoadingMore, loadMore }: StatTableProps) => {
  const getEmptyTableNotice = () => {
    if (!stat) return 'Statistics unavailable';

    switch (type) {
      case 'Today':
        return "No one has completed today's Heardle yet";
      case 'WinPct':
        return 'No one has won a game yet';
      case 'Accuracy':
        return 'No one has completed a game yet';
      case 'CurStrk':
        return 'There are no active streaks';
      case 'MaxStrk':
        return 'No max streaks available yet';
    }
  };

  const { data: firstCompletedDaily } = useQuery({
    queryKey: ['first'],
    queryFn: getFirstCompletedDaily,
    enabled: isOpen,
    refetchInterval: 30000 // 30 seconds
  });

  if (isPending)
    return (
      <table className="w-full">
        <tbody className="w-full flex flex-col gap-4 md:gap-4 items-center">
          <LoadingTableRow />
          <LoadingTableRow />
          <LoadingTableRow />
          <LoadingTableRow />
          <LoadingTableRow />
        </tbody>
      </table>
    );

  return (
    <table className="w-full">
      <tbody className="w-full flex flex-col gap-2 md:gap-4 items-center">
        {stat && stat.length > 0 ? (
          stat.map((stat, index) => (
            <tr key={`${stat.type}-${index}`} className="flex items-center w-full bg-base-200 rounded-box px-2 shadow-md">
              <th className="w-8">{index + 1}</th>
              <ProfileColumn user={stat.user} isFirst={stat.user.id === firstCompletedDaily?.userId} streak={firstCompletedDaily?.user?.statistics?.firstStreak} />
              <td className="text-right"> {stat.type === 'Today' ? statusSquares(stat.data) : stat.data}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td className="p-0 text-center h-14">{getEmptyTableNotice()}</td>
          </tr>
        )}
        {hasMore && (
          <tr>
            <td className="p-0">
              <button type="button" className="btn btn-ghost btn-sm" onClick={loadMore} disabled={isLoadingMore}>
                {isLoadingMore ? <span className="loading loading-spinner loading-sm" aria-label="Loading"></span> : 'Load more'}
              </button>
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};

function Tabs({ isOpen }: { isOpen: boolean }) {
  const [activeTab, setActiveTab] = useState<IndividualLeaderboardStat['type']>('Today');

  const {
    data: leaderboard,
    isPending: leaderboardPending,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage
  } = useInfiniteQuery({
    queryKey: ['leaderboard', activeTab],
    queryFn: ({ pageParam }) => getLeaderboard(activeTab, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset,
    enabled: isOpen,
    refetchInterval: 30000 // 30 seconds
  });

  return (
    <div className="flex flex-col gap-2">
      {/* stays put while the list scrolls under it; the negative offsets cover the modal's top padding */}
      <div className="sticky -top-6 z-10 -mt-6 pt-6 pb-2 flex flex-col gap-2 bg-base-100">
        <h3 className="font-bold text-lg">Leaderboard</h3>
        <div className="max-sm:carousel rounded-box w-full">
          <div role="tablist" className="tabs tabs-boxed max-sm:carousel-item bg-base-300">
            <p role="tab" className={`tab h-12 text-xs ${activeTab === 'Today' && 'tab-active'}`} onClick={() => setActiveTab('Today')}>
              Today
            </p>
            <p role="tab" className={`tab h-12 text-xs ${activeTab === 'WinPct' && 'tab-active'}`} onClick={() => setActiveTab('WinPct')}>
              Win Percentage
            </p>
            <p role="tab" className={`tab h-12 text-xs ${activeTab === 'Accuracy' && 'tab-active'}`} onClick={() => setActiveTab('Accuracy')}>
              Accuracy
            </p>
            <p role="tab" className={`tab h-12 text-xs ${activeTab === 'CurStrk' && 'tab-active'}`} onClick={() => setActiveTab('CurStrk')}>
              Current Streaks
            </p>
            <p role="tab" className={`tab h-12 text-xs ${activeTab === 'MaxStrk' && 'tab-active'}`} onClick={() => setActiveTab('MaxStrk')}>
              Max Streaks
            </p>
          </div>
        </div>
      </div>
      <StatTable
        stat={leaderboard?.pages.flatMap((page) => page.entries)}
        isPending={leaderboardPending}
        type={activeTab}
        isOpen={isOpen}
        hasMore={hasNextPage}
        isLoadingMore={isFetchingNextPage}
        loadMore={() => fetchNextPage()}
      />
    </div>
  );
}

export default function LeaderboardModal() {
  const { data: session } = useSession();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  // <dialog> has no "open" event, so watch the attribute that showModal() and close() toggle
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const observer = new MutationObserver(() => setIsOpen(dialog.open));
    observer.observe(dialog, { attributeFilter: ['open'] });

    return () => observer.disconnect();
  }, []);

  return (
    <dialog ref={dialogRef} id="leaderboard_modal" className="modal modal-middle">
      <ModalBox className="h-[70dvh] sm:h-3/5">
        <Tabs isOpen={isOpen} />
        {!session && (
          <>
            <div className="divider mb-0"></div>
            <div className="flex flex-col items-center">
              <p>Your stats are not stored in the cloud without an account</p>
            </div>
            <div className="divider mt-0"></div>
            <div className="flex flex-col items-end">
              <SignInButton />
            </div>
          </>
        )}
      </ModalBox>

      <form method="dialog" className="modal-backdrop">
        <button>Close</button>
      </form>
    </dialog>
  );
}
