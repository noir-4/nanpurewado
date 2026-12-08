import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, BookOpen, PlusCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'ページが見つかりませんでした',
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center sm:p-10 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs font-bold tracking-widest text-sky-600 uppercase dark:text-sky-400">
        404 Not Found
      </p>
      <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-100">
        ページまたはパズルが見つかりませんでした
      </h1>
      <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm dark:text-slate-400">
        お探しのページは削除されたか、URLが変更・誤入力されている可能性があります。トップページから他のナンプレやクロスワードを探してみてください。
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>パズル一覧へ戻る</span>
        </Link>
        <Link
          href="/create"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <PlusCircle className="h-4 w-4" />
          <span>パズルを作る</span>
        </Link>
        <Link
          href="/guide/sudoku"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <BookOpen className="h-4 w-4" />
          <span>遊び方ガイド</span>
        </Link>
      </div>
    </div>
  );
}
