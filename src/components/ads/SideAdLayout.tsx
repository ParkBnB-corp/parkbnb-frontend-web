import React from 'react';
import { AdSlot } from './AdSlot';

interface Props {
  leftSlotId?: string;
  rightSlotId?: string;
  children: React.ReactNode;
}

// Wraps a page's content with sticky left/right ad rails on large screens.
// Hidden below `lg` - a 160px side rail squeezed onto a phone screen does
// more harm to the content-to-ad ratio (and AdSense policy) than good.
export const SideAdLayout: React.FC<Props> = ({ leftSlotId, rightSlotId, children }) => (
  <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
    <div className="lg:grid lg:grid-cols-[160px_minmax(0,1fr)_160px] lg:gap-6 lg:items-start">
      <aside className="hidden lg:block sticky top-24">
        <AdSlot slotId={leftSlotId} className="w-[160px] h-[600px]" />
      </aside>

      <div className="max-w-3xl mx-auto w-full">{children}</div>

      <aside className="hidden lg:block sticky top-24">
        <AdSlot slotId={rightSlotId} className="w-[160px] h-[600px]" />
      </aside>
    </div>
  </div>
);
