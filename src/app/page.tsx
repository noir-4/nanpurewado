import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { HomeClient } from '@/components/home/HomeClient';
import { JsonLd } from '@/components/JsonLd';
import { getServerPuzzles } from '@/lib/puzzleServer';
import {
  buildFaqJsonLd,
  buildPuzzleListJsonLd,
  toPuzzleListItem,
} from '@/lib/seo';
import { SITE_DEFAULT_TITLE, SITE_DESCRIPTION } from '@/lib/site';
import { BookOpen, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';

export const revalidate = 60;

export const metadata: Metadata = {
  title: {
    absolute: SITE_DEFAULT_TITLE,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: '/',
  },
};

const HOME_FAQS = [
  {
    question: '無料で遊べますか？',
    answer: 'はい。プレイも問題の作成・公開も、登録不要・無料です。',
  },
  {
    question: 'ナンプレの答えは必ず1通りですか？',
    answer: 'はい。投稿時に唯一解チェックを通った問題のみ公開されます。',
  },
  {
    question: '友達と共有できますか？',
    answer: 'はい。各パズルのURLを共有するだけで同じ問題に挑戦できます。',
  },
  {
    question: '途中で閉じても大丈夫ですか？',
    answer: '入力内容とタイムはブラウザに自動保存され、続きから再開できます。',
  },
];

export default async function HomePage() {
  const { puzzles, loaded } = await getServerPuzzles();
  const puzzleListItems = puzzles.map(toPuzzleListItem);
  const latestCrosswords = puzzleListItems
    .filter((p) => p.type === 'crossword')
    .slice(0, 6);

  return (
    <div className="space-y-8">
      {puzzles.length > 0 && <JsonLd data={buildPuzzleListJsonLd(puzzles)} />}
      <JsonLd data={buildFaqJsonLd(HOME_FAQS)} />

      <HomeClient initialPuzzles={puzzleListItems} initialLoaded={loaded} />

      {/* クロスワードへの内部リンク補強（初期タブがナンプレでもクロール可能にする） */}
      {latestCrosswords.length > 0 && (
        <section
          aria-labelledby="latest-crosswords-heading"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="latest-crosswords-heading"
              className="text-base font-bold text-slate-900 sm:text-lg"
            >
              新着クロスワードパズル
            </h2>
            <Link
              href="/guide/crossword"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
            >
              <span>クロスワードの作り方を見る</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {latestCrosswords.map((cw) => (
              <li key={cw.id}>
                <Link
                  href={`/play/${cw.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-indigo-300 hover:text-indigo-700"
                >
                  <span className="truncate">{cw.title}</span>
                  <span className="ml-2 shrink-0 text-[11px] font-normal text-slate-500">
                    作: {cw.author}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* SEO & ユーザーガイド紹介セクション */}
      <section
        aria-labelledby="about-site-heading"
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7"
      >
        <h2
          id="about-site-heading"
          className="text-base font-bold text-slate-900 sm:text-lg"
        >
          このサイトについて
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
          登録不要・無料でナンプレとクロスワードを遊んだり作ったりできるサイトです。
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-slate-500" />
              <h3>唯一解のナンプレ</h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              作成時に唯一解を自動検証。候補メモやハイライト機能付きです。
            </p>
            <Link
              href="/guide/sudoku"
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>ナンプレの遊び方</span>
            </Link>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Sparkles className="h-4 w-4 text-slate-500" />
              <h3>自動採番クロスワード</h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              3×3〜15×15に対応。カギ番号は自動で割り振られます。
            </p>
            <Link
              href="/guide/crossword"
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>クロスワードの作り方</span>
            </Link>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ArrowRight className="h-4 w-4 text-slate-500" />
              <h3>URLで簡単シェア</h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              作った問題は専用URLですぐに共有できます。
            </p>
            <Link
              href="/create"
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:underline"
            >
              <span>パズルを作る</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* よくある質問 */}
        <div className="mt-6 border-t border-slate-100 pt-6">
          <h3 className="text-sm font-bold text-slate-900">よくある質問</h3>
          <dl className="mt-3 divide-y divide-slate-100">
            {HOME_FAQS.map((faq) => (
              <div key={faq.question} className="py-3 first:pt-0 last:pb-0">
                <dt className="text-xs font-bold text-slate-900 sm:text-sm">
                  Q. {faq.question}
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-slate-600">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
