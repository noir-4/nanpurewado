import React from 'react';
import type { Metadata } from 'next';
import { CreatePuzzleClient } from '@/components/create/CreatePuzzleClient';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { getAbsoluteUrl, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'オリジナルナンプレ・クロスワード作成ツール｜作って皆で遊べる',
  description:
    '唯一解ソルバーで自動検証できるナンプレ（数独）作成ツールと、自動採番機能つきクロスワード作成ツール。無料・登録不要でオリジナルパズルを作ってURLをシェアすれば、友達や家族と皆で遊べます。',
  keywords: [
    'ナンプレ 作成',
    '数独 作成ツール',
    '唯一解 チェック',
    'クロスワード 作成',
    'クロスワード メーカー',
    'みんなで遊べる パズル作成',
    '友達に出題',
    '無料 パズル作成',
  ],
  alternates: {
    canonical: '/create',
  },
  openGraph: {
    title: `オリジナルナンプレ・クロスワード作成ツール | ${SITE_NAME}`,
    description:
      '唯一解ソルバー＆自動採番機能つき。オリジナル問題を作ってURLをシェアし、友達や家族と皆で遊べます。',
    url: '/create',
  },
};

export default function CreatePuzzlePage() {
  const breadcrumbs = [
    { name: 'ホーム', href: '/' },
    { name: 'パズル作成ツール', href: '/create' },
  ];

  const webAppJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `${SITE_NAME} パズル作成ツール`,
    url: getAbsoluteUrl('/create'),
    applicationCategory: 'GameApplication',
    operatingSystem: 'Any',
    inLanguage: 'ja',
    description:
      '唯一解自動検証つきのナンプレ（数独）および自動採番つきのクロスワードパズルをブラウザ上で作成・公開できる無料ツール。',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'JPY',
    },
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={webAppJsonLd} />
      <Breadcrumb items={breadcrumbs} />
      <CreatePuzzleClient />
    </div>
  );
}
