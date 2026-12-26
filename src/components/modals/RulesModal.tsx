import ModalBox from './ModalBox';
import RulesExample from './RulesExample';
import Link from 'next/link';

export default function RulesModal() {
  return (
    <dialog id="rules_modal" className="modal modal-bottom sm:modal-middle">
      <ModalBox className="min-w-min max-h-80 sm:max-h-max">
        <h3 className="font-bold text-2xl">How To Play</h3>
        <div className="py-4">
          <p className="font-bold text-lg">Guess the song in 6 tries.</p>
          <ul className="list-disc px-6 py-4">
            <li>A random song is selected every day and will have a random starting point.</li>
            <li>Every incorrect guess extends the {"song's"} playback duration by one second.</li>
            <li>The {"tiles'"} icon will change if your guess belongs to the same album.</li>
          </ul>
          <RulesExample />
          <p className="text-md pt-2">
            A new puzzle is released daily at <span className="font-bold">midnight (Eastern Time).</span> If you {"haven't"} already, you can join our{' '}
            <Link className="link" href={'https://discord.gg/futurebound'} target="_blank">
              Discord server
            </Link>{' '}
            for reminders.
          </p>
        </div>
      </ModalBox>

      <form method="dialog" className="modal-backdrop">
        <button>Close</button>
      </form>
    </dialog>
  );
}
