import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  BookOpen,
  HelpCircle,
  Layers,
  Lightbulb,
  Target,
} from 'lucide-react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { RelatedGuidesSection } from '@/components/guide/RelatedGuidesSection';
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from '@/lib/seo';
import { getAbsoluteUrl, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'ナンプレ中級・上級テクニック解説（予約・ロックド・X-Wing）',
  description:
    'ナンプレ（数独）で基本のクロスチェックだけでは詰まってしまう方向けに、隠れシングル・ネイキッドペア（予約）・ロックドキャンディデイト・X-Wingの4大中上級テクニックを具体例と図解で徹底解説。',
  keywords: [
    'ナンプレ テクニック',
    '数独 中級 上級 コツ',
    'ネイキッドペア 予約',
    'ロックドキャンディデイト',
    'X-Wing ナンプレ',
    '数独 候補数字',
  ],
  alternates: {
    canonical: '/guide/sudoku-techniques',
  },
  openGraph: {
    type: 'article',
    url: '/guide/sudoku-techniques',
    title: `ナンプレ中級・上級テクニック解説 | ${SITE_NAME}`,
    description:
      '隠れシングル・ネイキッドペア（予約）・ロックドキャンディデイト・X-Wingを具体例付きでわかりやすく解説。',
  },
};

const TECH_FAQS = [
  {
    question: '中級以上のナンプレでは必ず候補メモを書く必要がありますか？',
    answer:
      'ネイキッドペア（予約）やロックドキャンディデイト、X-Wing は「どのマスに何の候補が残っているか」を俯瞰して見つける手法のため、候補メモ機能を使うと劇的に発見しやすくなります。まずは残り候補が2〜3個のマスだけでもメモするのがおすすめです。',
  },
  {
    question: 'テクニックを使っても次の一手が見つからないときは？',
    answer:
      '一度「1から9まで数字ごとに盤面をスキャン」してみてください。特にロックドキャンディデイト（ブロック内で1列に並ぶ候補）を見落としているケースが多く、1つ候補を消せるだけで連鎖的に解け始めることがよくあります。',
  },
  {
    question: '当てずっぽう（仮置き）で解くのはダメですか？',
    answer:
      'ルール違反ではありませんが、当サイトのナンプレはすべて唯一解検証済みです。理詰めのテクニックで候補を削りきった瞬間の爽快感を味わえるよう、まずはメモと「予約」を試してみるのがおすすめです。',
  },
];

export default function SudokuTechniquesGuidePage() {
  const breadcrumbs = [
    { name: 'ホーム', href: '/' },
    { name: 'ガイド一覧', href: '/guide' },
    {
      name: 'ナンプレ中級・上級テクニック解説',
      href: '/guide/sudoku-techniques',
    },
  ];

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'ナンプレ中級・上級テクニック解説（予約・ロックド・X-Wing）',
    description:
      'ナンプレで詰まったときに突破口を開く中級・上級の論理テクニック4選を具体例と図解で解説。',
    inLanguage: 'ja',
    mainEntityOfPage: getAbsoluteUrl('/guide/sudoku-techniques'),
    author: { '@type': 'Organization', name: SITE_NAME },
    publisher: { '@type': 'Organization', name: SITE_NAME },
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={articleJsonLd} />
      <JsonLd data={buildFaqJsonLd(TECH_FAQS)} />
      <Breadcrumb items={breadcrumbs} />

      <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
          <BookOpen className="h-3.5 w-3.5" />
          <span>ナンプレ 中〜上級ガイド</span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
          ナンプレ中級・上級テクニック解説
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          基本のクロスチェックや残り1マス探しだけでは手が止まってしまう中級・上級ナンプレ。実は、いくつかの定番「論理テクニック」を知っているだけで、仮置き（当てずっぽう）に頼らず鮮やかに突破できます。ここでは実戦で特によく使う4つの技を、順を追って解説します。
        </p>

        <hr className="my-6 border-slate-100 dark:border-slate-800" />

        {/* 1. 隠れシングル */}
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Target className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <span>1. 隠れシングル（Hidden Single）</span>
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            1つのマスに複数の候補数字（例：2・5・7）が入って見えていても、
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              そのヨコ列・タテ列・3×3ブロック全体を見渡したときに「7が入れるマスはここだけ」
            </strong>
            という状態になっていることがあります。これが「隠れシングル」です。
          </p>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
              例：あるヨコ列の空きマス4つの候補メモ
            </p>
            <div className="mt-2.5 grid grid-cols-4 gap-2 text-center font-mono text-xs">
              <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900">
                <span className="text-slate-500">候補:</span>{' '}
                <strong className="text-slate-900 dark:text-slate-100">2, 5</strong>
              </div>
              <div className="rounded-lg border-2 border-sky-500 bg-sky-50 p-2.5 dark:border-sky-400 dark:bg-sky-950/60">
                <span className="text-sky-700 dark:text-sky-300">候補:</span>{' '}
                <strong className="text-sky-700 dark:text-sky-300">2, 5, 7</strong>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900">
                <span className="text-slate-500">候補:</span>{' '}
                <strong className="text-slate-900 dark:text-slate-100">2, 8</strong>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900">
                <span className="text-slate-500">候補:</span>{' '}
                <strong className="text-slate-900 dark:text-slate-100">5, 8</strong>
              </div>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              左から2番目のマスは候補が3つありますが、この列で「7」が入れるのはここだけです。したがって他の候補2・5に関係なく、
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                このマスは「7」に確定
              </strong>
              します。
            </p>
          </div>
        </section>

        {/* 2. ネイキッドペア（予約） */}
        <section className="mt-8 space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>2. ネイキッドペア／三国同盟（予約）</span>
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            中級ナンプレで最も出番が多いのが「予約（ネイキッドペア）」です。同じ列やブロックの中に、
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              「候補がまったく同じ2つの数字だけのマス」が2つ
            </strong>
            あった場合、その2つの数字はその2マスにしか入れません。
          </p>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
              例：同じ3×3ブロック内の空きマス4つ
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-center font-mono text-xs sm:grid-cols-4">
              <div className="rounded-lg border-2 border-indigo-500 bg-indigo-50 p-2.5 dark:border-indigo-400 dark:bg-indigo-950/60">
                <strong className="text-indigo-700 dark:text-indigo-300">3, 9</strong>
                <div className="mt-0.5 font-sans text-[10px] text-indigo-600 dark:text-indigo-400">
                  予約ペア
                </div>
              </div>
              <div className="rounded-lg border-2 border-indigo-500 bg-indigo-50 p-2.5 dark:border-indigo-400 dark:bg-indigo-950/60">
                <strong className="text-indigo-700 dark:text-indigo-300">3, 9</strong>
                <div className="mt-0.5 font-sans text-[10px] text-indigo-600 dark:text-indigo-400">
                  予約ペア
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900">
                <span className="text-slate-400 line-through">3</span>,{' '}
                <strong className="text-emerald-600 dark:text-emerald-400">4</strong>
                <div className="mt-0.5 font-sans text-[10px] text-emerald-600 dark:text-emerald-400">
                  4が確定！
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900">
                <span className="text-slate-400 line-through">9</span>, 4,{' '}
                <strong className="text-slate-900 dark:text-slate-100">6</strong>
                <div className="mt-0.5 font-sans text-[10px] text-slate-500">
                  9を消去→6が確定！
                </div>
              </div>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              どちらが3でどちらが9かはまだ分からなくても、「この2マスで3と9を占有する」ことは確定しています。そのため同じブロック内の他のマスから候補の3と9を消すことができ、一気に連鎖確定します。同じ理屈で3マスに3数字が収まるパターンは「三国同盟（ネイキッドトリプル）」と呼ばれます。
            </p>
          </div>
        </section>

        {/* 3. ロックドキャンディデイト */}
        <section className="mt-8 space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <span>3. ロックドキャンディデイト（直線上の候補絞り込み）</span>
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            ある3×3ブロックの中で、特定の数字（例：6）が入れる場所が
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              「同じヨコ1行（またはタテ1列）の2〜3マスだけ」
            </strong>
            に限定されている場合、その行（列）の6は必ずそのブロック内に収まります。
          </p>
          <div className="rounded-xl border border-slate-200 p-4 text-xs leading-relaxed text-slate-600 sm:text-sm dark:border-slate-800 dark:text-slate-400">
            <p className="font-bold text-slate-900 dark:text-slate-100">
              2つのパターンを覚えよう
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-slate-900 dark:text-slate-100">
                  ポインティング（ブロック → 列）：
                </strong>
                ブロック内で数字6の候補が「上段の行だけ」に並んでいるなら、その上段の行の
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  他のブロックにある6の候補をすべて消去
                </strong>
                できます。
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-100">
                  クレーム（列 → ブロック）：
                </strong>
                逆に、あるヨコ1行全体を見たとき数字6の候補が「中央のブロック内にしか存在しない」なら、その中央ブロック内の
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  他の行にある6の候補をすべて消去
                </strong>
                できます。
              </li>
            </ul>
          </div>
        </section>

        {/* 4. X-Wing */}
        <section className="mt-8 space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Target className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span>4. X-Wing（エックス・ウイング）</span>
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            上級ナンプレの代表格が「X-Wing」です。ある数字（例：8）に注目したとき、
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              異なる2つのヨコ行で、それぞれ8が入れる場所がちょうど2マスずつあり、しかもその2マスが同じタテ列（例：2列目と7列目）に揃って長方形を作っている
            </strong>
            状態を探します。
          </p>
          <div className="rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 dark:bg-slate-800/60 dark:text-slate-400">
            <p className="font-bold text-slate-900 dark:text-slate-100">
              なぜ他の候補が消せるの？
            </p>
            <p className="mt-1.5">
              長方形の4頂点（左上・右上・左下・右下）にしか8が入らないため、答えは必ず「左上＆右下」か「右上＆左下」の対角線（X字）のどちらかになります。つまりどちらのパターンになっても、
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                2列目と7列目の8はこの長方形の頂点で必ず使われる
              </strong>
              ため、2列目・7列目の他のマスから8の候補をすべて消去できます。
            </p>
          </div>
        </section>

        {/* 実践の順番 */}
        <section className="mt-8 rounded-xl border border-sky-200 bg-sky-50/60 p-5 dark:border-sky-900/60 dark:bg-sky-950/30">
          <h2 className="text-sm font-bold text-sky-900 dark:text-sky-200">
            実戦で使うときのチェック順
          </h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-sky-900/90 dark:text-sky-300">
            <li>まずは基本のクロスチェック・フルハウスで確定マスをすべて埋める</li>
            <li>詰まったらメモモード（キーボードの M キー）で候補を書き出す</li>
            <li>隠れシングル → ロックドキャンディデイト → ネイキッドペアの順に探す</li>
            <li>それでも動かない難問で、残り候補が少ない数字から X-Wing を探す</li>
          </ol>
        </section>

        {/* FAQ */}
        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <HelpCircle className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <span>よくある質問</span>
          </h2>
          <dl className="space-y-3">
            {TECH_FAQS.map((faq) => (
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

        <div className="mt-8 flex flex-wrap gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
          >
            <span>ナンプレに挑戦する</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/guide/sudoku-unique-solution"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>唯一解ナンプレの作り方へ</span>
          </Link>
        </div>
      </article>

      <RelatedGuidesSection currentSlug="sudoku-techniques" />
    </div>
  );
}
