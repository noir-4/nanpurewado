import React from 'react';
import type { Metadata } from 'next';
import { Mail } from 'lucide-react';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { ContactFormClient } from '@/components/contact/ContactFormClient';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { getAbsoluteUrl, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'お問い合わせ・ご要望',
  description: `${SITE_NAME}へのお問い合わせ・ご要望・不具合報告はこちらから受け付けています。`,
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    type: 'website',
    url: '/contact',
    title: `お問い合わせ・ご要望 | ${SITE_NAME}`,
    description: `${SITE_NAME}へのお問い合わせ・ご要望フォーム。`,
  },
};

export default function ContactPage() {
  const breadcrumbs = [
    { name: 'ホーム', href: '/' },
    { name: 'お問い合わせ・ご要望', href: '/contact' },
  ];

  const contactJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: `お問い合わせ・ご要望 | ${SITE_NAME}`,
    url: getAbsoluteUrl('/contact'),
    inLanguage: 'ja',
    description: `${SITE_NAME}へのお問い合わせ・ご要望ページ。`,
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={contactJsonLd} />
      <Breadcrumb items={breadcrumbs} />

      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
          <Mail className="h-3.5 w-3.5" />
          <span>お問い合わせ・ご要望</span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-100">
          お問い合わせ・ご要望
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
          不具合報告はPCかスマホの機種を書いてください。
        </p>

        <hr className="my-6 border-slate-100 dark:border-slate-800" />

        <ContactFormClient />
      </div>
    </div>
  );
}
