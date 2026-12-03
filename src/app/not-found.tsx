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
    <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs sm:p-10">
      <p className="text-xs font-bold tracking-widest text-sky-600 uppercase">
        404 Not Found
      </p>
      <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
        ページまたはパズルが見つかりませんでした
      </h1>
      <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
        お探しのページは削除されたか、URLが変更・誤入力されている可能性があります。トップページから他のナンプレやクロスワードを探してみてください。
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>パズル一覧へ戻る</span>
        </Link>
        <Link
          href="/create"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <PlusCircle className="h-4 w-4" />
          <span>パズルを作る</span>
        </Link>
        <Link
          href="/guide/sudoku"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <BookOpen className="h-4 w-4" />
          <span>遊び方ガイド</span>
        </Link>
      </div>
    </div>
  );
}
