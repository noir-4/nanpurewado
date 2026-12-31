'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { PuzzleListItem, PuzzleType } from '@/types/puzzle';
import { getFirebaseFriendlyError } from '@/lib/formatters';
import {
  getClearedPuzzleIds,
  loadCachedPuzzleList,
  loadFavoritePuzzleIds,
  saveCachedPuzzleList,
  toggleFavoritePuzzle,
} from '@/lib/playStorage';
import { ADS_ENABLED, AdBanner } from '@/components/AdBanner';
import { PuzzleCard } from '@/components/home/PuzzleCard';
import {
  ClearFilter,
  HomeFilterBar,
  SortOrder,
} from '@/components/home/HomeFilterBar';
import { ChevronDown, PlusCircle, RefreshCw } from 'lucide-react';

const PAGE_SIZE = 12;

async function fetchPuzzlesFromApi(
  signal?: AbortSignal
): Promise<PuzzleListItem[]> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);
    const onParentAbort = () => controller.abort();
    signal?.addEventListener('abort', onParentAbort);
    try {
      const res = await fetch('/api/puzzles', {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`API status ${res.status}`);
      }
      const json = (await res.json()) as { puzzles?: PuzzleListItem[] };
      if (!Array.isArray(json.puzzles)) {
        throw new Error('Invalid API payload');
      }
      return json.puzzles;
    } catch (err) {
      lastError = err;
      if (signal?.aborted) throw err;
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    } finally {
      window.clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onParentAbort);
    }
  }
  throw lastError;
}

interface HomeClientProps {
  initialPuzzles: PuzzleListItem[];
  initialLoaded: boolean;
}

export function HomeClient({
  initialPuzzles,
  initialLoaded,
}: HomeClientProps) {
  const [activeTab, setActiveTab] = useState<PuzzleType>('sudoku');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [clearFilter, setClearFilter] = useState<ClearFilter>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [puzzles, setPuzzles] = useState<PuzzleListItem[]>(initialPuzzles);
  const [clearedIds, setClearedIds] = useState<Set<string>>(() => new Set());
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set());
  const [isLoading, setIsLoading] = useState(!initialLoaded);
  const [loadError, setLoadError] = useState<string | null>(null);
  const puzzlesCountRef = useRef(initialPuzzles.length);

  useEffect(() => {
    puzzlesCountRef.current = puzzles.length;
  }, [puzzles.length]);

  useEffect(() => {
    if (initialLoaded) {
      setPuzzles(initialPuzzles);
      setIsLoading(false);
      setLoadError(null);
      if (initialPuzzles.length > 0) {
        saveCachedPuzzleList(initialPuzzles);
      }
    }
  }, [initialLoaded, initialPuzzles]);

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

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeTab, searchQuery, sortOrder, clearFilter, onlyFavorites]);

  const loadPuzzlesFallback = useCallback(async (signal?: AbortSignal) => {
    setLoadError(null);
    const cached = loadCachedPuzzleList();
    if (cached.length > 0 && puzzlesCountRef.current === 0) {
      setPuzzles(cached);
      puzzlesCountRef.current = cached.length;
      setIsLoading(false);
    } else if (puzzlesCountRef.current === 0) {
      setIsLoading(true);
    }

    try {
      let items: PuzzleListItem[];
      try {
        items = await fetchPuzzlesFromApi(signal);
      } catch (apiErr) {
        if (signal?.aborted) return;
        console.warn('API fetch failed, falling back to Firestore:', apiErr);
        const [{ puzzleRepository }, { toPuzzleListItem }] = await Promise.all([
          import('@/repositories/puzzleRepository'),
          import('@/lib/seo'),
        ]);
        const data = await puzzleRepository.getPuzzles();
        items = data.map(toPuzzleListItem);
      }

      if (signal?.aborted) return;
      setPuzzles(items);
      if (items.length > 0) {
        saveCachedPuzzleList(items);
      }
      setLoadError(null);
    } catch (err) {
      if (signal?.aborted) return;
      console.error('Failed to load puzzles:', err);
      if (puzzlesCountRef.current === 0) {
        setLoadError(
          getFirebaseFriendlyError(
            err,
            'パズル一覧の読み込みに失敗しました。通信環境をご確認のうえ再度お試しください。'
          )
        );
      }
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (initialLoaded) return;
    const controller = new AbortController();
    void loadPuzzlesFallback(controller.signal);
    return () => {
      controller.abort();
    };
  }, [initialLoaded, loadPuzzlesFallback]);

  const filteredAndSortedPuzzles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = puzzles.filter((puzzle) => {
      if (puzzle.type !== activeTab) return false;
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

    return [...filtered].sort((a, b) => {
      if (sortOrder === 'popular') {
        if (b.playCount !== a.playCount) {
          return b.playCount - a.playCount;
        }
      } else if (sortOrder === 'cleared') {
        if (b.clearCount !== a.clearCount) {
          return b.clearCount - a.clearCount;
        }
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [
    puzzles,
    activeTab,
    searchQuery,
    sortOrder,
    clearFilter,
    onlyFavorites,
    clearedIds,
    favoriteIds,
  ]);

  const visiblePuzzles = useMemo(
    () => filteredAndSortedPuzzles.slice(0, visibleCount),
    [filteredAndSortedPuzzles, visibleCount]
  );

  const remainingCount = Math.max(
    0,
    filteredAndSortedPuzzles.length - visiblePuzzles.length
  );

  const sudokuCount = useMemo(
    () => puzzles.filter((p) => p.type === 'sudoku').length,
    [puzzles]
  );
  const crosswordCount = useMemo(
    () => puzzles.filter((p) => p.type === 'crossword').length,
    [puzzles]
  );

  return (
    <div className="space-y-6">
      {/* ヒーローセクション */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
              無料ナンプレ（数独）＆クロスワード
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm dark:text-slate-400">
              登録不要でブラウザからすぐ遊べます。作った問題はURLでシェアできます。
            </p>
          </div>
          <div className="flex shrink-0">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700"
            >
              <PlusCircle className="h-4 w-4" />
              <span>パズルを作る</span>
            </Link>
          </div>
        </div>
      </section>

      {/* タブ切り替え & 検索・ソート・絞り込みバー */}
      <HomeFilterBar
        activeTab={activeTab}
        sudokuCount={sudokuCount}
        crosswordCount={crosswordCount}
        searchQuery={searchQuery}
        sortOrder={sortOrder}
        clearFilter={clearFilter}
        onlyFavorites={onlyFavorites}
        totalFilteredCount={filteredAndSortedPuzzles.length}
        visibleCount={visiblePuzzles.length}
        onSelectTab={setActiveTab}
        onChangeSearch={setSearchQuery}
        onChangeSort={setSortOrder}
        onChangeClearFilter={setClearFilter}
        onToggleOnlyFavorites={() => setOnlyFavorites((prev) => !prev)}
      />

      {/* パズルカード一覧 */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-900/60 dark:bg-rose-950/40">
          <p className="text-sm font-bold text-rose-800 dark:text-rose-200">
            {loadError}
          </p>
          <button
            type="button"
            onClick={() => void loadPuzzlesFallback()}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>再読み込み</span>
          </button>
        </div>
      ) : filteredAndSortedPuzzles.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-bold text-slate-700 dark:text-slate-200">
            {onlyFavorites && clearFilter === 'uncleared'
              ? '未クリアのお気に入りパズルはありません'
              : onlyFavorites && clearFilter === 'cleared'
                ? 'クリア済みのお気に入りパズルはありません'
                : onlyFavorites
                  ? 'お気に入りのパズルはまだありません'
                  : clearFilter === 'uncleared'
                    ? '未クリアのパズルはありません'
                    : clearFilter === 'cleared'
                      ? 'クリア済みのパズルはまだありません'
                      : 'パズルが見つかりませんでした'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {onlyFavorites
              ? 'パズルの★ボタンを押すとお気に入りに登録できます。'
              : clearFilter === 'uncleared'
                ? '条件に一致するパズルはすべてクリア済みです。'
                : clearFilter === 'cleared'
                  ? 'パズルをクリアするとここに表示されます。'
                  : '検索条件を変えるか、新しく作ってみましょう。'}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {(clearFilter !== 'all' ||
              onlyFavorites ||
              searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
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
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePuzzles.map((puzzle, index) => (
              <React.Fragment key={puzzle.id}>
                <PuzzleCard
                  puzzle={puzzle}
                  isCleared={clearedIds.has(puzzle.id)}
                  isFavorite={favoriteIds.has(puzzle.id)}
                  onToggleFavorite={handleToggleFavorite}
                />

                {/* インフィード広告プレースホルダー（2件目の直後、または一覧末尾に1枠以上表示） */}
                {ADS_ENABLED &&
                  (index === 1 ||
                    (visiblePuzzles.length === 1 && index === 0)) && (
                    <div className="flex items-stretch">
                      <AdBanner
                        slot="infeed"
                        className="flex w-full flex-col justify-center"
                      />
                    </div>
                  )}
              </React.Fragment>
            ))}
          </div>

          {remainingCount > 0 && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-6 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ChevronDown className="h-4 w-4" />
                <span>もっと見る（残り {remainingCount}件）</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
