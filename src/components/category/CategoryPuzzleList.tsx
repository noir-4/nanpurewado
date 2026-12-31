'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Calendar, CheckCircle2, Play, PlusCircle, User } from 'lucide-react';
import { formatJapaneseDate } from '@/lib/formatters';

export interface CategoryPuzzleSummary {
  id: string;
  type: 'sudoku' | 'crossword';
  title: string;
  author: string;
  playCount: number;
  clearCount: number;
  createdAt: string;
  shortSpec: string;
  /** フィルタ用キー（ナンプレ: easy/medium/hard、クロスワード: mini/standard/large） */
  bucket: string;
  bucketLabel: string;
}

interface FilterOption {
  value: string;
  label: string;
}

interface CategoryPuzzleListProps {
  puzzles: CategoryPuzzleSummary[];
  filterOptions: FilterOption[];
  accent: 'sky' | 'indigo';
  emptyLabel: string;
}

type SortKey = 'newest' | 'popular' | 'cleared';

export function CategoryPuzzleList({
  puzzles,
  filterOptions,
  accent,
  emptyLabel,
}: CategoryPuzzleListProps) {
  const [selectedBucket, setSelectedBucket] = useState<string>('all');
  const [sortKey, setSortKey] = useState<SortKey>('newest');

  const filtered = useMemo(() => {
    const base =
      selectedBucket === 'all'
        ? puzzles
        : puzzles.filter((p) => p.bucket === selectedBucket);

    return [...base].sort((a, b) => {
      if (sortKey === 'popular' && b.playCount !== a.playCount) {
        return b.playCount - a.playCount;
      }
      if (sortKey === 'cleared' && b.clearCount !== a.clearCount) {
        return b.clearCount - a.clearCount;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [puzzles, selectedBucket, sortKey]);

  const activePillClass =
    accent === 'sky'
      ? 'bg-sky-600 text-white border-sky-600'
      : 'bg-indigo-600 text-white border-indigo-600';

  const badgeClass =
    accent === 'sky'
      ? 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
      : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300';

  const hoverBorderClass =
    accent === 'sky'
      ? 'hover:border-sky-300 dark:hover:border-sky-600'
      : 'hover:border-indigo-300 dark:hover:border-indigo-600';

  return (
    <div className="space-y-4">
      {/* フィルタ & 並び替えバー */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedBucket('all')}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
              selectedBucket === 'all'
                ? activePillClass
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            すべて（{puzzles.length}）
          </button>
          {filterOptions.map((opt) => {
            const count = puzzles.filter((p) => p.bucket === opt.value).length;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedBucket(opt.value)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  selectedBucket === opt.value
                    ? activePillClass
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}（{count}）
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="category-sort"
            className="text-xs font-semibold text-slate-500 dark:text-slate-400"
          >
            並び替え:
          </label>
          <select
            id="category-sort"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="newest">新着順</option>
            <option value="popular">プレイ人数順</option>
            <option value="cleared">クリア人数順</option>
          </select>
        </div>
      </div>

      {/* パズル一覧（SSR初期描画で全件リンク出力） */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            {emptyLabel}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {selectedBucket !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedBucket('all')}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                すべて表示
              </button>
            )}
            <Link
              href="/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>パズルを作る</span>
            </Link>
          </div>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((puzzle) => (
            <li key={puzzle.id}>
              <Link
                href={`/play/${puzzle.id}`}
                className={`flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition sm:p-5 dark:border-slate-800 dark:bg-slate-900 ${hoverBorderClass}`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeClass}`}
                    >
                      {puzzle.bucketLabel}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {puzzle.shortSpec}
                    </span>
                  </div>

                  <h2 className="mt-2.5 line-clamp-2 text-base font-bold text-slate-900 dark:text-slate-100">
                    {puzzle.title}
                  </h2>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      <span>{puzzle.author}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <time dateTime={puzzle.createdAt}>
                        {formatJapaneseDate(puzzle.createdAt, 'short')}
                      </time>
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Play className="h-3.5 w-3.5" />
                      <span>{puzzle.playCount}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{puzzle.clearCount}</span>
                    </span>
                  </div>
                  <span className="font-semibold text-sky-700 dark:text-sky-400">
                    プレイする →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
