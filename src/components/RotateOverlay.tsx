import React from 'react';
import { Maximize2 } from 'lucide-react';

interface RotateOverlayProps {
  onRequestLandscape: () => void;
  onDismiss: () => void;
}

export const RotateOverlay: React.FC<RotateOverlayProps> = ({
  onRequestLandscape,
  onDismiss,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#090d16]/96 flex flex-col items-center justify-center safe-screen-pad text-center">
      <svg
        viewBox="0 0 80 80"
        className="w-20 h-20 mb-5 text-cyan-400"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="22"
          y="10"
          width="36"
          height="60"
          rx="6"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="4 3"
          opacity="0.45"
        />
        <rect
          x="10"
          y="22"
          width="60"
          height="36"
          rx="6"
          stroke="currentColor"
          strokeWidth="3"
          fill="rgba(6, 182, 212, 0.12)"
        />
        <circle cx="63" cy="40" r="2.2" fill="currentColor" />
      </svg>

      <h2 className="font-display text-2xl font-bold text-white">
        Ekranni gorizontal holatga buring
      </h2>
      <p className="text-sm text-slate-300 mt-2 max-w-sm">
        Androidda 3D shooter gorizontal (landscape) ko&apos;rinishda qulay va to&apos;liq ekranli o&apos;ynaladi.
      </p>

      <div className="mt-6 flex flex-col gap-3 w-full max-w-xs">
        <button
          type="button"
          onClick={onRequestLandscape}
          className="min-h-[48px] px-5 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-bold text-sm flex items-center justify-center gap-2"
        >
          <Maximize2 className="w-4 h-4" />
          <span>To&apos;liq ekran va Gorizontal</span>
        </button>

        <button
          type="button"
          onClick={onDismiss}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300 text-xs font-medium hover:text-white"
        >
          Tik holatda ko&apos;rish
        </button>
      </div>
    </div>
  );
};
