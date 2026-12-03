import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { HomeClient } from '@/components/home/HomeClient';
import { JsonLd } from '@/components/JsonLd';
import { getServerPuzzles } from '@/lib/puzzleServer';
import { buildFaqJsonLd, buildPuzzleListJsonLd } from '@/lib/seo';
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
    question: 'ナンプレ（数独）やクロスワードは無料で遊べますか？',
    answer:
      'はい。すべてのナンプレ・クロスワードのプレイおよびオリジナル問題の作成・公開は、会員登録不要・完全無料でご利用いただけます。',
  },
  {
    question: '公開されているナンプレは必ず1通りの答えに決まりますか？',
    answer:
      'はい。投稿時に内蔵の唯一解ソルバーで自動検証を行っているため、答えが複数存在したり解けなかったりする問題は公開されない仕組みになっています。',
  },
  {
    question: '友達や家族とみんなで同じパズルで遊べますか？',
    answer:
      'はい。すべてのパズルに専用URLが発行されるため、URLをコピーしてLINEやX（旧Twitter）などで共有するだけで、友達や家族と皆で同じ問題に挑戦したりクリアタイムを競い合ったりできます。',
  },
  {
    question: 'プレイ途中でページを閉じても大丈夫ですか？',
    answer:
      '入力内容やメモ、経過タイムはブラウザの自動セーブ機能（localStorage）に保存されるため、あとから同じURLを開けば続きから再開できます。',
  },
];

export default async function HomePage() {
  const { puzzles, loaded } = await getServerPuzzles();
  const latestCrosswords = puzzles
    .filter((p) => p.type === 'crossword')
    .slice(0, 6);

  return (
    <div className="space-y-8">
      {puzzles.length > 0 && <JsonLd data={buildPuzzleListJsonLd(puzzles)} />}
      <JsonLd data={buildFaqJsonLd(HOME_FAQS)} />

      <HomeClient initialPuzzles={puzzles} initialLoaded={loaded} />

      {/* クロスワードへの内部リンク補強（初期タブがナンプレでもクロール可能にする） */}
      {latestCrosswords.length > 0 && (
        <section
          aria-labelledby="latest-crosswords-heading"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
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
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"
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
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <h2
          id="about-site-heading"
          className="text-lg font-bold text-slate-900 sm:text-xl"
        >
          ナンプレ＆クロスワード広場の特徴 — 作って皆で遊べる無料パズルサイト
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
          「ナンプレ＆クロスワード広場」は、パソコン・スマートフォンどちらのブラウザからでも、アプリ不要・登録不要で楽しめる無料のパズル共有サイトです。毎日の脳トレやスキマ時間の気分転換はもちろん、オリジナル問題を作って友達や家族、SNSの仲間と皆で遊べるコミュニティとしてご活用いただけます。
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-sky-600" />
              <h3>唯一解保証のナンプレ</h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              すべてのナンプレ（数独）は作成時に唯一解ソルバーで検証済み。候補メモや同じ数字のハイライト機能で快適に解けます。
            </p>
            <Link
              href="/guide/sudoku"
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>ナンプレの遊び方・コツ</span>
            </Link>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              <h3>自動採番つきクロスワード</h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              3×3のミニクロスから本格的な15×15サイズまで対応。カギ番号の自動計算や小文字の自動正規化により、誰でも楽しく作れます。
            </p>
            <Link
              href="/guide/crossword"
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>クロスワードの作り方ガイド</span>
            </Link>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ArrowRight className="h-4 w-4 text-emerald-600" />
              <h3>URLシェアで皆で遊べる</h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              作成したオリジナル問題は専用URLですぐに公開され、X（旧Twitter）や友達・家族への共有もワンクリック。皆で同じ問題に挑戦でき、プレイ人数やクリア率も集計されます。
            </p>
            <Link
              href="/create"
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
            >
              <span>オリジナルパズルを作る</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* よくある質問 */}
        <div className="mt-6 border-t border-slate-100 pt-6">
          <h3 className="text-sm font-bold text-slate-900">よくある質問</h3>
          <dl className="mt-3 space-y-3">
            {HOME_FAQS.map((faq) => (
              <div key={faq.question} className="rounded-xl bg-slate-50 p-3.5">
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
