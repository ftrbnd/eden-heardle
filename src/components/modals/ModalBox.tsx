'use client';

import { ReactNode } from 'react';
import { startAtTop } from '@/utils/startAtTop';

// a .modal-box that opens at the top; its own component so server-rendered modals can use it
export default function ModalBox({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div ref={startAtTop} tabIndex={-1} className={`modal-box outline-none ${className}`}>
      {children}
    </div>
  );
}
