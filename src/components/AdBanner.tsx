import React from 'react';
import { Megaphone } from 'lucide-react';

export const ADS_ENABLED = false;

export interface AdBannerProps {
  slot?: 'infeed' | 'play-bottom' | 'modal' | string;
  className?: string;
}

export function AdBanner({ slot = 'infeed', className = '' }: AdBannerProps) {
  if (!ADS_ENABLED) return null;

  return (
    <div
      className={`rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-900/60 ${className}`}
      data-ad-slot={slot}
      aria-label="広告枠"
    >
      <div className="inline-flex items-center gap-1 text-[10px] font-medium tracking-wider text-slate-400 uppercase dark:text-slate-500">
        <Megaphone className="h-3 w-3" />
        <span>スポンサーリンク</span>
      </div>
    </div>
  );
}
