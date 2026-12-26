import { faDiscord } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import EdenLogo from '@/components/EdenLogo';

export default function LoadingHomePage() {
  return (
    <div className="hero min-h-screen bg-base-200">
      <div className="hero-content text-center">
        <div className="max-w-md">
          <div className="flex flex-col gap-2 justify-center items-center h-3/5">
            <EdenLogo height={50} width={50} />
            <h1 className="text-4xl md:text-5xl font-bold whitespace-nowrap text-primary">EDEN Heardle</h1>
          </div>
          <p className="py-2 md:py-6">Get 6 chances to guess an EDEN song</p>
          <div className="flex justify-center gap-2">
            {/* placeholders for How To Play and Sign In */}
            <button className="btn btn-secondary btn-outline pointer-events-none" tabIndex={-1} aria-hidden>
              How To Play
            </button>
            <button className="btn btn-secondary btn-outline pointer-events-none" tabIndex={-1} aria-hidden>
              Sign In
              <FontAwesomeIcon icon={faDiscord} className="h-6 w-6" />
            </button>
            {/* the hidden label gives this the same width as the Play button */}
            <button className="btn btn-primary relative" aria-label="Loading">
              <span className="invisible">Play</span>
              <span className="loading loading-spinner absolute"></span>
            </button>
          </div>
          <div className="flex flex-col py-2 md:py-6">
            <h4 className="text-sm font-semibold">
              {new Date().toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
            </h4>
            <h5 className="text-sm">No. ?</h5>
            <h6 className="text-sm font-light">Created by @giosalad</h6>
          </div>
        </div>
      </div>
    </div>
  );
}
