'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { PuzzleType } from '@/types/puzzle';
import { getAbsoluteUrl } from '@/lib/site';
import { isPuzzleFavorited, toggleFavoritePuzzle } from '@/lib/playStorage';
import {
  Check,
  CheckCircle2,
  Copy,
  LayoutGrid,
  Play,
  Share2,
  Sparkles,
  Star,
} from 'lucide-react';

export interface PublishedPuzzleInfo {
  id: string;
  type: PuzzleType;
  title: string;
  author: string;
}

export interface PublishSuccessModalProps {
  puzzle: PublishedPuzzleInfo;
  onClose: () => void;
}

export function PublishSuccessModal({
  puzzle,
  onClose,
}: PublishSuccessModalProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [shareUrl, setShareUrl] = useState(() =>
    getAbsoluteUrl(`/play/${puzzle.id}`)
  );
  const [canNativeShare, setCanNativeShare] = useState(false);

  const typeLabel = puzzle.type === 'sudoku' ? 'ナンプレ' : 'クロスワード';
  const shareText = `【${typeLabel}】「${puzzle.title}」（作：${puzzle.author}）を作成しました！ぜひ挑戦してみてください！ #ナンプレクロスワード広場`;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setShareUrl(`${window.location.origin}/play/${puzzle.id}`);
      setCanNativeShare(typeof navigator.share === 'function');
      setIsFavorite(isPuzzleFavorited(puzzle.id));
    }
  }, [puzzle.id]);

  function handleToggleFavorite() {
    setIsFavorite(toggleFavoritePuzzle(puzzle.id));
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  async function handleCopyUrl() {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = shareUrl;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopiedUrl(true);
        window.setTimeout(() => setCopiedUrl(false), 2000);
      } catch {
        // clipboard unavailable
      }
    }
  }

  function handleShareOnX() {
    if (typeof window === 'undefined') return;
    const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      shareText
    )}&url=${encodeURIComponent(shareUrl)}`;
    window.open(intentUrl, '_blank', 'noopener,noreferrer');
  }

  async function handleNativeShare() {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      return;
    }
    try {
      await navigator.share({
        title: `「${puzzle.title}」| ナンプレ＆クロスワード広場`,
        text: shareText,
        url: shareUrl,
      });
    } catch {
      // user cancelled or share unavailable
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-success-modal-title"
    >
      <div className="w-full max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-7 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
          <CheckCircle2 className="h-7 w-7" />
        </div>

        <div>
          <div className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{typeLabel}を公開しました</span>
          </div>
          <h2
            id="publish-success-modal-title"
            className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100"
          >
            パズルの公開が完了しました！
          </h2>
          <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
            「{puzzle.title}」
          </p>
        </div>

        {/* 遷移・お気に入りメニュー */}
        <div className="space-y-2.5">
          <Link
            href={`/play/${puzzle.id}`}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 py-3 text-sm font-bold text-white transition hover:bg-sky-700"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>プレイ画面へ</span>
          </Link>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/"
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white py-2.5 text-xs font-semibold whitespace-nowrap text-slate-700 transition hover:bg-slate-50 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <LayoutGrid className="h-4 w-4 shrink-0" />
              <span>パズル一覧へ</span>
            </Link>

            <button
              type="button"
              aria-pressed={isFavorite}
              onClick={handleToggleFavorite}
              className={`flex items-center justify-center gap-1.5 rounded-lg border py-2.5 text-xs font-semibold whitespace-nowrap transition sm:text-sm ${
                isFavorite
                  ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-950'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Star
                className={`h-4 w-4 shrink-0 ${
                  isFavorite
                    ? 'fill-current text-amber-500 dark:text-amber-400'
                    : ''
                }`}
              />
              <span>{isFavorite ? 'お気に入り済み' : 'お気に入り登録'}</span>
            </button>
          </div>
        </div>

        {/* 共有セクション */}
        <div className="space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            作ったパズルを共有する
          </p>

          <div className="truncate rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left font-mono text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
            {shareUrl}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleShareOnX}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Xでシェア</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopyUrl()}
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

          {canNativeShare && (
            <button
              type="button"
              onClick={() => void handleNativeShare()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>他のアプリで共有</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="text-xs font-medium text-slate-400 transition hover:text-slate-600 hover:underline dark:text-slate-500 dark:hover:text-slate-300"
        >
          閉じて続けて作成する
        </button>
      </div>
    </div>
  );
}
