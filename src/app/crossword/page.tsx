import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, BookOpen, Hash, PlusCircle } from 'lucide-react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import {
  CategoryPuzzleList,
  type CategoryPuzzleSummary,
} from '@/components/category/CategoryPuzzleList';
import { getServerPuzzles } from '@/lib/puzzleServer';
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  getPuzzleSummaryStats,
} from '@/lib/seo';
import { SITE_NAME } from '@/lib/site';
import { isCrosswordPuzzle, type CrosswordPuzzle } from '@/types/puzzle';

export const revalidate = 60;

export const metadata: Metadata = {
  title: '無料クロスワードパズル問題一覧｜ブラウザで遊べる',
  description:
    'ユーザーが作ったオリジナルクロスワードパズルの問題一覧。3×3のミニサイズから15×15の本格サイズまで、無料・登録不要でスマホやPCのブラウザから今すぐ遊べます。',
  keywords: [
    'クロスワード 無料',
    'クロスワードパズル ブラウザ',
    'クロスワード 問題一覧',
    'ミニクロスワード 無料',
    'クロスワード 脳トレ',
    'オリジナル クロスワード',
  ],
  alternates: {
    canonical: '/crossword',
  },
  openGraph: {
    type: 'website',
    url: '/crossword',
    title: `無料クロスワードパズル問題一覧 | ${SITE_NAME}`,
    description:
      'ミニサイズから本格サイズまで、オリジナルクロスワードパズルを無料・登録不要でプレイ。',
  },
};

function classifyCrossword(puzzle: CrosswordPuzzle): {
  bucket: string;
  bucketLabel: string;
} {
  const maxDim = Math.max(puzzle.boardData.rows, puzzle.boardData.cols);
  if (maxDim <= 5) return { bucket: 'mini', bucketLabel: 'ミニ（〜5×5）' };
  if (maxDim <= 9) return { bucket: 'standard', bucketLabel: '標準（6〜9）' };
  return { bucket: 'large', bucketLabel: '本格（10〜15）' };
}

const CROSSWORD_FILTER_OPTIONS = [
  { value: 'mini', label: 'ミニ（〜5×5）' },
  { value: 'standard', label: '標準（6〜9）' },
  { value: 'large', label: '本格（10〜15）' },
];

export default async function CrosswordListPage() {
  const { puzzles } = await getServerPuzzles();
  const crosswords = puzzles.filter(isCrosswordPuzzle);

  const items: CategoryPuzzleSummary[] = crosswords.map((puzzle) => {
    const { bucket, bucketLabel } = classifyCrossword(puzzle);
    return {
      id: puzzle.id,
      type: 'crossword',
      title: puzzle.title,
      author: puzzle.author,
      playCount: puzzle.playCount,
      clearCount: puzzle.clearCount,
      createdAt: puzzle.createdAt,
      shortSpec: getPuzzleSummaryStats(puzzle).shortSpec,
      bucket,
      bucketLabel,
    };
  });

  const breadcrumbs = [
    { name: 'ホーム', href: '/' },
    { name: 'クロスワード問題一覧', href: '/crossword' },
  ];

  return (
    <div className="space-y-6">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: '無料クロスワードパズル問題一覧',
          description:
            'ミニサイズから本格サイズまで、無料・登録不要でブラウザから遊べるオリジナルクロスワード問題一覧。',
          path: '/crossword',
          puzzles: crosswords,
        })}
      />
      <Breadcrumb items={breadcrumbs} />

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
              <Hash className="h-3.5 w-3.5" />
              <span>公開中 {crosswords.length}問 ・ 3×3〜15×15対応</span>
            </div>
            <h1 className="mt-2.5 text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-100">
              無料クロスワードパズル問題一覧
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
              1分で遊べるミニクロスワードから本格的な大作まで、さまざまなテーマのオリジナルクロスワードを公開中。ひらがな入力でも自動でカタカナ変換されるので手軽に遊べます。
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href="/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 sm:text-sm"
            >
              <PlusCircle className="h-4 w-4" />
              <span>クロスワードを作る</span>
            </Link>
            <Link
              href="/sudoku"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>ナンプレ一覧へ</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <CategoryPuzzleList
        puzzles={items}
        filterOptions={CROSSWORD_FILTER_OPTIONS}
        accent="indigo"
        emptyLabel="該当するクロスワード問題が見つかりませんでした"
      />

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
          <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>クロスワードをもっと楽しむガイド</span>
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Link
            href="/guide/crossword"
            className="rounded-lg border border-slate-200/80 p-4 transition hover:border-indigo-300 dark:border-slate-800 dark:hover:border-indigo-600"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              クロスワードの基本・作り方
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              自動採番やカタカナ小文字ルールなど、基本の仕様と手順を解説。
            </p>
          </Link>
          <Link
            href="/guide/crossword-grid-design"
            className="rounded-lg border border-slate-200/80 p-4 transition hover:border-indigo-300 dark:border-slate-800 dark:hover:border-indigo-600"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              黒マス配置と盤面設計のコツ
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              分断しない黒マス配置やサイズ別比率、「ン」「ー」の扱い方。
            </p>
          </Link>
          <Link
            href="/guide/crossword-clues"
            className="rounded-lg border border-slate-200/80 p-4 transition hover:border-indigo-300 dark:border-slate-800 dark:hover:border-indigo-600"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              面白いカギ（ヒント文）の書き方
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              別解を防ぎ、解いたときに閃きが生まれるヒント文の実例集。
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
