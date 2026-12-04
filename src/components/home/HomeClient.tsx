'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { BasePuzzle, PuzzleType } from '@/types/puzzle';
import { puzzleRepository } from '@/repositories/puzzleRepository';
import {
  formatClearRate,
  formatJapaneseDate,
  getFirebaseFriendlyError,
} from '@/lib/formatters';
import { getPuzzleSummaryStats } from '@/lib/seo';
import { getClearedPuzzleIds } from '@/lib/playStorage';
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
} from 'lucide-react';

type SortOrder = 'newest' | 'popular' | 'cleared';

interface HomeClientProps {
  initialPuzzles: BasePuzzle[];
  initialLoaded: boolean;
}

export function HomeClient({
  initialPuzzles,
  initialLoaded,
}: HomeClientProps) {
  const [activeTab, setActiveTab] = useState<PuzzleType>('sudoku');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [puzzles, setPuzzles] = useState<BasePuzzle[]>(initialPuzzles);
  const [clearedIds, setClearedIds] = useState<Set<string>>(() => new Set());
  const [isLoading, setIsLoading] = useState(!initialLoaded);
  const [loadError, setLoadError] = useState<string | null>(null);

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

  useEffect(() => {
    if (initialLoaded) return;

    let mounted = true;
    async function load() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const data = await puzzleRepository.getPuzzles();
        if (mounted) {
          setPuzzles(data);
        }
      } catch (err) {
        console.error('Failed to load puzzles:', err);
        if (mounted) {
          setLoadError(
            getFirebaseFriendlyError(
              err,
              'パズル一覧の読み込みに失敗しました。時間をおいて再度お試しください。'
            )
          );
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [initialLoaded]);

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
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-sky-600 to-indigo-700 p-6 text-white shadow-sm sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              みんなで作って遊べるナンプレ＆クロスワード
            </h1>
            <p className="text-xs leading-relaxed text-sky-100 sm:text-sm">
              全国のパズルファンが投稿した「唯一解保証つきナンプレ（数独）」と「本格クロスワード」を無料・登録不要ですぐに遊べます。オリジナル問題を作ってURLをシェアすれば、友達や家族、SNSの仲間と皆で一緒に楽しめます。
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-sky-700 shadow-sm transition hover:bg-sky-50"
            >
              <PlusCircle className="h-4 w-4" />
              <span>新しいパズルを作る</span>
            </Link>
          </div>
        </div>
      </section>

      {/* タブ切り替え & 検索・ソートバー */}
      <section
        aria-label="パズルの絞り込みと並び替え"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* 2タブ構成 */}
          <div
            role="tablist"
            aria-label="パズル種別"
            className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1.5 sm:inline-grid sm:w-auto sm:gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sudoku'}
              onClick={() => setActiveTab('sudoku')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-bold whitespace-nowrap transition sm:gap-2 sm:px-5 sm:text-sm ${
                activeTab === 'sudoku'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span>ナンプレ</span>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[11px] sm:px-2 sm:text-xs ${
                  activeTab === 'sudoku'
                    ? 'bg-sky-100 text-sky-700'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {sudokuCount}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'crossword'}
              onClick={() => setActiveTab('crossword')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-bold whitespace-nowrap transition sm:gap-2 sm:px-5 sm:text-sm ${
                activeTab === 'crossword'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Hash className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span>クロスワード</span>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[11px] sm:px-2 sm:text-xs ${
                  activeTab === 'crossword'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {crosswordCount}
              </span>
            </button>
          </div>

          {/* 検索 & ソート */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="タイトル・製作者名で検索"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="タイトル・製作者名で検索..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 shrink-0 text-slate-400" />
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => setSortOrder('newest')}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition sm:px-3 ${
                    sortOrder === 'newest'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  新着順
                </button>
                <button
                  type="button"
                  onClick={() => setSortOrder('popular')}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition sm:px-3 ${
                    sortOrder === 'popular'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  プレイ人数順
                </button>
                <button
                  type="button"
                  onClick={() => setSortOrder('cleared')}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition sm:px-3 ${
                    sortOrder === 'cleared'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  クリア人数順
                </button>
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
              className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center shadow-xs">
          <p className="text-sm font-bold text-rose-800">{loadError}</p>
        </div>
      ) : filteredAndSortedPuzzles.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <p className="text-base font-bold text-slate-700">
            該当するパズルが見つかりませんでした
          </p>
          <p className="mt-1 text-xs text-slate-500">
            検索条件を変更するか、新しいパズルを作成して公開してみましょう！
          </p>
          <Link
            href="/create"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-700"
          >
            <PlusCircle className="h-4 w-4" />
            <span>パズルを作成する</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAndSortedPuzzles.map((puzzle, index) => {
            const isCleared = clearedIds.has(puzzle.id);

            return (
              <React.Fragment key={puzzle.id}>
                <article
                  className={`group flex flex-col justify-between rounded-2xl border p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
                    isCleared
                      ? 'border-emerald-300 bg-emerald-50/20 hover:border-emerald-400'
                      : 'border-slate-200 bg-white hover:border-sky-300'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            puzzle.type === 'sudoku'
                              ? 'bg-sky-50 text-sky-700'
                              : 'bg-indigo-50 text-indigo-700'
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
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>クリア済み</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-medium text-slate-500">
                        {getPuzzleSummaryStats(puzzle).shortSpec}
                      </span>
                    </div>

                    <h2 className="mt-3 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-sky-700">
                      <Link href={`/play/${puzzle.id}`} className="hover:underline">
                        {puzzle.title}
                      </Link>
                    </h2>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        <span>{puzzle.author}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <time dateTime={puzzle.createdAt}>
                          {formatJapaneseDate(puzzle.createdAt)}
                        </time>
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="mb-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center">
                      <div>
                        <div className="text-[10px] text-slate-500">プレイ人数</div>
                        <div className="mt-0.5 text-xs font-bold text-slate-800">
                          {puzzle.playCount}人
                        </div>
                      </div>
                      <div className="border-x border-slate-200/70">
                        <div className="text-[10px] text-slate-500">クリア人数</div>
                        <div className="mt-0.5 text-xs font-bold text-emerald-700">
                          {puzzle.clearCount}人
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500">クリア率</div>
                        <div className="mt-0.5 inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                          <Trophy className="h-3 w-3" />
                          <span>
                            {formatClearRate(puzzle.playCount, puzzle.clearCount)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Link
                      href={`/play/${puzzle.id}`}
                      className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white shadow-xs transition sm:text-sm ${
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
                          <span>クリア済み・もう一度遊ぶ</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 fill-current" />
                          <span>この問題をプレイする</span>
                        </>
                      )}
                    </Link>
                  </div>
                </article>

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
            );
          })}
        </div>
      )}
    </div>
  );
}
