import ModalBox from './ModalBox';
import { faGem } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useQuery } from '@tanstack/react-query';
import UserAvatar from '@/components/UserAvatar';
import { useEffect, useRef, MouseEvent } from 'react';
import StatsGrid from '../StatsGrid';
import { getStats } from '@/services/users';
import { LeaderboardUser } from '@/utils/types';

export default function ProfileModal({ user, showProfile, setShowProfile }: { user: LeaderboardUser; showProfile: boolean; setShowProfile: (show: boolean) => void }) {
  const modalRef = useRef<HTMLDialogElement | null>(null);

  const { data: userStats, isPending } = useQuery({
    queryKey: ['stats', user.id],
    queryFn: () => getStats(user.id)
  });

  useEffect(() => {
    if (showProfile) {
      modalRef.current?.showModal();
    } else {
      modalRef.current?.close();
    }
  }, [showProfile, user.id]);

  const closeModal = (e: MouseEvent) => {
    e.preventDefault();
    setShowProfile(false);
  };

  return (
    <dialog ref={modalRef} id={`profile_${user.id}_modal`} className="modal modal-middle">
      <ModalBox className="min-w-min max-h-[80dvh]">
        <div className="grid grid-cols-2">
          <div className="flex justify-start items-center gap-2">
            <div className="tooltip" data-tip={user.name}>
              <h3 className="font-bold text-2xl place-self-start self-center max-w-64 truncate">{user.name}</h3>
            </div>
            {user.earlySupporter && (
              <div className="tooltip" data-tip="Early Supporter">
                <FontAwesomeIcon className="w-6 h-6 text-accent" icon={faGem} />
              </div>
            )}
          </div>
          <div className="avatar place-self-end">
            <div className="w-16 rounded-full">
              <UserAvatar src={user.image} alt={`${user.name}'s Avatar`} size={100} />
            </div>
          </div>
        </div>
        {/* empty cards hold their place while loading, so the modal doesn't jump */}
        {(isPending || userStats) && <StatsGrid stats={userStats} userId={user.id} loading={isPending} />}
      </ModalBox>

      <form method="dialog" className="modal-backdrop">
        <button onClick={(e) => closeModal(e)}>Close</button>
      </form>
    </dialog>
  );
}
