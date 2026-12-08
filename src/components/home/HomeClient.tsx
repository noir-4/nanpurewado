'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { PuzzleListItem, PuzzleType } from '@/types/puzzle';
import {
  formatClearRate,
  formatJapaneseDate,
  getFirebaseFriendlyError,
} from '@/lib/formatters';
import {
  getClearedPuzzleIds,
  loadCachedPuzzleList,
  saveCachedPuzzleList,
} from '@/lib/playStorage';
import { AdBanner } from '@/components/AdBanner';
import {
  Search,
  Grid3X3,
  Hash,
  Play,
  Trophy,
  Calendar,
  User,
  ArrowUpDown,
  PlusCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

async function fetchPuzzlesFromApi(signal?: AbortSignal): Promise<PuzzleListItem[]> {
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

type SortOrder = 'newest' | 'popular' | 'cleared';

const SORT_OPTIONS: ReadonlyArray<{ value: SortOrder; label: string }> = [
  { value: 'newest', label: '新着順' },
  { value: 'popular', label: 'プレイ人数順' },
  { value: 'cleared', label: 'クリア人数順' },
];

interface PuzzleCardProps {
  puzzle: PuzzleListItem;
  isCleared: boolean;
}

function PuzzleCard({ puzzle, isCleared }: PuzzleCardProps) {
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
  const [puzzles, setPuzzles] = useState<PuzzleListItem[]>(initialPuzzles);
  const [clearedIds, setClearedIds] = useState<Set<string>>(() => new Set());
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
    const syncCleared = () => {
      setClearedIds(getClearedPuzzleIds(ids));
    };
    syncCleared();
    window.addEventListener('focus', syncCleared);
    window.addEventListener('storage', syncCleared);
    return () => {
      window.removeEventListener('focus', syncCleared);
      window.removeEventListener('storage', syncCleared);
    };
  }, [puzzles]);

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
  }, [puzzles, activeTab, searchQuery, sortOrder]);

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
              ナンプレ＆クロスワード
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm dark:text-slate-400">
              作った問題はURLでシェアできます。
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

      {/* タブ切り替え & 検索・ソートバー */}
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
                  activeText: 'text-sky-700 dark:text-sky-300',
                  activeBadge: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
                },
                {
                  type: 'crossword' as const,
                  label: 'クロスワード',
                  count: crosswordCount,
                  Icon: Hash,
                  activeText: 'text-indigo-700 dark:text-indigo-300',
                  activeBadge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
                },
              ] as const
            ).map(({ type, label, count, Icon, activeText, activeBadge }) => {
              const isActive = activeTab === type;
              return (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(type)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-bold whitespace-nowrap transition sm:gap-2 sm:px-5 sm:text-sm ${
                    isActive
                      ? `bg-white dark:bg-slate-900 ${activeText}`
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span>{label}</span>
                  <span
                    className={`shrink-0 rounded-full px-1.5 py-0.5 text-[11px] sm:px-2 sm:text-xs ${
                      isActive
                        ? activeBadge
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
        </div>
      </section>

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
            パズルが見つかりませんでした
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            検索条件を変えるか、新しく作ってみましょう。
          </p>
          <Link
            href="/create"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-700"
          >
            <PlusCircle className="h-4 w-4" />
            <span>パズルを作る</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAndSortedPuzzles.map((puzzle, index) => (
            <React.Fragment key={puzzle.id}>
              <PuzzleCard puzzle={puzzle} isCleared={clearedIds.has(puzzle.id)} />

              {/* インフィード広告プレースホルダー（2件目の直後、または一覧末尾に1枠以上表示） */}
              {(index === 1 ||
                (filteredAndSortedPuzzles.length === 1 && index === 0)) && (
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
      )}
    </div>
  );
}
