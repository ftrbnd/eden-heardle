import LoadingNavbar from '@/app/play/content/LoadingNavbar';
import { GuessCardSkeletons } from '@/components/GuessCardSkeletons';

export default function LoadingPlayPage() {
  return (
    <div className="flex flex-col items-center h-full justify-between">
      <LoadingNavbar />

      <div className="flex-1 flex w-full justify-center items-center md:grid md:grid-cols-[1fr_minmax(0,calc(60%+0.8rem))_1fr] xl:grid-cols-[1fr_minmax(0,calc(40%+1.2rem))_1fr] md:gap-16 md:place-items-center">
        <div className="grid grid-rows-2-auto place-items-center gap-1 px-4 h-full w-full pt-4 md:col-start-2">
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
