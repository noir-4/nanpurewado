'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AdBanner } from '@/components/AdBanner';
import { Check, Copy, Share2, Sparkles, Trophy } from 'lucide-react';

export interface ClearModalProps {
  title: string;
  formattedTime: string;
  playCount: number;
  clearCount: number;
  copiedUrl: boolean;
  onCopyUrl: () => void;
  onShareOnX: () => void;
  onClose: () => void;
}

export function ClearModal({
  title,
  formattedTime,
  playCount,
  clearCount,
  copiedUrl,
  onCopyUrl,
  onShareOnX,
  onClose,
}: ClearModalProps) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clear-modal-title"
    >
      <div className="w-full max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-7 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-500 dark:bg-amber-950/70 dark:text-amber-400">
          <Trophy className="h-7 w-7" />
        </div>

        <div>
          <div className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>CLEAR</span>
          </div>
          <h2
            id="clear-modal-title"
            className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100"
          >
            クリア！
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {title}
          </p>
        </div>

        <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70 py-3 text-xs dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-800/50">
          <div>
            <div className="text-slate-500 dark:text-slate-400">タイム</div>
            <div className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-slate-100">
              {formattedTime}
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">プレイ人数</div>
            <div className="mt-0.5 text-base font-bold text-slate-900 dark:text-slate-100">
              {playCount}人
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">クリア人数</div>
            <div className="mt-0.5 text-base font-bold text-emerald-700 dark:text-emerald-400">
              {clearCount}人
            </div>
          </div>
        </div>

        {/* SNSシェア & URLコピーボタン */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onShareOnX}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Xでシェア</span>
          </button>
          <button
            type="button"
            onClick={onCopyUrl}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {copiedUrl ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400">
                  コピー済み
                </span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>URLコピー</span>
              </>
            )}
          </button>
        </div>

        {/* クリアモーダル内広告枠 */}
        <AdBanner slot="modal" />

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            盤面を見る
          </button>
          <Link
            href="/"
            className="flex-1 rounded-lg bg-sky-600 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-700"
          >
            他のパズルを遊ぶ
          </Link>
        </div>
      </div>
    </div>
  );
}
