import { BasePuzzle, PuzzleListItem } from '@/types/puzzle';
import { getAbsoluteUrl, getSiteUrl, SITE_DESCRIPTION, SITE_NAME } from './site';

export interface BreadcrumbItem {
  name: string;
  href: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: getAbsoluteUrl(item.href),
    })),
  };
}

export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: getSiteUrl(),
    description: SITE_DESCRIPTION,
    inLanguage: 'ja',
  };
}

export function buildPuzzleListJsonLd(puzzles: BasePuzzle[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '公開中のナンプレ＆クロスワード一覧',
    numberOfItems: puzzles.length,
    itemListElement: puzzles.slice(0, 30).map((puzzle, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: getAbsoluteUrl(`/play/${puzzle.id}`),
      name: puzzle.title,
    })),
  };
}

export function getPuzzleSummaryStats(puzzle: BasePuzzle): {
  typeLabel: string;
  shortSpec: string;
  description: string;
} {
  if (puzzle.type === 'sudoku') {
    const bd = puzzle.boardData;
    let clues = 0;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (bd.initialBoard?.[r]?.[c] > 0) clues++;
      }
    }
    const shortSpec = `9×9 / 初期ヒント ${clues}マス`;
    return {
      typeLabel: 'ナンプレ（数独）',
      shortSpec,
      description: `${puzzle.author}さん作の唯一解ナンプレ（数独）「${puzzle.title}」（${shortSpec}・プレイ人数${puzzle.playCount}人）を無料・登録不要で今すぐプレイ！URLシェアで友達や皆と一緒にタイムを競えます。`,
    };
  }

  const bd = puzzle.boardData;
  const totalClues =
    (bd.clues?.across?.length ?? 0) + (bd.clues?.down?.length ?? 0);
  const shortSpec = `${bd.rows}×${bd.cols} / カギ数 ${totalClues}問`;
  return {
    typeLabel: 'クロスワード',
    shortSpec,
    description: `${puzzle.author}さん作のクロスワードパズル「${puzzle.title}」（${shortSpec}・プレイ人数${puzzle.playCount}人）を無料・登録不要で今すぐプレイ！URLシェアで友達や皆と一緒に楽しめます。`,
  };
}

export function toPuzzleListItem(puzzle: BasePuzzle): PuzzleListItem {
  return {
    id: puzzle.id,
    type: puzzle.type,
    title: puzzle.title,
    author: puzzle.author,
    playCount: puzzle.playCount,
    clearCount: puzzle.clearCount,
    createdAt: puzzle.createdAt,
    shortSpec: getPuzzleSummaryStats(puzzle).shortSpec,
  };
}

export function buildPuzzleGameJsonLd(puzzle: BasePuzzle) {
  const { typeLabel, description } = getPuzzleSummaryStats(puzzle);
  const url = getAbsoluteUrl(`/play/${puzzle.id}`);

  return {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: puzzle.title,
    url,
    description,
    inLanguage: 'ja',
    genre: ['パズル', typeLabel],
    gamePlatform: 'Web Browser',
    applicationCategory: 'Game',
    operatingSystem: 'Any',
    playMode: 'SinglePlayer',
    datePublished: puzzle.createdAt,
    author: {
      '@type': 'Person',
      name: puzzle.author,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: getSiteUrl(),
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'JPY',
      availability: 'https://schema.org/InStock',
    },
    interactionStatistic: [
      {
        '@type': 'InteractionCounter',
        interactionType: 'https://schema.org/PlayAction',
        userInteractionCount: puzzle.playCount,
      },
    ],
  };
}

export function buildCollectionPageJsonLd(params: {
  name: string;
  description: string;
  path: string;
  puzzles: BasePuzzle[];
}) {
  const url = getAbsoluteUrl(params.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: params.name,
    description: params.description,
    url,
    inLanguage: 'ja',
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: getSiteUrl(),
    },
    mainEntity: {
      '@type': 'ItemList',
      name: params.name,
      numberOfItems: params.puzzles.length,
      itemListElement: params.puzzles.slice(0, 50).map((puzzle, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: getAbsoluteUrl(`/play/${puzzle.id}`),
        name: puzzle.title,
      })),
    },
  };
}

export function buildGuideArticleJsonLd(params: {
  headline: string;
  description: string;
  path: string;
  datePublished?: string;
  dateModified?: string;
}) {
  const url = getAbsoluteUrl(params.path);
  const imageUrl = getAbsoluteUrl('/opengraph-image');
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.headline,
    description: params.description,
    inLanguage: 'ja',
    image: [imageUrl],
    datePublished: params.datePublished ?? '2026-12-11T00:00:00+09:00',
    dateModified: params.dateModified ?? '2026-12-31T00:00:00+09:00',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: getSiteUrl(),
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: getSiteUrl(),
    },
  };
}

export function buildFaqJsonLd(
  faqs: Array<{ question: string; answer: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
