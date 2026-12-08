import React from 'react';
import { Megaphone } from 'lucide-react';

export interface AdBannerProps {
  slot?: 'infeed' | 'play-bottom' | 'modal' | string;
  className?: string;
}

export function AdBanner({ slot = 'infeed', className = '' }: AdBannerProps) {
  return (
    <div
      className={`rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center ${className}`}
      data-ad-slot={slot}
      aria-label="広告枠"
    >
      <div className="inline-flex items-center gap-1 text-[10px] font-medium tracking-wider text-slate-400 uppercase">
        <Megaphone className="h-3 w-3" />
        <span>スポンサーリンク</span>
      </div>
    </div>
  );
}
