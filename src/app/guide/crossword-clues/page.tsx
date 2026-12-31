import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { RelatedGuidesSection } from '@/components/guide/RelatedGuidesSection';
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from '@/lib/seo';
import { getAbsoluteUrl, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: '解きやすくて面白いクロスワードのカギ（ヒント文）の書き方',
  description:
    'クロスワードパズルの楽しさを決める「カギ（ヒント文）」の書き方をビフォー・アフター実例付きで解説。別解を防ぐポイント、難易度調整のテクニック、テーマ性のある問題づくりまで網羅。',
  keywords: [
    'クロスワード カギ 書き方',
    'クロスワード ヒント 作り方',
    'クロスワード 問題 例',
    'クロスワード 面白い ヒント',
    'クロスワード 作成 コツ',
  ],
  alternates: {
    canonical: '/guide/crossword-clues',
  },
  openGraph: {
    type: 'article',
    url: '/guide/crossword-clues',
    title: `解きやすくて面白いクロスワードのカギ（ヒント文）の書き方 | ${SITE_NAME}`,
    description:
      '別解を防ぎ、解く人が「なるほど！」と閃くクロスワードのカギ文の書き方を実例付きで紹介。',
  },
};

const CLUE_FAQS = [
  {
    question: 'カギの中に答えの言葉の一部を入れてもいいですか？',
    answer:
      '基本は答えの言葉そのもの（または同じ漢字・読み）をヒント文に混ぜないのがマナーです。たとえば答えが「ハナビ」のときに「夏に打ち上げる花のような火」ではなく「夏祭りの夜空を彩る大輪の風物詩」のように言い換えるとぐっと良くなります。',
  },
  {
    question: '難しい言葉やマイナーな単語を入れてしまったときは？',
    answer:
      'すべてのカギを難しくせず、交差するタテ・ヨコのカギに誰でも分かる易しい単語を配置しておけば、文字が埋まって推測できるようになります。また穴埋め形式（「〇〇〇の法則」など）にすると難易度をやわらげられます。',
  },
  {
    question: 'カギの文字数はどれくらいが読みやすいですか？',
    answer:
      '15〜40文字程度がスマホ画面でも一覧しやすくおすすめです。長すぎる説明文より、特徴を1〜2点に絞って簡潔にまとめるほうがテンポよく遊べます。',
  },
];

export default function CrosswordCluesGuidePage() {
  const breadcrumbs = [
    { name: 'ホーム', href: '/' },
    { name: 'ガイド一覧', href: '/guide' },
    {
      name: 'カギ（ヒント文）の書き方',
      href: '/guide/crossword-clues',
    },
  ];

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: '解きやすくて面白いクロスワードのカギ（ヒント文）の書き方',
    description:
      '別解を防ぎ、解く人が気持ちよく閃くクロスワードのヒント文の作り方を実例付きで解説。',
    inLanguage: 'ja',
    mainEntityOfPage: getAbsoluteUrl('/guide/crossword-clues'),
    author: { '@type': 'Organization', name: SITE_NAME },
    publisher: { '@type': 'Organization', name: SITE_NAME },
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={articleJsonLd} />
      <JsonLd data={buildFaqJsonLd(CLUE_FAQS)} />
      <Breadcrumb items={breadcrumbs} />

      <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
          <MessageSquare className="h-3.5 w-3.5" />
          <span>クロスワード作成ガイド</span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
          解きやすくて面白いクロスワードのカギ（ヒント文）の書き方
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          盤面が完成したら、いよいよクロスワードの醍醐味である「カギ（ヒント文）」づくりです。同じ盤面でも、カギの書き方ひとつで「うーん、よく分からない…」から「なるほど！スッキリ！」へと印象が劇的に変わります。
        </p>

        <hr className="my-6 border-slate-100 dark:border-slate-800" />

        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span>良いカギ・惜しいカギのビフォーアフター</span>
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            いちばん大切なのは、
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              文字数とヒントだけで別の答えが浮かびにくいこと
            </strong>
            です。いくつか具体例を見比べてみましょう。
          </p>

          <div className="space-y-3 text-xs leading-relaxed sm:text-sm">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs font-bold text-indigo-700 dark:text-indigo-400">
                答え：リンゴ（3文字）
              </div>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                △ 惜しい例：「赤い果物」
                <span className="ml-1 text-[11px]">
                  （イチゴ・サクランボ等も浮かんでしまう）
                </span>
              </p>
              <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                ◎ 良い例：「青森県が名産で、白雪姫の童話にも登場する赤い果物」
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs font-bold text-indigo-700 dark:text-indigo-400">
                答え：カサ（2文字）
              </div>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                △ 惜しい例：「雨の日に使うもの」
                <span className="ml-1 text-[11px]">
                  （カッパ等と迷いやすい）
                </span>
              </p>
              <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                ◎ 良い例：「雨の日にさして歩く道具。キノコの上の部分もこう呼ぶ」
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-xs font-bold text-indigo-700 dark:text-indigo-400">
                答え：サクラ（3文字）
              </div>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                △ 惜しい例：「春に咲く花」
                <span className="ml-1 text-[11px]">
                  （スミレ・ツツジ等と被る）
                </span>
              </p>
              <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                ◎ 良い例：「入学式やお花見の主役になる、淡いピンク色の花」
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <span>バリエーションを出す4つのヒント表現パターン</span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                1. 定番の「特徴説明」型
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                辞書的な意味や代表的な用途を伝える王道パターン。安心感があり、盤面の入口となる簡単なカギに向いています。
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                2. 穴埋め・ことわざ型
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                「〇〇も歩けば棒に当たる（答え：イヌ）」のように、誰もが知るフレーズの一部を伏せるとリズムよく解けます。
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                3. 対義語・連想型
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                「←→右（答え：ヒダリ）」「太陽と対をなす夜空の天体（答え：ツキ）」など短くてテンポの良いカギになります。
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                4. ちょっとした雑学・ひねり型
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                「時計の針が1周するあいだに60回進む単位（答え：フン）」のように、少し頭をひねると閃くカギを1〜2問混ぜると記憶に残ります。
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>テーマを決めると一気に人気問題になる！</span>
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
            「秋のグルメ」「日本の都道府県」「懐かしの学校あるある」など、タイトルと盤面に共通のテーマを持たせると、解く人がワクワクしながら挑戦してくれます。すべての単語をテーマに合わせる必要はなく、
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              3〜4個だけテーマ語を入れて残りは普通の言葉でつなぐ
            </strong>
            のが無理なく仕上げるコツです。
          </p>
        </section>

        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <HelpCircle className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>よくある質問</span>
          </h2>
          <dl className="space-y-3">
            {CLUE_FAQS.map((faq) => (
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
            <span>オリジナル問題を作ってみる</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/guide/crossword-grid-design"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>黒マス配置と盤面設計へ</span>
          </Link>
        </div>
      </article>

      <RelatedGuidesSection currentSlug="crossword-clues" />
    </div>
  );
}
