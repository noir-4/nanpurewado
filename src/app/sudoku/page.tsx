import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, BookOpen, Grid3X3, PlusCircle } from 'lucide-react';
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
import { isSudokuPuzzle, type SudokuPuzzle } from '@/types/puzzle';

export const revalidate = 60;

export const metadata: Metadata = {
  title: '無料ナンプレ（数独）問題一覧｜唯一解をブラウザで遊べる',
  description:
    'すべて唯一解チェック済みのオリジナルナンプレ（数独）問題一覧。無料・登録不要で初級から上級までブラウザ上で今すぐ遊べます。候補メモやハイライト機能、途中自動セーブ対応。',
  keywords: [
    'ナンプレ 無料',
    '数独 無料',
    'ナンプレ 問題一覧',
    '数独 ブラウザ',
    '唯一解 ナンプレ',
    'ナンプレ 初級 中級 上級',
  ],
  alternates: {
    canonical: '/sudoku',
  },
  openGraph: {
    type: 'website',
    url: '/sudoku',
    title: `無料ナンプレ（数独）問題一覧 | ${SITE_NAME}`,
    description:
      '唯一解検証済みのナンプレ（数独）を無料・登録不要でプレイ。初級・中級・上級のオリジナル問題一覧。',
  },
};

function classifySudoku(puzzle: SudokuPuzzle): {
  bucket: string;
  bucketLabel: string;
} {
  let clues = 0;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (puzzle.boardData.initialBoard?.[r]?.[c] > 0) clues++;
    }
  }
  if (clues >= 36) return { bucket: 'easy', bucketLabel: '初級目安' };
  if (clues >= 28) return { bucket: 'medium', bucketLabel: '中級目安' };
  return { bucket: 'hard', bucketLabel: '上級目安' };
}

const SUDOKU_FILTER_OPTIONS = [
  { value: 'easy', label: '初級（36マス〜）' },
  { value: 'medium', label: '中級（28〜35マス）' },
  { value: 'hard', label: '上級（〜27マス）' },
];

export default async function SudokuListPage() {
  const { puzzles } = await getServerPuzzles();
  const sudokus = puzzles.filter(isSudokuPuzzle);

  const items: CategoryPuzzleSummary[] = sudokus.map((puzzle) => {
    const { bucket, bucketLabel } = classifySudoku(puzzle);
    return {
      id: puzzle.id,
      type: 'sudoku',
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
    { name: 'ナンプレ（数独）問題一覧', href: '/sudoku' },
  ];

  return (
    <div className="space-y-6">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: '無料ナンプレ（数独）問題一覧',
          description:
            '唯一解検証済みのオリジナルナンプレ（数独）をブラウザで無料プレイできる問題一覧。',
          path: '/sudoku',
          puzzles: sudokus,
        })}
      />
      <Breadcrumb items={breadcrumbs} />

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
              <Grid3X3 className="h-3.5 w-3.5" />
              <span>公開中 {sudokus.length}問 ・ すべて唯一解検証済み</span>
            </div>
            <h1 className="mt-2.5 text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-100">
              無料ナンプレ（数独）問題一覧
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
              すべて投稿時に唯一解チェックを通過したオリジナルナンプレです。初期ヒント数（初級・中級・上級目安）で絞り込んで、ブラウザから今すぐ無料で遊べます。
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href="/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-700 sm:text-sm"
            >
              <PlusCircle className="h-4 w-4" />
              <span>ナンプレを作る</span>
            </Link>
            <Link
              href="/crossword"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>クロスワード一覧へ</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <CategoryPuzzleList
        puzzles={items}
        filterOptions={SUDOKU_FILTER_OPTIONS}
        accent="sky"
        emptyLabel="該当するナンプレ問題が見つかりませんでした"
      />

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
          <BookOpen className="h-4 w-4 text-sky-600 dark:text-sky-400" />
          <span>ナンプレをもっと楽しむガイド</span>
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Link
            href="/guide/sudoku"
            className="rounded-lg border border-slate-200/80 p-4 transition hover:border-sky-300 dark:border-slate-800 dark:hover:border-sky-600"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              ナンプレの基本ルール・遊び方
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              初心者向けの基本3ルールとクロスチェック法・メモ機能を解説。
            </p>
          </Link>
          <Link
            href="/guide/sudoku-techniques"
            className="rounded-lg border border-slate-200/80 p-4 transition hover:border-sky-300 dark:border-slate-800 dark:hover:border-sky-600"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              中級・上級テクニック解説
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              予約（ネイキッドペア）やロックドキャンディデイト、X-Wingを図解。
            </p>
          </Link>
          <Link
            href="/guide/sudoku-unique-solution"
            className="rounded-lg border border-slate-200/80 p-4 transition hover:border-sky-300 dark:border-slate-800 dark:hover:border-sky-600"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              唯一解ナンプレの作り方
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              ヒント数と難易度の目安や、良問を設計する4ステップを紹介。
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
