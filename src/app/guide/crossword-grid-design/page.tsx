import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  CheckCircle2,
  Grid3X3,
  HelpCircle,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { RelatedGuidesSection } from '@/components/guide/RelatedGuidesSection';
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from '@/lib/seo';
import { getAbsoluteUrl, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'クロスワードの黒マス配置ルールと盤面設計のコツ',
  description:
    '解きやすくて美しいクロスワードを作るための黒マス配置の3原則（分断禁止・連続回避・四隅の扱い）、サイズ別おすすめ黒マス比率、「ン」や長音「ー」を活かす盤面設計術を解説します。',
  keywords: [
    'クロスワード 黒マス ルール',
    'クロスワード 盤面 作り方',
    'クロスワード 設計 コツ',
    'クロスワード 初心者 作成',
    'クロスワード 長音 ン',
  ],
  alternates: {
    canonical: '/guide/crossword-grid-design',
  },
  openGraph: {
    type: 'article',
    url: '/guide/crossword-grid-design',
    title: `クロスワードの黒マス配置ルールと盤面設計のコツ | ${SITE_NAME}`,
    description:
      '黒マス配置の基本原則と、3×3〜15×15サイズ別の盤面設計テクニックを詳しく解説。',
  },
};

const GRID_FAQS = [
  {
    question: '黒マスは縦横に2つ連続して置いてはいけないのですか？',
    answer:
      '当サイトのシステム上は連続配置しても作成可能ですが、一般的なパズル誌では「黒マスを縦横に連続させない」ルールを採用することが多く、これに従うと白マスの交差が増えて解きやすく美しい盤面になります。',
  },
  {
    question: '黒マスが多すぎる・少なすぎるとどうなりますか？',
    answer:
      '黒マスが少なすぎると長い単語を縦横にびっしり交差させる必要があり、作る難易度が急上昇します。逆に黒マスが多すぎると2文字の単語ばかりになって物足りなくなるため、全体の15〜25%程度を目安にするのがおすすめです。',
  },
  {
    question: '「ー（長音）」を含む単語はクロスワードに使えますか？',
    answer:
      'はい、使えます。ただし「ー」から始まる言葉はないため、「ン」と同じくタテ・ヨコの先頭マスに来ないように配置するのがポイントです（例：ケーキの2文字目「ー」を、タテの言葉の2文字目以降で交差させる）。',
  },
];

export default function CrosswordGridDesignGuidePage() {
  const breadcrumbs = [
    { name: 'ホーム', href: '/' },
    { name: 'ガイド一覧', href: '/guide' },
    {
      name: '黒マス配置と盤面設計のコツ',
      href: '/guide/crossword-grid-design',
    },
  ];

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'クロスワードの黒マス配置ルールと盤面設計のコツ',
    description:
      '黒マスの基本原則、サイズ別黒マス比率の目安、日本語特有の文字配置テクニックを解説。',
    inLanguage: 'ja',
    mainEntityOfPage: getAbsoluteUrl('/guide/crossword-grid-design'),
    author: { '@type': 'Organization', name: SITE_NAME },
    publisher: { '@type': 'Organization', name: SITE_NAME },
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={articleJsonLd} />
      <JsonLd data={buildFaqJsonLd(GRID_FAQS)} />
      <Breadcrumb items={breadcrumbs} />

      <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
          <Grid3X3 className="h-3.5 w-3.5" />
          <span>クロスワード作成ガイド</span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
          クロスワードの黒マス配置ルールと盤面設計のコツ
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          クロスワードの面白さと作りやすさは、実は「黒マスの置き方」で8割決まります。プロのパズル作家も意識している黒マス配置の基本原則と、初めてでも失敗しない盤面設計のステップを紹介します。
        </p>

        <hr className="my-6 border-slate-100 dark:border-slate-800" />

        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>覚えておきたい黒マス配置の3原則</span>
          </h2>
          <div className="space-y-3 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                原則1：白マス全体を1つにつなげる（分断しない）
              </h3>
              <p className="mt-1">
                黒マスを斜めや一直線に並べて盤面を2つの島に分断してしまうと、片方のヒントがもう片方の手がかりにならず、クロスワード特有の「交差して閃く楽しさ」が薄れてしまいます。すべての白マスが上下左右に1つながりになる配置を目指しましょう。
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                原則2：黒マスはなるべく縦横に連続させない・四隅に置かない
              </h3>
              <p className="mt-1">
                黒マス同士が辺で接しないように散らすと、白マスの面積が広く保たれて見た目もすっきりします。また四隅に黒マスを置くと孤立マスや2文字語が増えやすいため、最初は四隅を白マスのままにしておくと設計しやすくなります。
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                原則3：1文字だけの「孤立した白マス」を作らない
              </h3>
              <p className="mt-1">
                タテにもヨコにも2文字以上つながらない白マスがあると、カギ番号が付かず解けないマスになってしまいます。すべての白マスが「2文字以上の言葉」に属しているか確認しましょう（当サイトの作成画面ではリアルタイムにカギ番号が表示されるためすぐ確認できます）。
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span>サイズ別のおすすめ黒マス数と特徴</span>
          </h2>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
                <tr>
                  <th className="px-4 py-2.5 font-bold">盤面サイズ</th>
                  <th className="px-4 py-2.5 font-bold">黒マスの目安</th>
                  <th className="px-4 py-2.5 font-bold">おすすめの用途</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600 dark:divide-slate-800 dark:text-slate-400">
                <tr>
                  <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                    4×4〜5×5
                  </td>
                  <td className="px-4 py-2.5">2〜5マス</td>
                  <td className="px-4 py-2.5">
                    初めての作成や1分で遊べるミニクロスワードに最適。
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                    6×6〜8×8
                  </td>
                  <td className="px-4 py-2.5">6〜14マス</td>
                  <td className="px-4 py-2.5">
                    テーマ語（アニメ・食べ物・旅行など）を盛り込みやすい定番サイズ。
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                    9×9〜12×12
                  </td>
                  <td className="px-4 py-2.5">16〜32マス</td>
                  <td className="px-4 py-2.5">
                    雑誌並みの解き応え。長い言葉と短い言葉をバランスよく配置可能。
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                    13×13〜15×15
                  </td>
                  <td className="px-4 py-2.5">35〜55マス</td>
                  <td className="px-4 py-2.5">
                    本格的な大作向け。まずは点対称に黒マスの骨組みを作ると組みやすい。
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <span>日本語クロスワードで詰まりやすい文字の扱い方</span>
          </h2>
          <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 sm:text-sm dark:bg-slate-800/60 dark:text-slate-400">
            <p>
              <strong className="text-slate-900 dark:text-slate-100">
                1. 「ン」「ー（長音）」は言葉の後ろ側で交差させる
              </strong>
              <br />
              日本語では「ン」や「ー」で始まる単語がないため、これらの文字が入るマスの左隣や上隣に黒マスがあると破綻します。逆に、右下端のマスや「黒マスの直前」に置くと気持ちよく収まります。
            </p>
            <p>
              <strong className="text-slate-900 dark:text-slate-100">
                2. 濁音・半濁音（ガ・ザ・ダ・バ・パ）に注意
              </strong>
              <br />
              当サイトでは「カ」と「ガ」のように濁音・半濁音は別の文字として区別されます。濁音が多い場所で行き詰まったら、清音の単語に言い換えるか黒マスで区切るとスッと解決します。
            </p>
            <p>
              <strong className="text-slate-900 dark:text-slate-100">
                3. 小文字（ッ・ャ・ュ・ョ）は実は強い味方
              </strong>
              <br />
              小文字は自動で通常文字（ツ・ヤ・ユ・ヨ）として扱われるため、「シヤツ（シャツ）」と「ヤキニク（焼肉）」のように、意外な交差を作れる便利な潤滑油になります。
            </p>
          </div>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <HelpCircle className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>よくある質問</span>
          </h2>
          <dl className="space-y-3">
            {GRID_FAQS.map((faq) => (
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
          >
            <span>クロスワードを作ってみる</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/guide/crossword-clues"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>カギ（ヒント文）の書き方へ</span>
          </Link>
        </div>
      </article>

      <RelatedGuidesSection currentSlug="crossword-grid-design" />
    </div>
  );
}
