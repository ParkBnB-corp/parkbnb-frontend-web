import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle?: any[];
  }
}

// Google AdSense publisher/slot ids - unset until the parkbnb.space AdSense
// account is approved (see TECH_DOC.md). Until then AdSlot renders a plain
// placeholder instead of loading any ad script, so nothing breaks and no
// fake/blank ad request ships to a real ad network.
const ADSENSE_CLIENT_ID: string = (import.meta as any).env?.VITE_ADSENSE_CLIENT_ID || '';

let scriptLoadStarted = false;
function ensureAdSenseScriptLoaded(clientId: string) {
  if (scriptLoadStarted || document.querySelector('script[data-adsbygoogle]')) return;
  scriptLoadStarted = true;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`;
  script.crossOrigin = 'anonymous';
  script.setAttribute('data-adsbygoogle', 'true');
  document.head.appendChild(script);
}

interface Props {
  slotId?: string;
  className?: string;
}

// A single ad unit. Pass `slotId` (an AdSense ad slot id) once one exists -
// without it, and without ADSENSE_CLIENT_ID configured, this is a no-op
// placeholder so page layout can be built/reviewed before AdSense approval.
export const AdSlot: React.FC<Props> = ({ slotId, className = '' }) => {
  const insRef = useRef<HTMLModElement>(null);
  const configured = Boolean(ADSENSE_CLIENT_ID && slotId);

  useEffect(() => {
    if (!configured) return;
    ensureAdSenseScriptLoaded(ADSENSE_CLIENT_ID);
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.warn('[AdSlot] adsbygoogle push failed:', err);
    }
  }, [configured]);

  if (!configured) {
    return (
      <div
        className={`rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 flex items-center justify-center text-slate-600 text-xs ${className}`}
      >
        Advertisement
      </div>
    );
  }

  return (
    <ins
      ref={insRef}
      className={`adsbygoogle block ${className}`}
      data-ad-client={ADSENSE_CLIENT_ID}
      data-ad-slot={slotId}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
};
