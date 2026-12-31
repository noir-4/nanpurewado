import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowRight, BookOpen, Compass, Info, Keyboard } from 'lucide-react';
import { PlayPuzzleClient } from '@/components/play/PlayPuzzleClient';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { getServerPuzzleById, getServerPuzzles } from '@/lib/puzzleServer';
import {
  buildBreadcrumbJsonLd,
  buildPuzzleGameJsonLd,
  getPuzzleSummaryStats,
  toPuzzleListItem,
} from '@/lib/seo';
import { SITE_NAME } from '@/lib/site';
import { BasePuzzle, isSudokuPuzzle } from '@/types/puzzle';

export const revalidate = 60;

interface PlayPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PlayPageProps): Promise<Metadata> {
  const { id } = await params;
  const { puzzle, loaded } = await getServerPuzzleById(id);

  if (loaded && !puzzle) {
    return {
      title: 'パズルが見つかりませんでした',
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  if (!puzzle) {
    return {
      title: 'パズルをプレイ',
      description: `${SITE_NAME}で公開されているオリジナルナンプレ・クロスワードをブラウザで無料プレイ！`,
      alternates: {
        canonical: `/play/${id}`,
      },
    };
  }

  const { typeLabel, description } = getPuzzleSummaryStats(puzzle);
  const pageTitle = `「${puzzle.title}」をプレイ（${typeLabel}）`;

  return {
    title: pageTitle,
    description,
    keywords: [
      puzzle.title,
      puzzle.author,
      typeLabel,
      puzzle.type === 'sudoku' ? '数独' : 'クロスワードパズル',
      '無料パズル',
      'ブラウザゲーム',
    ],
    alternates: {
      canonical: `/play/${id}`,
    },
    openGraph: {
      type: 'article',
      url: `/play/${id}`,
      title: `${pageTitle} | ${SITE_NAME}`,
      description,
      publishedTime: puzzle.createdAt,
      authors: [puzzle.author],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${pageTitle} | ${SITE_NAME}`,
      description,
    },
  };
}

function estimateSudokuDifficulty(clueCount: number): string {
  if (clueCount >= 36) return 'やさしめ（初級目安）';
  if (clueCount >= 28) return '標準（中級目安）';
  return '歯ごたえあり（上級目安）';
}

function getPuzzleDetailSpecs(puzzle: BasePuzzle): Array<{
  label: string;
  value: string;
}> {
  if (isSudokuPuzzle(puzzle)) {
    let clueCount = 0;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (puzzle.boardData.initialBoard?.[r]?.[c] > 0) clueCount++;
      }
    }
    const emptyCount = 81 - clueCount;
    return [
      { label: 'ジャンル', value: 'ナンプレ（数独・唯一解検証済み）' },
      { label: '盤面サイズ', value: '9×9（全81マス）' },
      { label: '初期ヒント数', value: `${clueCount}マス（残り ${emptyCount}マス）` },
      { label: '難易度目安', value: estimateSudokuDifficulty(clueCount) },
    ];
  }

  const { rows, cols, grid, clues } = puzzle.boardData;
  let whiteCells = 0;
  let blackCells = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid?.[r]?.[c]?.isBlack) blackCells++;
      else whiteCells++;
    }
  }
  const acrossCount = clues?.across?.length ?? 0;
  const downCount = clues?.down?.length ?? 0;
  return [
    { label: 'ジャンル', value: 'クロスワードパズル' },
    { label: '盤面サイズ', value: `${rows}×${cols}（白マス ${whiteCells} / 黒マス ${blackCells}）` },
    { label: 'カギの数', value: `全${acrossCount + downCount}問（ヨコ ${acrossCount} / タテ ${downCount}）` },
    { label: '文字ルール', value: 'カタカナ表記（小文字は通常文字に自動正規化）' },
  ];
}

export default async function PlayPuzzlePage({ params }: PlayPageProps) {
  const { id } = await params;
  const [{ puzzle, loaded }, { puzzles: allPuzzles }] = await Promise.all([
    getServerPuzzleById(id),
    getServerPuzzles(),
  ]);

  if (loaded && !puzzle) {
    notFound();
  }

  const typeLabel =
    puzzle?.type === 'crossword' ? 'クロスワード' : 'ナンプレ（数独）';

  const breadcrumbs = puzzle
    ? [
        { name: 'ホーム', href: '/' },
        {
          name: typeLabel,
          href: puzzle.type === 'crossword' ? '/crossword' : '/sudoku',
        },
        { name: puzzle.title, href: `/play/${puzzle.id}` },
      ]
    : [
        { name: 'ホーム', href: '/' },
        { name: 'パズルをプレイ', href: `/play/${id}` },
      ];

  const otherPuzzles = allPuzzles.filter((p) => p.id !== id);
  const sameTypePuzzles = puzzle
    ? otherPuzzles.filter((p) => p.type === puzzle.type)
    : [];
  const differentTypePuzzles = puzzle
    ? otherPuzzles.filter((p) => p.type !== puzzle.type)
    : otherPuzzles;
  const relatedPuzzles = [
    ...sameTypePuzzles.slice(0, 4),
    ...differentTypePuzzles.slice(0, 2),
  ]
    .slice(0, 6)
    .map(toPuzzleListItem);

  const detailSpecs = puzzle ? getPuzzleDetailSpecs(puzzle) : [];
  const summaryStats = puzzle ? getPuzzleSummaryStats(puzzle) : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      {puzzle && <JsonLd data={buildPuzzleGameJsonLd(puzzle)} />}
      <Breadcrumb items={breadcrumbs} />
      <PlayPuzzleClient
        puzzleId={id}
        initialPuzzle={puzzle ? { ...puzzle, searchKeywords: [] } : null}
        initialLoaded={loaded}
      />

      {puzzle && summaryStats && (
        <section
          aria-labelledby="puzzle-about-heading"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="puzzle-about-heading"
              className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100"
            >
              <Info className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <span>このパズルの概要と遊び方</span>
            </h2>
            <Link
              href={
                isSudokuPuzzle(puzzle) ? '/guide/sudoku' : '/guide/crossword'
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>
                {isSudokuPuzzle(puzzle)
                  ? 'ナンプレの解き方ガイド'
                  : 'クロスワードの遊び方・作り方'}
              </span>
            </Link>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            {summaryStats.description}
          </p>

          <dl className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {detailSpecs.map((spec) => (
              <div
                key={spec.label}
                className="rounded-lg bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/60"
              >
                <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {spec.label}
                </dt>
                <dd className="mt-0.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
            <p className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
              <Keyboard className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span>操作のヒント</span>
            </p>
            {isSudokuPuzzle(puzzle) ? (
              <p className="mt-1">
                タテ列・ヨコ列・3×3ブロックに1〜9が重複せず1つずつ入るようにマスを埋めます。PCでは数字キー（1〜9）で入力、
                <kbd className="mx-0.5 rounded border border-slate-300 bg-white px-1 py-0.5 font-mono text-[10px] dark:border-slate-600 dark:bg-slate-900">
                  M
                </kbd>
                キーで候補メモ切替、矢印キーでマス移動ができます。入力内容とタイムは自動でブラウザに保存されます。
              </p>
            ) : (
              <p className="mt-1">
                カギ一覧から問題を選ぶか、盤面の白マスをタップして文字を入力します。ひらがなで入力しても自動でカタカナに変換され、小文字（ッ・ャ・ュ・ョ等）は通常文字として判定されます。同じマスをもう一度タップするとタテ・ヨコの入力方向を切り替えられます。
              </p>
            )}
          </div>
        </section>
      )}

      {relatedPuzzles.length > 0 && (
        <section
          aria-labelledby="related-puzzles-heading"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="related-puzzles-heading"
              className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100"
            >
              <Compass className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <span>他のパズルに挑戦</span>
            </h2>
            <Link
              href={
                puzzle?.type === 'crossword'
                  ? '/crossword'
                  : puzzle?.type === 'sudoku'
                    ? '/sudoku'
                    : '/'
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
            >
              <span>
                {puzzle?.type === 'crossword'
                  ? 'クロスワード一覧を見る'
                  : puzzle?.type === 'sudoku'
                    ? 'ナンプレ一覧を見る'
                    : 'パズル一覧をすべて見る'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ul className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPuzzles.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/play/${item.id}`}
                  className="flex flex-col justify-between rounded-lg border border-slate-200/80 bg-white p-3.5 transition hover:border-sky-300 hover:bg-sky-50/30 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-600 dark:hover:bg-sky-950/20"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.type === 'sudoku'
                          ? 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                          : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                      }`}
                    >
                      {item.type === 'sudoku' ? 'ナンプレ' : 'クロスワード'}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.shortSpec}
                    </span>
                  </div>
                  <p className="mt-2 truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    作: {item.author} ・ プレイ {item.playCount}人
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
