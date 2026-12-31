import React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  FileText,
  Grid3X3,
  Hash,
  Info,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              ナンプレ＆クロスワード広場
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              ナンプレ・クロスワードを作って遊べる無料パズルサイトです。
            </p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link
                  href="/sudoku"
                  className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <Grid3X3 className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <span>ナンプレ問題一覧</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/crossword"
                  className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <Hash className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <span>クロスワード問題一覧</span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-slate-100">
              ガイド・コラム
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link
                  href="/guide"
                  className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <BookOpen className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <span>ガイド一覧</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/guide/sudoku"
                  className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <BookOpen className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <span>ナンプレの遊び方</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/guide/sudoku-techniques"
                  className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <Sparkles className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <span>ナンプレ中上級テクニック</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/guide/crossword"
                  className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <Sparkles className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <span>クロスワードの作り方</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/guide/crossword-clues"
                  className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <Sparkles className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <span>クロスワードのカギの書き方</span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-slate-100">
              サイト情報・その他
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <Info className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <span>このサイトについて</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <Mail className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <span>お問い合わせ・ご要望</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <FileText className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <span>利用規約・プライバシー</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/create"
                  className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                  <span>パズルを作る</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
          © {new Date().getFullYear()} ナンプレ＆クロスワード広場 All rights reserved.
        </div>
      </div>
    </footer>
  );
}
