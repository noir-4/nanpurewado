'use client';

import React from 'react';
import { PuzzleType } from '@/types/puzzle';
import {
  ArrowUpDown,
  CheckCircle2,
  Filter,
  Grid3X3,
  Hash,
  Search,
  Star,
} from 'lucide-react';

export type SortOrder = 'newest' | 'popular' | 'cleared';
export type ClearFilter = 'all' | 'uncleared' | 'cleared';

const SORT_OPTIONS: ReadonlyArray<{ value: SortOrder; label: string }> = [
  { value: 'newest', label: '新着順' },
  { value: 'popular', label: 'プレイ人数順' },
  { value: 'cleared', label: 'クリア人数順' },
];

export interface HomeFilterBarProps {
  activeTab: PuzzleType;
  sudokuCount: number;
  crosswordCount: number;
  searchQuery: string;
  sortOrder: SortOrder;
  clearFilter: ClearFilter;
  onlyFavorites: boolean;
  totalFilteredCount: number;
  visibleCount: number;
  onSelectTab: (tab: PuzzleType) => void;
  onChangeSearch: (value: string) => void;
  onChangeSort: (order: SortOrder) => void;
  onChangeClearFilter: (filter: ClearFilter) => void;
  onToggleOnlyFavorites: () => void;
}

export function HomeFilterBar({
  activeTab,
  sudokuCount,
  crosswordCount,
  searchQuery,
  sortOrder,
  clearFilter,
  onlyFavorites,
  totalFilteredCount,
  visibleCount,
  onSelectTab,
  onChangeSearch,
  onChangeSort,
  onChangeClearFilter,
  onToggleOnlyFavorites,
}: HomeFilterBarProps) {
  return (
    <section
      aria-label="パズルの絞り込みと並び替え"
      className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* 2タブ構成 */}
        <div
          role="tablist"
          aria-label="パズル種別"
          className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1 sm:inline-grid sm:w-auto sm:gap-2 dark:bg-slate-800"
        >
          {(
            [
              {
                type: 'sudoku' as const,
                label: 'ナンプレ',
                count: sudokuCount,
                Icon: Grid3X3,
              },
              {
                type: 'crossword' as const,
                label: 'クロスワード',
                count: crosswordCount,
                Icon: Hash,
              },
            ] as const
          ).map(({ type, label, count, Icon }) => {
            const isActive = activeTab === type;
            return (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectTab(type)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-bold whitespace-nowrap transition sm:gap-2 sm:px-5 sm:text-sm ${
                  isActive
                    ? 'bg-white text-sky-700 dark:bg-slate-900 dark:text-sky-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span>{label}</span>
                <span
                  className={`shrink-0 rounded-full px-1.5 py-0.5 text-[11px] sm:px-2 sm:text-xs ${
                    isActive
                      ? 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 検索 & ソート */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="search"
              aria-label="タイトル・製作者名で検索"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="タイトル・作者名で検索"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-slate-900"
            />
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
            <div
              role="group"
              aria-label="並び替え"
              className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800"
            >
              {SORT_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={sortOrder === option.value}
                  onClick={() => onChangeSort(option.value)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition sm:px-3 ${
                    sortOrder === option.value
                      ? 'bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 絞り込みチップ（未クリア・クリア済み・お気に入り） & 件数表示 */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            <span>絞り込み:</span>
          </span>

          <button
            type="button"
            aria-pressed={clearFilter === 'uncleared'}
            onClick={() =>
              onChangeClearFilter(
                clearFilter === 'uncleared' ? 'all' : 'uncleared'
              )
            }
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              clearFilter === 'uncleared'
                ? 'border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-700 dark:bg-sky-950/70 dark:text-sky-300'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <span>未クリア</span>
          </button>

          <button
            type="button"
            aria-pressed={clearFilter === 'cleared'}
            onClick={() =>
              onChangeClearFilter(clearFilter === 'cleared' ? 'all' : 'cleared')
            }
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              clearFilter === 'cleared'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>クリア済み</span>
          </button>

          <button
            type="button"
            aria-pressed={onlyFavorites}
            onClick={onToggleOnlyFavorites}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              onlyFavorites
                ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${
                onlyFavorites
                  ? 'fill-current text-amber-500 dark:text-amber-400'
                  : ''
              }`}
            />
            <span>お気に入り</span>
          </button>
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          {totalFilteredCount}件中 {visibleCount}件表示
        </span>
      </div>
    </section>
  );
}
