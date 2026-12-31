import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, BookOpen, Grid3X3, Sparkles } from 'lucide-react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { GUIDE_ARTICLES } from '@/lib/guides';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { getAbsoluteUrl, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'ナンプレ・クロスワードの遊び方・作り方ガイド一覧',
  description:
    'ナンプレ（数独）の基本ルールから中上級テクニック・唯一解問題の作り方、クロスワードの黒マス設計・カギ文の書き方まで、パズルをもっと楽しむためのオリジナル解説ガイド一覧。',
  alternates: {
    canonical: '/guide',
  },
  openGraph: {
    type: 'website',
    url: '/guide',
    title: `遊び方・作り方ガイド一覧 | ${SITE_NAME}`,
    description:
      'ナンプレとクロスワードの解き方・作り方を初級から上級・クリエイター向けまで解説するガイド集。',
  },
};

export default function GuideIndexPage() {
  const breadcrumbs = [
    { name: 'ホーム', href: '/' },
    { name: '遊び方・作り方ガイド一覧', href: '/guide' },
  ];

  const sudokuGuides = GUIDE_ARTICLES.filter((g) => g.category === 'sudoku');
  const crosswordGuides = GUIDE_ARTICLES.filter(
    (g) => g.category === 'crossword'
  );

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${SITE_NAME} 遊び方・作り方ガイド一覧`,
    numberOfItems: GUIDE_ARTICLES.length,
    itemListElement: GUIDE_ARTICLES.map((guide, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: guide.title,
      url: getAbsoluteUrl(guide.href),
    })),
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={itemListJsonLd} />
      <Breadcrumb items={breadcrumbs} />

      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
          <BookOpen className="h-3.5 w-3.5" />
          <span>パズル解説・作り方コラム</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
          遊び方・作り方ガイド一覧
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          ナンプレ（数独）のルールと上級解法テクニック、クロスワードの盤面設計や面白いヒント文の書き方まで、解く楽しさ・作る楽しさが広がるオリジナル解説記事をまとめています。
        </p>

        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Grid3X3 className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <span>ナンプレ（数独）ガイド</span>
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sudokuGuides.map((guide) => (
              <Link
                key={guide.slug}
                href={guide.href}
                className="flex flex-col justify-between rounded-xl border border-slate-200 p-5 transition hover:border-sky-300 hover:bg-sky-50/30 dark:border-slate-800 dark:hover:border-sky-600 dark:hover:bg-sky-950/20"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                      {guide.level}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      読了目安 {guide.readingTime}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">
                    {guide.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {guide.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400">
                  <span>記事を読む</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-10 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>クロスワードガイド</span>
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {crosswordGuides.map((guide) => (
              <Link
                key={guide.slug}
                href={guide.href}
                className="flex flex-col justify-between rounded-xl border border-slate-200 p-5 transition hover:border-indigo-300 hover:bg-indigo-50/30 dark:border-slate-800 dark:hover:border-indigo-600 dark:hover:bg-indigo-950/20"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {guide.level}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      読了目安 {guide.readingTime}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">
                    {guide.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {guide.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                  <span>記事を読む</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-xl bg-slate-50 p-5 dark:bg-slate-800/60">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                読んだら実際にパズルで試してみよう
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                公開されているパズルを解くのも、自分のオリジナル問題を作って出題するのもすべて無料です。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
              >
                <span>パズルを解く</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/create"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span>パズルを作る</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
