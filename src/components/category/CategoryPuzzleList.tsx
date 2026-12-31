'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { PuzzleListItem } from '@/types/puzzle';
import {
  getClearedPuzzleIds,
  loadFavoritePuzzleIds,
  toggleFavoritePuzzle,
} from '@/lib/playStorage';
import { PuzzleCard } from '@/components/home/PuzzleCard';
import { ClearFilter, SortOrder } from '@/components/home/HomeFilterBar';
import {
  ArrowUpDown,
  CheckCircle2,
  Filter,
  PlusCircle,
  Search,
  Star,
} from 'lucide-react';

export interface CategoryPuzzleSummary extends PuzzleListItem {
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

const SORT_OPTIONS: ReadonlyArray<{ value: SortOrder; label: string }> = [
  { value: 'newest', label: '新着順' },
  { value: 'popular', label: 'プレイ人数順' },
  { value: 'cleared', label: 'クリア人数順' },
];

export function CategoryPuzzleList({
  puzzles,
  filterOptions,
  accent,
  emptyLabel,
}: CategoryPuzzleListProps) {
  const [selectedBucket, setSelectedBucket] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [clearFilter, setClearFilter] = useState<ClearFilter>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [clearedIds, setClearedIds] = useState<Set<string>>(() => new Set());
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const ids = puzzles.map((p) => p.id);
    const syncLocalStates = () => {
      setClearedIds(getClearedPuzzleIds(ids));
      setFavoriteIds(loadFavoritePuzzleIds());
    };
    syncLocalStates();
    window.addEventListener('focus', syncLocalStates);
    window.addEventListener('storage', syncLocalStates);
    return () => {
      window.removeEventListener('focus', syncLocalStates);
      window.removeEventListener('storage', syncLocalStates);
    };
  }, [puzzles]);

  const handleToggleFavorite = useCallback((puzzleId: string) => {
    toggleFavoritePuzzle(puzzleId);
    setFavoriteIds(loadFavoritePuzzleIds());
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const base = puzzles.filter((puzzle) => {
      if (selectedBucket !== 'all' && puzzle.bucket !== selectedBucket) {
        return false;
      }
      const isCleared = clearedIds.has(puzzle.id);
      if (clearFilter === 'uncleared' && isCleared) return false;
      if (clearFilter === 'cleared' && !isCleared) return false;
      if (onlyFavorites && !favoriteIds.has(puzzle.id)) return false;
      if (!q) return true;
      return (
        puzzle.title.toLowerCase().includes(q) ||
        puzzle.author.toLowerCase().includes(q)
      );
    });

    return [...base].sort((a, b) => {
      if (sortOrder === 'popular' && b.playCount !== a.playCount) {
        return b.playCount - a.playCount;
      }
      if (sortOrder === 'cleared' && b.clearCount !== a.clearCount) {
        return b.clearCount - a.clearCount;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [
    puzzles,
    selectedBucket,
    searchQuery,
    sortOrder,
    clearFilter,
    onlyFavorites,
    clearedIds,
    favoriteIds,
  ]);

  const activeBucketClass =
    accent === 'sky'
      ? 'border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-700 dark:bg-sky-950/70 dark:text-sky-300'
      : 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300';

  const hasActiveFilter =
    selectedBucket !== 'all' ||
    clearFilter !== 'all' ||
    onlyFavorites ||
    searchQuery.trim() !== '';

  return (
    <div className="space-y-5">
      {/* トップページと同じスタイルの検索・並び替え・絞り込みバー */}
      <section
        aria-label="パズルの絞り込みと並び替え"
        className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="search"
              aria-label="タイトル・製作者名で検索"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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
                  onClick={() => setSortOrder(option.value)}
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

        {/* 絞り込みチップ */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              <Filter className="h-3.5 w-3.5" />
              <span>絞り込み:</span>
            </span>

            {filterOptions.map((opt) => {
              const count = puzzles.filter((p) => p.bucket === opt.value).length;
              const isSelected = selectedBucket === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedBucket(isSelected ? 'all' : opt.value)
                  }
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    isSelected
                      ? activeBucketClass
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {opt.label}（{count}）
                </button>
              );
            })}

            <button
              type="button"
              aria-pressed={clearFilter === 'uncleared'}
              onClick={() =>
                setClearFilter(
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
                setClearFilter(clearFilter === 'cleared' ? 'all' : 'cleared')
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
              onClick={() => setOnlyFavorites((prev) => !prev)}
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
            {puzzles.length}件中 {filtered.length}件表示
          </span>
        </div>
      </section>

      {/* トップページと同じ PuzzleCard 一覧（SSR初期描画で全件リンク出力） */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-bold text-slate-700 dark:text-slate-200">
            {emptyLabel}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            検索条件を変えるか、新しく作ってみましょう。
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSelectedBucket('all');
                  setClearFilter('all');
                  setOnlyFavorites(false);
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                絞り込みを解除
              </button>
            )}
            <Link
              href="/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-700"
            >
              <PlusCircle className="h-4 w-4" />
              <span>パズルを作る</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((puzzle) => (
            <PuzzleCard
              key={puzzle.id}
              puzzle={puzzle}
              isCleared={clearedIds.has(puzzle.id)}
              isFavorite={favoriteIds.has(puzzle.id)}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
