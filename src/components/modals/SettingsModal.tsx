import ModalBox from './ModalBox';
import { options } from '@/app/api/auth/[...nextauth]/options';
import { getServerSession } from 'next-auth';
import SignInButton from '../buttons/SignInButton';
import SignOutButton from '../buttons/SignOutButton';
import Toggle from '../ads/Toggle';

export default async function SettingsModal() {
  const session = await getServerSession(options);
  const year = new Date().getUTCFullYear();

  return (
    <dialog id="settings_modal" className="modal modal-bottom sm:modal-middle">
      <ModalBox className="min-w-min max-h-80 sm:max-h-max">
        <h3 className="font-bold text-lg">Settings</h3>
        <div className="flex flex-col py-4 gap-1">
          <div className="flex justify-between">
            <p className="uppercase">Feedback</p>
            <a className="link link-accent uppercase" href="mailto:giosalas25@gmail.com?subject=EDEN Heardle Feedback" target="_blank">
              Email
            </a>
          </div>
          <div className="divider m-0"></div>
          <div className="flex justify-between">
            <p className="uppercase">Community</p>
            <a className="link link-accent uppercase" href="https://discord.gg/futurebound" target="_blank">
              Discord
            </a>
          </div>
          <div className="divider m-0"></div>
          <Toggle />
          <div className="divider m-0"></div>
        </div>
        <p className="font-bold text-xs">© {year} giosalad</p>
        <div className="flex flex-col items-end">{session ? <SignOutButton styled /> : <SignInButton />}</div>
      </ModalBox>

      <form method="dialog" className="modal-backdrop">
        <button>Close</button>
      </form>
    </dialog>
  );
}
