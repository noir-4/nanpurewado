import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  Sparkles,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { RelatedGuidesSection } from '@/components/guide/RelatedGuidesSection';
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from '@/lib/seo';
import { getAbsoluteUrl, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'クロスワードの作り方ガイド・良問を作るコツ',
  description:
    'ブラウザでオリジナルクロスワードを作成する手順と良問を作る3つのコツを解説。カギ番号の自動採番ルール、カタカナ小文字（ッ・ャ・ュ・ョ）の扱い方、黒マス配置のポイントまで網羅。',
  keywords: [
    'クロスワード 作り方',
    'クロスワード 作成 コツ',
    'クロスワード ルール 小文字',
    'クロスワード 自動採番',
    'クロスワード 問題 作成',
  ],
  alternates: {
    canonical: '/guide/crossword',
  },
  openGraph: {
    type: 'article',
    url: '/guide/crossword',
    title: `クロスワードの作り方ガイド・良問を作るコツ | ${SITE_NAME}`,
    description:
      '3×3〜15×15サイズのクロスワード作成手順と、カギ番号自動採番・小文字ルール・良問を作るコツを解説。',
  },
};

const CROSSWORD_FAQS = [
  {
    question: 'クロスワードで「ッ・ャ・ュ・ョ」などの小文字はどう扱われますか？',
    answer:
      '一般的なクロスワードのルールに従い、盤面はカタカナ表記で統一され、小文字（ッ・ャ・ュ・ョ・ァ・ィ・ゥ・ェ・ォ・ヮ等）は自動で通常文字（ツ・ヤ・ユ・ヨ等）として正規化されます。ひらがなで入力した場合も自動でカタカナに変換されます。濁音・半濁音（ガ・パ等）は別の文字として区別されます。',
  },
  {
    question: '何マス×何マスまでクロスワードを作成できますか？',
    answer:
      '最小3×3のミニサイズから最大15×15の本格サイズまで、タテ・ヨコそれぞれ自由に盤面サイズを設定できます。',
  },
  {
    question: 'カギ番号は自分で付ける必要がありますか？',
    answer:
      'いいえ。白マスと黒マスを配置するだけで、2文字以上続くタテ・ヨコの言葉の先頭マスに左上から自動でカギ番号が割り振られます。',
  },
];

export default function CrosswordGuidePage() {
  const breadcrumbs = [
    { name: 'ホーム', href: '/' },
    { name: 'ガイド一覧', href: '/guide' },
    { name: 'クロスワードの作り方ガイド', href: '/guide/crossword' },
  ];

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'クロスワードの作り方ガイド・良問を作るコツ',
    description:
      'クロスワードの自動採番ルール、小文字の扱い方、そして解きやすくて楽しいクロスワードを作る3つのステップを紹介。',
    inLanguage: 'ja',
    mainEntityOfPage: getAbsoluteUrl('/guide/crossword'),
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
    name: '楽しいクロスワードパズルの作り方',
    description:
      '初心者でも解きやすく面白いオリジナルクロスワードを作るための3ステップ。',
    step: [
      {
        '@type': 'HowToStep',
        name: 'まずは4×4〜6×6の小さいサイズから始める',
        text: 'メインにしたい4〜5文字のテーマ語を1〜2個配置し、そこから縦横に交差する短い言葉を当てはめます。',
      },
      {
        '@type': 'HowToStep',
        name: '「ン」で終わる言葉や黒マスの配置を活用する',
        text: '「ン」が入るマスがタテやヨコの先頭にならないように黒マスを配置して区切ります。',
      },
      {
        '@type': 'HowToStep',
        name: '答えが1つに決まるヒント文（カギ）を書く',
        text: '複数の候補が出ないよう特徴を具体的に書き、解く人が気持ちよく閃くカギ文を作成します。',
      },
    ],
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={articleJsonLd} />
      <JsonLd data={howToJsonLd} />
      <JsonLd data={buildFaqJsonLd(CROSSWORD_FAQS)} />

      <Breadcrumb items={breadcrumbs} />

      <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>クリエイター向けガイド</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
          クロスワードの作り方ガイド・良問を作るコツ
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          当サイトでは、3×3のミニサイズから本格的な15×15サイズまで、ブラウザ上で誰でも簡単にクロスワードパズルを作成・公開できます。カギ番号の割り振りはすべて自動で行われます。
        </p>

        <hr className="my-6 border-slate-100 dark:border-slate-800" />

        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>当サイトの自動採番ルールと文字仕様</span>
          </h2>
          <div className="space-y-3 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                1. カギ番号はリアルタイムで自動計算されます
              </h3>
              <p className="mt-1">
                2文字以上続く白マスの先頭（左端または左隣が黒マスなら「ヨコのカギ」、上端または上隣が黒マスなら「タテのカギ」）に対し、左上から順番に自動で 1, 2, 3... と番号が振られます。面倒な番号計算は一切不要です。
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                2. カタカナ表記＆小文字（ッ・ャ・ュ・ョ等）は自動で通常文字に正規化されます
              </h3>
              <p className="mt-1">
                クロスワードの一般的なルールに従い、盤面はカタカナで表示され、ひらがなで入力しても自動でカタカナに変換されます。また促音や拗音などの小文字（ッ、ャ、ュ、ョ、ァ、ィ、ゥ、ェ、ォ、ヮ等）は、すべて大文字（ツ、ヤ、ユ、ヨ、ア、イ、ウ、エ、オ、ワ等）として扱われます。たとえば「キップ（切符）」と「キツネ（狐）」は3文字目の「ツ」で交差させることができます。一方、濁音・半濁音（ガ、パ等）はそのまま別の文字として区別されます。
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span>解きやすくて楽しいクロスワードを作る3つのステップ</span>
          </h2>
          <div className="space-y-4 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                ステップ1：まずは4×4〜6×6の小さいサイズから始める
              </h3>
              <p className="mt-1">
                初めて作るときは4×4や5×5のサイズがおすすめです。まずはメインにしたい長めの言葉（例：4〜5文字のテーマ語）を1〜2個配置し、そこから縦横に交差する短い言葉を当てはめていきましょう。
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                ステップ2：「ン」で終わる言葉や黒マスの配置を活用する
              </h3>
              <p className="mt-1">
                日本語では「ン」から始まる単語がないため、「ン」が入るマスはタテまたはヨコの先頭にならないように黒マスを配置するのがコツです。うまく言葉が繋がらない場所には黒マスを置いて区切りましょう。
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                ステップ3：ヒント文（カギ）は「誰が読んでも答えが1つに決まる」ように書く
              </h3>
              <p className="mt-1">
                「赤い食べ物」だけだと「りんご」「いちご」「とまと」など複数の候補が考えられます。「青森県が名産の赤い果物」のように、解く人が気持ちよく閃くヒント文を心がけるとクリア率がアップします。
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <HelpCircle className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>クロスワード作成に関するよくある質問</span>
          </h2>
          <dl className="space-y-3">
            {CROSSWORD_FAQS.map((faq) => (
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

        <section className="mt-8 rounded-xl bg-indigo-50 p-5 dark:bg-indigo-950/40">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-indigo-900 dark:text-indigo-200">
                <HelpCircle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>あなただけのオリジナル問題を作ってみませんか？</span>
              </h3>
              <p className="mt-1 text-xs text-indigo-800 dark:text-indigo-300">
                作成画面から「クロスワード作成」を選んで、今すぐパズルを公開できます。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/create"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                <span>パズル作成画面へ</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/guide/sudoku"
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-indigo-950"
              >
                <span>ナンプレガイドへ</span>
              </Link>
            </div>
          </div>
        </section>
      </article>

      <RelatedGuidesSection currentSlug="crossword" />
    </div>
  );
}
