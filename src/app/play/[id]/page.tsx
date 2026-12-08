import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PlayPuzzleClient } from '@/components/play/PlayPuzzleClient';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { getServerPuzzleById } from '@/lib/puzzleServer';
import {
  buildBreadcrumbJsonLd,
  buildPuzzleGameJsonLd,
  getPuzzleSummaryStats,
} from '@/lib/seo';
import { SITE_NAME } from '@/lib/site';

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

export default async function PlayPuzzlePage({ params }: PlayPageProps) {
  const { id } = await params;
  const { puzzle, loaded } = await getServerPuzzleById(id);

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
          href: puzzle.type === 'crossword' ? '/guide/crossword' : '/guide/sudoku',
        },
        { name: puzzle.title, href: `/play/${puzzle.id}` },
      ]
    : [
        { name: 'ホーム', href: '/' },
        { name: 'パズルをプレイ', href: `/play/${id}` },
      ];

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      {puzzle && <JsonLd data={buildPuzzleGameJsonLd(puzzle)} />}
      <Breadcrumb items={breadcrumbs} />
      <PlayPuzzleClient
        puzzleId={id}
        initialPuzzle={puzzle ? { ...puzzle, searchKeywords: [] } : null}
        initialLoaded={loaded}
      />
    </div>
  );
}
