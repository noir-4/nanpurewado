import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { getAbsoluteUrl, getSiteUrl, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'このサイトについて',
  description: `${SITE_NAME}の特徴、唯一解チェックや通報対応などの機能、サイト情報を掲載しています。`,
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    type: 'website',
    url: '/about',
    title: `このサイトについて | ${SITE_NAME}`,
    description: `${SITE_NAME}の特徴とサイト情報です。`,
  },
};

export default function AboutPage() {
  const breadcrumbs = [
    { name: 'ホーム', href: '/' },
    { name: 'このサイトについて', href: '/about' },
  ];

  const aboutJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `このサイトについて | ${SITE_NAME}`,
    url: getAbsoluteUrl('/about'),
    inLanguage: 'ja',
    description:
      'ナンプレ（数独）とクロスワードを無料・登録不要で作って皆で遊べるWebパズル共有サイトのサイト情報。',
    mainEntity: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: getSiteUrl(),
    },
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={aboutJsonLd} />
      <Breadcrumb items={breadcrumbs} />

      <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
          サイト紹介
        </div>

        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
          {SITE_NAME}について
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          「{SITE_NAME}」は、ナンプレ（数独）やクロスワードをブラウザ上で気軽に遊んだり、自分でオリジナル問題を作って共有したりできる無料のパズルサイトです。
        </p>

        <hr className="my-6 border-slate-100 dark:border-slate-800" />

        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            当サイトのこだわり
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                無料・登録不要ですぐ遊べる
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                アカウント登録は一切不要です。プレイ途中の入力やタイム、お気に入りはブラウザに自動保存されるため、スマホでもPCでもいつでも続きから遊べます。
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                唯一解チェックで安心して解ける
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                投稿されるナンプレはすべて独自のソルバーで「答えが1通りだけか（唯一解）」を自動検証しています。解けない問題や答えが複数ある問題が混ざらない仕組みです。
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                誰でも簡単にクロスワード作成
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                3×3のミニサイズから15×15の本格サイズまで対応。カギ番号の自動採番や、カタカナ・小文字の自動正規化により、初めての方でも直感的に問題を作成できます。
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                安心できるコミュニティ管理
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                NGワードフィルタ、1日あたりの投稿数上限、およびユーザー通報による自動非表示措置を備え、皆さんが気持ちよく利用できる環境づくりを心がけています。
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            サイト情報
          </h2>
          <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 text-xs sm:text-sm dark:divide-slate-800 dark:border-slate-800">
            <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-4">
              <dt className="font-semibold text-slate-700 dark:text-slate-300">
                サイト名
              </dt>
              <dd className="text-slate-600 sm:col-span-2 dark:text-slate-400">
                {SITE_NAME}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-4">
              <dt className="font-semibold text-slate-700 dark:text-slate-300">
                サイトURL
              </dt>
              <dd className="break-all text-slate-600 sm:col-span-2 dark:text-slate-400">
                {getSiteUrl()}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-4">
              <dt className="font-semibold text-slate-700 dark:text-slate-300">
                主なコンテンツ
              </dt>
              <dd className="text-slate-600 sm:col-span-2 dark:text-slate-400">
                ナンプレ（数独）・クロスワードのプレイ機能、問題作成・共有ツール、遊び方・作り方ガイド
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-4">
              <dt className="font-semibold text-slate-700 dark:text-slate-300">
                お問い合わせ
              </dt>
              <dd className="sm:col-span-2">
                <Link
                  href="/contact"
                  className="font-semibold text-sky-700 hover:underline dark:text-sky-400"
                >
                  お問い合わせ・ご要望フォーム
                </Link>
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-4">
              <dt className="font-semibold text-slate-700 dark:text-slate-300">
                規約・ポリシー
              </dt>
              <dd className="sm:col-span-2">
                <Link
                  href="/terms"
                  className="font-semibold text-sky-700 hover:underline dark:text-sky-400"
                >
                  利用規約・プライバシーポリシー
                </Link>
              </dd>
            </div>
          </dl>
        </section>

        <section className="mt-8 rounded-xl bg-sky-50 p-5 dark:bg-sky-950/40">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-sm font-bold text-sky-900 dark:text-sky-200">
                さっそくパズルで遊んでみませんか？
              </h3>
              <p className="mt-1 text-xs text-sky-800 dark:text-sky-300">
                公開されている問題に挑戦したり、自分のオリジナル問題を投稿したりできます。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/"
                className="inline-flex items-center rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
              >
                パズル一覧へ
              </Link>
              <Link
                href="/create"
                className="inline-flex items-center rounded-lg border border-sky-200 bg-white px-4 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 dark:border-sky-800 dark:bg-slate-900 dark:text-sky-300 dark:hover:bg-sky-950"
              >
                パズルを作る
              </Link>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
