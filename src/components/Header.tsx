'use client';

import React, { useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Grid3X3,
  Home,
  Moon,
  PlusCircle,
  Sun,
} from 'lucide-react';

const THEME_STORAGE_KEY = 'nanpurewado_theme';

export function Header() {
  const pathname = usePathname();

  const handleToggleTheme = useCallback(() => {
    const root = document.documentElement;
    const nextDark = !root.classList.contains('dark');
    root.classList.toggle('dark', nextDark);
    try {
      window.localStorage.setItem(
        THEME_STORAGE_KEY,
        nextDark ? 'dark' : 'light'
      );
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-1.5 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2 text-slate-900 transition hover:opacity-80 sm:gap-2.5 dark:text-slate-100"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white sm:h-9 sm:w-9 dark:bg-slate-100 dark:text-slate-900">
            <Grid3X3 className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-[13px] font-bold tracking-tight whitespace-nowrap sm:text-base lg:text-lg">
              ナンプレ＆クロスワード広場
            </span>
          </div>
        </Link>

        <nav
          aria-label="メインナビゲーション"
          className="flex shrink-0 items-center gap-1 sm:gap-2 lg:gap-3"
        >
          <Link
            href="/"
            aria-label="パズル一覧"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg p-2 text-xs font-medium whitespace-nowrap transition sm:px-3 sm:py-2 lg:text-sm ${
              pathname === '/'
                ? 'bg-slate-100 font-semibold text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
            }`}
          >
            <Home className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">パズル一覧</span>
          </Link>

          <Link
            href="/guide/sudoku"
            className={`hidden shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium whitespace-nowrap transition md:inline-flex lg:px-3 lg:text-sm ${
              pathname?.startsWith('/guide')
                ? 'bg-slate-100 font-semibold text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>遊び方・作り方</span>
          </Link>

          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label="カラーテーマを切り替え"
            title="ライト / ダークモード切替"
            className="inline-flex shrink-0 items-center justify-center rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
            <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
          </button>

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
