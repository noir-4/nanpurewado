'use client';

import React from 'react';
import Link from 'next/link';
import { PuzzleListItem } from '@/types/puzzle';
import { formatClearRate, formatJapaneseDate } from '@/lib/formatters';
import {
  Calendar,
  CheckCircle2,
  Grid3X3,
  Hash,
  Play,
  Sparkles,
  Trophy,
  User,
} from 'lucide-react';

export interface PuzzleCardProps {
  puzzle: PuzzleListItem;
  isCleared: boolean;
  isMine: boolean;
}

export function PuzzleCard({ puzzle, isCleared, isMine }: PuzzleCardProps) {
  return (
    <article
      className={`group flex flex-col justify-between rounded-xl border bg-white p-5 transition dark:bg-slate-900 ${
        isCleared
          ? 'border-emerald-300 hover:border-emerald-400 dark:border-emerald-700 dark:hover:border-emerald-600'
          : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
                puzzle.type === 'sudoku'
                  ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300'
                  : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
              }`}
            >
              {puzzle.type === 'sudoku' ? (
                <Grid3X3 className="h-3 w-3" />
              ) : (
                <Hash className="h-3 w-3" />
              )}
              <span>
                {puzzle.type === 'sudoku' ? 'ナンプレ' : 'クロスワード'}
              </span>
            </span>
            {isMine && (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-950/70 dark:text-amber-300">
                <Sparkles className="h-3 w-3" />
                <span>自分の投稿</span>
              </span>
            )}
            {isCleared && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                <span>クリア済み</span>
              </span>
            )}
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {puzzle.shortSpec}
          </span>
        </div>

        <h2 className="mt-3 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
          <Link href={`/play/${puzzle.id}`} className="hover:underline">
            {puzzle.title}
          </Link>
        </h2>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <User className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
            <span>{puzzle.author}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
            <time dateTime={puzzle.createdAt}>
              {formatJapaneseDate(puzzle.createdAt)}
            </time>
          </span>
        </div>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <div className="mb-3 grid grid-cols-3 divide-x divide-slate-200 text-center dark:divide-slate-800">
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500">
              プレイ人数
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              {puzzle.playCount}人
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500">
              クリア人数
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              {puzzle.clearCount}人
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500">
              クリア率
            </div>
            <div className="mt-0.5 inline-flex items-center gap-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
              <Trophy className="h-3 w-3" />
              <span>{formatClearRate(puzzle.playCount, puzzle.clearCount)}</span>
            </div>
          </div>
        </div>

        <Link
          href={`/play/${puzzle.id}`}
          className={`flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold text-white transition sm:text-sm ${
            isCleared
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : puzzle.type === 'sudoku'
                ? 'bg-sky-600 hover:bg-sky-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {isCleared ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>もう一度遊ぶ</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>プレイする</span>
            </>
          )}
        </Link>
      </div>
    </article>
  );
}
