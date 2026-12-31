import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import { getRelatedGuides } from '@/lib/guides';

interface RelatedGuidesSectionProps {
  currentSlug: string;
}

export function RelatedGuidesSection({
  currentSlug,
}: RelatedGuidesSectionProps) {
  const related = getRelatedGuides(currentSlug);

  return (
    <section
      aria-labelledby="related-guides-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="related-guides-heading"
          className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100"
        >
          <BookOpen className="h-4 w-4 text-sky-600 dark:text-sky-400" />
          <span>あわせて読みたいガイド</span>
        </h2>
        <Link
          href="/guide"
          className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
        >
          <span>ガイド一覧へ</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {related.map((guide) => (
          <li key={guide.slug}>
            <Link
              href={guide.href}
              className="flex h-full flex-col justify-between rounded-lg border border-slate-200/80 p-4 transition hover:border-sky-300 hover:bg-sky-50/30 dark:border-slate-800 dark:hover:border-sky-600 dark:hover:bg-sky-950/20"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      guide.category === 'sudoku'
                        ? 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                        : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    }`}
                  >
                    {guide.categoryLabel}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {guide.level} ・ {guide.readingTime}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                  {guide.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {guide.description}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400">
                <span>記事を読む</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
