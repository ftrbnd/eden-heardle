'use client';

import ModalBox from './ModalBox';
import { faCheck, faCloudArrowUp, faLink, faTrash, faUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Song } from '@prisma/client';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { CSSProperties, MouseEvent, useState } from 'react';
import SignInButton from '../buttons/SignInButton';
import { motion } from 'framer-motion';
import useCustomHeardle from '@/hooks/useCustomHeardle';
import SongCombobox from '../SongCombobox';
import useSongs from '@/hooks/useSongs';

interface CardProps {
  selectedSong: Song;
}

function SelectedSongCard({ selectedSong }: CardProps) {
  return (
    // the song art sits behind the name, like the card for an existing heardle
    <div className="card image-full isolate shrink-0 overflow-hidden bg-base-200 shadow-xl w-full">
      <figure className="relative">
        <Image src={selectedSong.cover} alt="" fill sizes="(min-width: 640px) 448px, 100vw" style={{ objectFit: 'cover' }} />
      </figure>
      <div className="card-body">
        <Link href={selectedSong.link} target="_blank" className="card-title text-left link link-primary w-full">
          {selectedSong.name}
          <FontAwesomeIcon icon={faUpRightFromSquare} className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
  const formattedSeconds = remainingSeconds < 10 ? `0${remainingSeconds}` : remainingSeconds;

  return `${formattedMinutes}:${formattedSeconds}`;
};

interface RangeProps {
  // lets a <label> name the slider
  id?: string;
  duration: number;
  startTime: number;
  // leave out to only show the clip
  onChange?: (startTime: number) => void;
}

// the thumb is the 6 second clip itself, so its start and end move together
function RangePicker({ id, duration, startTime, onChange }: RangeProps) {
  const max = Math.max(duration - 6, 0);
  const progress = max ? startTime / max : 0;
  // as wide as 6 seconds of the song, but never too small to grab
  const clipWidth = `max(${duration ? Math.min(600 / duration, 100) : 0}%, 2rem)`;

  return (
    <div className="w-full">
      {/* sits over the clip, staying inside the track at both ends */}
      <p className="relative flex w-max items-center gap-1 pb-1 text-sm whitespace-nowrap" style={{ left: `${progress * 100}%`, transform: `translateX(-${progress * 100}%)` }}>
        <kbd className="kbd kbd-sm">{formatTime(startTime)}</kbd>-<kbd className="kbd kbd-sm">{formatTime(startTime + 6)}</kbd>
      </p>
      <input
        type="range"
        id={id}
        aria-label={id ? undefined : 'Selected range'}
        aria-valuetext={`${formatTime(startTime)} to ${formatTime(startTime + 6)}`}
        className={`clip-range ${onChange ? '' : 'clip-range-readonly'}`}
        style={{ '--clip-width': clipWidth } as CSSProperties}
        min={0}
        max={max}
        step="1"
        value={startTime}
        onChange={(e) => onChange?.(parseInt(e.target.value))}
        disabled={!duration || !onChange}
      />
      <div className="flex justify-between pt-1">
        <kbd className="kbd kbd-xs">{formatTime(0)}</kbd>
        <kbd className="kbd kbd-xs">{formatTime(duration)}</kbd>
      </div>
    </div>
  );
}

export default function CustomHeardleModal() {
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [startTime, setStartTime] = useState<number>(0);

  const [error, setError] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const { data: session } = useSession();
  const customHeardle = useCustomHeardle();
  const { songs } = useSongs();

  // a new start time picked for the existing heardle, not saved yet
  const [newStartTime, setNewStartTime] = useState<number | null>(null);
  const [confirming, setConfirming] = useState(false);
  const rangeChanged = newStartTime !== null && newStartTime !== customHeardle.data?.startTime;

  const changeRange = (time: number | null) => {
    setNewStartTime(time);
    setConfirming(false);
  };

  // a heardle can't be edited and each user can only have one, so the old one is deleted first
  const sendUpdateRequest = async () => {
    const song = songs?.find((song) => song.name === customHeardle.data?.name);
    if (!song || newStartTime === null) return setError("Couldn't update the range");

    try {
      await customHeardle.remove();
    } catch (error: any) {
      return setError(error.message);
    }

    // the create form takes over from here, so keep the choice in it in case creating fails
    setSelectedSong(song);
    setStartTime(newStartTime);
    changeRange(null);
    setError('');

    try {
      await customHeardle.create(song, newStartTime);
      setSelectedSong(null);
    } catch (error: any) {
      setError('Your old Heardle was deleted, but the new one failed. Press Generate to try again.');
    }
  };

  const handleSelection = (song: Song) => {
    setSelectedSong(song);
    setStartTime(0);
  };

  const sendCreateRequest = async () => {
    if (!selectedSong) {
      return setError('Please select a song');
    }
    if (!session?.user.id) {
      return setError('Please sign in to create a Custom Heardle');
    }

    try {
      const newLink = await customHeardle.create(selectedSong, startTime);
      // the server always links to the live site, so keep only its path
      await navigator.clipboard.writeText(`${window.location.origin}${new URL(newLink).pathname}`);

      setSelectedSong(null);
      setError('');
    } catch (error: any) {
      setError(error.message);
    }
  };

  const sendDeleteRequest = async () => {
    if (!customHeardle.data) {
      return setError('No custom Heardle found');
    }
    if (!session?.user.id) {
      return setError('Please sign in to delete this Custom Heardle');
    }

    try {
      await customHeardle.remove();

      changeRange(null);
      setSelectedSong(null);
      setError('');
    } catch (error: any) {
      setError(error.message);
    }
  };

  const copyToClipboard = async (e: MouseEvent) => {
    e.preventDefault();
    if (copied || !customHeardle.data) return;

    setCopied(true);

    await navigator.clipboard.writeText(`${window.location.origin}/play/${customHeardle.data?.id}`);

    setTimeout(() => {
      setCopied(false);
    }, 3000);
  };

  return (
    <dialog id="custom_heardle_modal" className="modal modal-middle">
      <ModalBox className="h-min max-h-[80dvh]">
        <h3 className="font-bold text-lg">
          {'Custom Heardle '}
          {/* <span className="badge badge-md badge-warning">{'Temporarily disabled'}</span> */}
        </h3>
        {customHeardle.data ? (
          <>
            {/* the song art sits behind the details, like the result card */}
            <div className="card image-full isolate shrink-0 overflow-hidden bg-base-200 shadow-xl mt-4">
              <figure className="relative">
                <Image src={customHeardle.data.cover} alt="" fill sizes="(min-width: 640px) 448px, 100vw" style={{ objectFit: 'cover' }} />
              </figure>
              <div className="card-body">
                <h2 className="card-title">{customHeardle.data.name}</h2>
                <span className="label-text font-semibold uppercase">Selected Range</span>
                <RangePicker duration={customHeardle.data.duration ?? 0} startTime={newStartTime ?? customHeardle.data.startTime} onChange={changeRange} />
              </div>
            </div>
            {/* below the card, where the buttons have the full width */}
            <div className="flex flex-col gap-2 mt-4">
              {rangeChanged && !confirming && (
                <button onClick={() => setConfirming(true)} className="btn btn-sm btn-primary self-center">
                  Update range
                  <FontAwesomeIcon icon={faCloudArrowUp} />
                </button>
              )}
              {rangeChanged && confirming && (
                <div className="flex flex-col items-center gap-2">
                  <p className="text-xs text-center">This replaces your Heardle, so its old link will stop working</p>
                  <div className="join">
                    <button onClick={() => changeRange(null)} className="btn btn-sm btn-outline join-item">
                      Cancel
                    </button>
                    <button onClick={sendUpdateRequest} className="btn btn-sm btn-primary join-item" disabled={customHeardle.deleteLoading}>
                      Confirm
                      {customHeardle.deleteLoading && <span className="loading loading-spinner"></span>}
                    </button>
                  </div>
                </div>
              )}
              <div className="flex justify-center">
                {/* no hover scaling here, so the joined buttons don't overlap */}
                <div className="join">
                  <div className="tooltip before:max-w-[11rem]" data-tip="Delete this Heardle to create a new one">
                    <button onClick={sendDeleteRequest} className="btn btn-sm btn-outline btn-error join-item" disabled={customHeardle.deleteLoading}>
                      Delete
                      {customHeardle.deleteLoading ? <span className="loading loading-spinner"></span> : <FontAwesomeIcon icon={faTrash} />}
                    </button>
                  </div>
                  <Link
                    href={`/play/${customHeardle.data.id}`}
                    className="btn btn-sm btn-outline btn-secondary join-item"
                    // the modal would otherwise stay open over the page being visited
                    onClick={() => (document.getElementById('custom_heardle_modal') as HTMLDialogElement).close()}
                  >
                    Visit
                    <FontAwesomeIcon icon={faUpRightFromSquare} />
                  </Link>
                  <button onClick={(e) => copyToClipboard(e)} className={`btn btn-sm join-item ${copied ? 'btn-success' : 'btn-primary'}`}>
                    {copied ? 'Copied' : 'Share'}
                    <FontAwesomeIcon icon={copied ? faCheck : faLink} />
                  </button>
                </div>
              </div>
              <p className="text-xs text-center text-error">{error}</p>
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-2">
            <SongCombobox onSelect={handleSelection} disabled={!session} />
            {selectedSong && <SelectedSongCard selectedSong={selectedSong} />}
            <div>
              <div className="form-control w-full">
                <label className="label" htmlFor="clip_start">
                  <span className="label-text font-semibold uppercase">Set song range</span>
                  {startTime === (selectedSong?.duration ?? 0) - 6 && <span className="label-text-alt">{'Song must be 6 seconds'}</span>}
                </label>
                <RangePicker id="clip_start" duration={selectedSong?.duration ?? 0} startTime={startTime} onChange={setStartTime} />
              </div>
            </div>
            <p className="text-xs text-center text-error">{error}</p>
            <p className="text-xs text-center text-error">{!session && 'Sign in to create your own'}</p>
            <div className="self-end flex gap-2 items-center">
              <motion.button
                onClick={sendCreateRequest}
                className="btn btn-primary"
                disabled={!selectedSong || customHeardle.createLoading}
                // disabled
                whileHover={{
                  scale: 1.1,
                  transition: {
                    duration: 0.2
                  }
                }}
                whileTap={{ scale: 0.9 }}
              >
                {customHeardle.createLoading ? 'Generating...' : 'Generate'}
                {customHeardle.createLoading ? <span className="loading loading-spinner"></span> : <FontAwesomeIcon icon={faCloudArrowUp} className="h-6 w-6" />}
              </motion.button>
              {!session && <SignInButton />}
            </div>
          </div>
        )}
      </ModalBox>

      <form method="dialog" className="modal-backdrop">
        <button>Close</button>
      </form>
    </dialog>
  );
}
