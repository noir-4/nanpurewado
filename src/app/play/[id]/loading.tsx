import React from 'react';

export default function PlayPuzzleLoading() {
  return (
    <div className="mx-auto max-w-5xl space-y-5" aria-busy="true">
      {/* パンくず & アクションバー */}
      <div className="h-5 w-48 animate-pulse rounded-md bg-slate-200 dark:bg-slate-800" />
      <div className="flex items-center justify-between gap-3">
        <div className="h-9 w-36 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="flex gap-2">
          <div className="h-9 w-24 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-9 w-24 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>

      {/* タイトルカード */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex gap-2">
          <div className="h-5 w-24 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="h-5 w-16 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="mt-3 h-7 w-2/3 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="mt-2 h-4 w-48 animate-pulse rounded-md bg-slate-100 dark:bg-slate-800/70" />
      </div>

      {/* 盤面 & 操作パネル */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-4 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="aspect-square w-full max-w-[432px] animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
          <div className="mt-3 h-11 w-full max-w-[432px] animate-pulse rounded-lg bg-slate-100 lg:hidden dark:bg-slate-800" />
        </div>
        <div className="hidden rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 lg:block dark:border-slate-800 dark:bg-slate-900">
          <div className="h-10 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
