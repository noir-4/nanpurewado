import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { RelatedGuidesSection } from '@/components/guide/RelatedGuidesSection';
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from '@/lib/seo';
import { getAbsoluteUrl, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'ナンプレ（数独）の遊び方・解き方のコツ',
  description:
    '初心者から中級者までわかるナンプレ（数独）の基本ルール3つと、クロスチェック法・フルハウス・候補数字メモを活用した解き方のコツをわかりやすく解説。',
  keywords: [
    'ナンプレ 遊び方',
    '数独 ルール',
    'ナンプレ 解き方 コツ',
    '数独 初心者',
    'ナンプレ メモ',
    '唯一解 ナンプレ',
  ],
  alternates: {
    canonical: '/guide/sudoku',
  },
  openGraph: {
    type: 'article',
    url: '/guide/sudoku',
    title: `ナンプレ（数独）の遊び方・解き方のコツ | ${SITE_NAME}`,
    description:
      'ナンプレ（数独）の基本ルール3つと、初心者でもすぐ実践できる解き方のコツを解説。',
  },
};

const SUDOKU_FAQS = [
  {
    question: 'ナンプレと数独は違うパズルですか？',
    answer:
      'いいえ、基本ルールは同じ9×9の論理数字パズルです。日本では「ナンプレ（ナンバープレース）」や「数独」と呼ばれています。',
  },
  {
    question: 'ナンプレの「唯一解」とは何ですか？',
    answer:
      'ルールを満たす完成盤面が「ただ1通りだけ」に定まることを指します。当サイトでは投稿時に自動で唯一解チェックを行っているため、論理だけで必ず最後まで解けます。',
  },
  {
    question: '途中で分からなくなったときはどうすればいいですか？',
    answer:
      'プレイ画面の「メモ入力」モード（キーボードの M キーでも切替可能）を使い、各マスに入りうる候補数字を書き出すのがおすすめです。確定数字を入れると関連する列・ブロックの候補メモも自動で整理されます。',
  },
];

export default function SudokuGuidePage() {
  const breadcrumbs = [
    { name: 'ホーム', href: '/' },
    { name: 'ガイド一覧', href: '/guide' },
    { name: 'ナンプレの遊び方・解き方のコツ', href: '/guide/sudoku' },
  ];

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'ナンプレ（数独）の遊び方・解き方のコツ',
    description:
      'ナンプレ（数独）の基本ルール3つと、クロスチェック法や候補数字メモを使った解き方のコツを解説。',
    inLanguage: 'ja',
    mainEntityOfPage: getAbsoluteUrl('/guide/sudoku'),
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
    },
  };

  const howToJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'ナンプレ（数独）の解き方ステップ',
    description:
      '初心者から中級者まで実践できるナンプレの基本的な解き方手順。',
    step: [
      {
        '@type': 'HowToStep',
        name: 'たくさん出ている数字から注目する（クロスチェック法）',
        text: 'すでに多く配置されている数字を選び、まだその数字が入っていない3×3ブロックに対してタテ・ヨコのラインを照らし合わせて確定マスを探します。',
      },
      {
        '@type': 'HowToStep',
        name: '残り1・2マスの列やブロックを探す（フルハウス・ラストワン）',
        text: 'タテ列・ヨコ列・3×3ブロックの中で7〜8個の数字が埋まっている場所を探し、使われていない数字を特定します。',
      },
      {
        '@type': 'HowToStep',
        name: '候補数字メモ機能を活用する',
        text: 'メモ入力モードをONにして各マスに入りうる1〜9の候補を仮置きし、候補が1つだけのマスやブロック内で1箇所しか入らない数字を見つけます。',
      },
    ],
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={articleJsonLd} />
      <JsonLd data={howToJsonLd} />
      <JsonLd data={buildFaqJsonLd(SUDOKU_FAQS)} />

      <Breadcrumb items={breadcrumbs} />

      <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
          <BookOpen className="h-3.5 w-3.5" />
          <span>パズル解説ガイド</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
          ナンプレ（数独）の遊び方・解き方のコツ
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          ナンプレ（ナンバープレース／数独）は、9×9のマス目に1から9までの数字をルールに従って埋めていく世界中で人気の論理パズルです。計算は必要なく、注意力と推理力だけで誰でも楽しく遊べます。
        </p>

        <hr className="my-6 border-slate-100 dark:border-slate-800" />

        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <CheckCircle2 className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <span>基本ルールはたったの3つ</span>
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <div className="text-xs font-bold text-sky-600 dark:text-sky-400">ルール 1</div>
              <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                ヨコの列に1〜9
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                横一列（9マス）の中に、1〜9の数字が重複しないように1つずつ入ります。
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <div className="text-xs font-bold text-sky-600 dark:text-sky-400">ルール 2</div>
              <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                タテの列に1〜9
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                縦一列（9マス）の中にも、1〜9の数字が重複しないように1つずつ入ります。
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <div className="text-xs font-bold text-sky-600 dark:text-sky-400">ルール 3</div>
              <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                3×3ブロックに1〜9
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                太線で囲まれた3×3のブロック（9マス）の中にも、1〜9が1つずつ入ります。
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <span>初心者から中級者へのステップアップ・解き方のコツ</span>
          </h2>
          <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                1. たくさん出ている数字から注目する（クロスチェック法）
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                当サイトでは、数字が入っているマスをタップすると盤面上の「同じ数字」がすべてハイライト表示されます。すでに多く配置されている数字を選び、まだその数字が入っていない3×3ブロックに対してタテ・ヨコのラインを照らし合わせると、入れる場所が1つに絞れるマスがすぐに見つかります。
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                2. 残り1・2マスの列やブロックを探す（フルハウス・ラストワン）
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                タテ列・ヨコ列・3×3ブロックの中で、すでに7〜8個の数字が埋まっている場所を探しましょう。まだ使われていない数字を数えるだけで、簡単に空白マスを確定できます。
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                3. 「候補数字メモ」機能を活用する
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                中級以上の問題では、1つのマスに入りうる候補を小さくメモしておくのが定石です。プレイ画面の「メモ入力」モードをONにすると、各マスに1〜9の小さな候補数字を仮置きできます。あるマスに入る候補が1つだけになったり、ブロック内で特定の候補が1箇所にしか入らないことが視覚的にわかります。
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <HelpCircle className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <span>ナンプレに関するよくある質問</span>
          </h2>
          <dl className="space-y-3">
            {SUDOKU_FAQS.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"
              >
                <dt className="text-xs font-bold text-slate-900 sm:text-sm dark:text-slate-100">
                  Q. {faq.question}
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-8 rounded-xl bg-sky-50 p-5 dark:bg-sky-950/40">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-sky-900 dark:text-sky-200">
                <Sparkles className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <span>実際にパズルを遊んでみよう！</span>
              </h3>
              <p className="mt-1 text-xs text-sky-800 dark:text-sky-300">
                理解したらさっそく公開されているナンプレに挑戦したり、自分で唯一解パズルを作ってみましょう。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
              >
                <span>問題を解く</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/guide/crossword"
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-white px-4 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 dark:border-sky-800 dark:bg-slate-900 dark:text-sky-300 dark:hover:bg-sky-950"
              >
                <span>クロスワードガイドへ</span>
              </Link>
            </div>
          </div>
        </section>
      </article>

      <RelatedGuidesSection currentSlug="sudoku" />
    </div>
  );
}
