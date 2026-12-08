'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Grid3X3, PlusCircle, BookOpen, Home } from 'lucide-react';

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2 text-slate-900 transition hover:opacity-80 sm:gap-2.5"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white sm:h-9 sm:w-9">
            <Grid3X3 className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-tight whitespace-nowrap sm:text-base lg:text-lg">
              ナンプレ＆クロスワード広場
            </span>
          </div>
        </Link>

        <nav
          aria-label="メインナビゲーション"
          className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:gap-3"
        >
          <Link
            href="/"
            aria-label="パズル一覧"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg p-2 text-xs font-medium whitespace-nowrap transition sm:px-3 sm:py-2 lg:text-sm ${
              pathname === '/'
                ? 'bg-slate-100 font-semibold text-slate-900'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Home className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">パズル一覧</span>
          </Link>

          <Link
            href="/guide/sudoku"
            className={`hidden shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium whitespace-nowrap transition md:inline-flex lg:px-3 lg:text-sm ${
              pathname?.startsWith('/guide')
                ? 'bg-slate-100 font-semibold text-slate-900'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>遊び方・作り方</span>
          </Link>

          <Link
            href="/create"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-2 text-xs font-semibold whitespace-nowrap text-white transition hover:bg-sky-700 sm:gap-1.5 sm:px-3.5 lg:px-4 lg:text-sm"
          >
            <PlusCircle className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">作る</span>
            <span className="hidden sm:inline">パズルを作る</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
