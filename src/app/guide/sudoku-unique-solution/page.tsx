import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { RelatedGuidesSection } from '@/components/guide/RelatedGuidesSection';
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from '@/lib/seo';
import { getAbsoluteUrl, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'ナンプレ「唯一解」とは？良問を作るためのヒント数と配置のコツ',
  description:
    'ナンプレ（数独）の最重要ルール「唯一解」の意味と、ヒント数の最小記録（17マス）、難易度別のヒント数目安、理詰めで楽しく解けるオリジナルナンプレを作成する手順を解説します。',
  keywords: [
    'ナンプレ 唯一解',
    '数独 問題 作り方',
    'ナンプレ ヒント数 難易度',
    '数独 最小ヒント 17',
    'ナンプレ 作成 コツ',
  ],
  alternates: {
    canonical: '/guide/sudoku-unique-solution',
  },
  openGraph: {
    type: 'article',
    url: '/guide/sudoku-unique-solution',
    title: `ナンプレ「唯一解」とは？良問を作るヒント数と配置のコツ | ${SITE_NAME}`,
    description:
      '唯一解の意味、ヒント数と難易度の関係、オリジナルナンプレを楽しく作る4ステップを解説。',
  },
};

const UNIQUE_FAQS = [
  {
    question: 'ヒント数が少ないほど必ず難しいナンプレになりますか？',
    answer:
      '必ずしもそうとは限りません。ヒント数が25マスでも素直な論理だけで解ける問題もあれば、ヒント数が30マスあっても高度なテクニックが必要な難問もあります。ただし一般的にはヒント数が減るほど難しくなる傾向があります。',
  },
  {
    question: '9×9ナンプレの最小ヒント数はいくつですか？',
    answer:
      '数学的な証明により、9×9の標準ナンプレで唯一解が成立する最小ヒント数は「17マス」であることが分かっています（16マス以下では必ず複数解になります）。',
  },
  {
    question: '唯一解チェックで「複数解あり」と言われたらどう直せばいいですか？',
    answer:
      '答えが2通り以上に分岐してしまう箇所に、完成盤面の数字を1〜2マス追加して再検証するのが確実です。特に同じ2数字が長方形に並んでいる箇所（デッドリーパターン）を潰すとすぐ唯一解になります。',
  },
];

export default function SudokuUniqueSolutionGuidePage() {
  const breadcrumbs = [
    { name: 'ホーム', href: '/' },
    { name: 'ガイド一覧', href: '/guide' },
    {
      name: '唯一解ナンプレの作り方',
      href: '/guide/sudoku-unique-solution',
    },
  ];

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'ナンプレ「唯一解」とは？良問を作るためのヒント数と配置のコツ',
    description:
      'ナンプレにおける唯一解の重要性、ヒント数と難易度の目安、良問を設計する手順をわかりやすく解説。',
    inLanguage: 'ja',
    mainEntityOfPage: getAbsoluteUrl('/guide/sudoku-unique-solution'),
    author: { '@type': 'Organization', name: SITE_NAME },
    publisher: { '@type': 'Organization', name: SITE_NAME },
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={articleJsonLd} />
      <JsonLd data={buildFaqJsonLd(UNIQUE_FAQS)} />
      <Breadcrumb items={breadcrumbs} />

      <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>ナンプレ作成ガイド</span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
          ナンプレ「唯一解」とは？良問を作るためのヒント数と配置のコツ
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          オリジナルナンプレを作るときに最も大切な条件が「唯一解（ゆいいつかい）」です。この記事では、唯一解とは何か、なぜ重要なのか、そして解く人が気持ちよくクリアできるナンプレを設計するコツを紹介します。
        </p>

        <hr className="my-6 border-slate-100 dark:border-slate-800" />

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span>「唯一解」が絶対条件である理由</span>
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            ナンプレにおける唯一解とは、
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              ルール（タテ・ヨコ・3×3ブロックに1〜9が重複なく入る）を満たす完成盤面が、地球上にただ1通りしか存在しない状態
            </strong>
            を指します。
          </p>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            もし答えが2通り以上ある問題（複数解）を出題してしまうと、途中でどれだけ論理的に考えても決められなくなり、最後は運任せの二択になってしまいます。{SITE_NAME}では、投稿前にブラウザ内のソルバーで
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              解の個数を自動検証し、唯一解の問題だけが公開される
            </strong>
            ようにしています。
          </p>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Sparkles className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <span>初期ヒント数と難易度の目安</span>
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            9×9盤面（全81マス）のうち、最初から埋まっている数字の数を「初期ヒント数」と呼びます。目的の難易度に合わせて、以下を目安に調整してみてください。
          </p>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
                <tr>
                  <th className="px-4 py-2.5 font-bold">難易度目安</th>
                  <th className="px-4 py-2.5 font-bold">初期ヒント数</th>
                  <th className="px-4 py-2.5 font-bold">特徴・向いている層</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600 dark:divide-slate-800 dark:text-slate-400">
                <tr>
                  <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                    入門〜初級
                  </td>
                  <td className="px-4 py-2.5">36〜45マス</td>
                  <td className="px-4 py-2.5">
                    基本のクロスチェックだけでテンポよく解ける。スキマ時間向け。
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                    中級（おすすめ）
                  </td>
                  <td className="px-4 py-2.5">28〜35マス</td>
                  <td className="px-4 py-2.5">
                    候補メモや「予約」が活きる、最も達成感が出やすいバランス。
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                    上級〜超難問
                  </td>
                  <td className="px-4 py-2.5">22〜27マス</td>
                  <td className="px-4 py-2.5">
                    じっくり考えたい愛好家向け。配置によっては高度な解法が必要。
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                    理論上の最小
                  </td>
                  <td className="px-4 py-2.5">17マス</td>
                  <td className="px-4 py-2.5">
                    数学的に唯一解が成立する下限。16マス以下は必ず複数解になる。
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <CheckCircle2 className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <span>良問ナンプレを作る4つのステップ</span>
          </h2>
          <div className="space-y-3 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                ステップ1：まずは完成盤面（または土台）を用意する
              </h3>
              <p className="mt-1">
                いきなり空きマスだらけの状態から作るより、完成した9×9盤面から少しずつ数字を削っていく方が圧倒的に唯一解を保ちやすくなります。当サイトの作成ツールにある自動生成機能から調整するのも便利です。
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                ステップ2：点対称（180度回転対称）を意識して削る
              </h3>
              <p className="mt-1">
                新聞やパズル誌のナンプレの多くは、盤面を180度回転させてもヒントの位置が同じになる「点対称」で作られています。見た目が美しくなるだけでなく、数字の偏りが減って解き味も整いやすくなります。
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                ステップ3：使われていない数字が2種類以上にならないようにする
              </h3>
              <p className="mt-1">
                初期ヒントの中に一度も登場しない数字が2つ（例：4と8が0個）あると、答えの盤面で「すべての4と8をそっくり入れ替えた別解」が必ず存在してしまい、唯一解になりません。少なくとも8種類以上の数字を盤面に配置しましょう。
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                ステップ4：唯一解チェック＆自分でテストプレイしてみる
              </h3>
              <p className="mt-1">
                作成画面の「唯一解チェック」を通したら、タイトルに「初心者歓迎」「中級チャレンジ」など目安を入れて公開すると、挑戦者が選びやすくなります。
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <HelpCircle className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <span>よくある質問</span>
          </h2>
          <dl className="space-y-3">
            {UNIQUE_FAQS.map((faq) => (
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
            href="/create"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
          >
            <span>ナンプレを作ってみる</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/guide/sudoku-techniques"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>中上級テクニック解説へ</span>
          </Link>
        </div>
      </article>

      <RelatedGuidesSection currentSlug="sudoku-unique-solution" />
    </div>
  );
}
