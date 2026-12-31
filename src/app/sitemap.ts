import type { MetadataRoute } from 'next';
import { getAbsoluteUrl } from '@/lib/site';
import { getServerPuzzles } from '@/lib/puzzleServer';

export const revalidate = 3600;

const STATIC_LAST_MODIFIED = new Date('2026-12-31T00:00:00.000Z');

function getLatestDate(
  dates: string[],
  fallback: Date
): Date {
  let latest = 0;
  for (const raw of dates) {
    const t = new Date(raw).getTime();
    if (!Number.isNaN(t) && t > latest) {
      latest = t;
    }
  }
  return latest > 0 ? new Date(latest) : fallback;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { puzzles } = await getServerPuzzles();

  const latestAll = getLatestDate(
    puzzles.map((p) => p.createdAt),
    STATIC_LAST_MODIFIED
  );
  const latestSudoku = getLatestDate(
    puzzles.filter((p) => p.type === 'sudoku').map((p) => p.createdAt),
    STATIC_LAST_MODIFIED
  );
  const latestCrossword = getLatestDate(
    puzzles.filter((p) => p.type === 'crossword').map((p) => p.createdAt),
    STATIC_LAST_MODIFIED
  );

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: getAbsoluteUrl('/'),
      lastModified: latestAll,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: getAbsoluteUrl('/sudoku'),
      lastModified: latestSudoku,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl('/crossword'),
      lastModified: latestCrossword,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl('/create'),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl('/guide'),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl('/guide/sudoku'),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl('/guide/sudoku-techniques'),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl('/guide/sudoku-unique-solution'),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl('/guide/crossword'),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl('/guide/crossword-grid-design'),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl('/guide/crossword-clues'),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl('/about'),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: getAbsoluteUrl('/contact'),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: getAbsoluteUrl('/terms'),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  const puzzleRoutes: MetadataRoute.Sitemap = puzzles.map((puzzle) => {
    const parsedDate = new Date(puzzle.createdAt);
    const lastModified = Number.isNaN(parsedDate.getTime())
      ? STATIC_LAST_MODIFIED
      : parsedDate;
    return {
      url: getAbsoluteUrl(`/play/${puzzle.id}`),
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.7,
    };
  });

  return [...staticRoutes, ...puzzleRoutes];
}
