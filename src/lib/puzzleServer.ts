import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { BasePuzzle } from '@/types/puzzle';
import { puzzleRepository } from '@/repositories/puzzleRepository';

function hasFirebaseConfig(): boolean {
  if (process.env.NEXT_PUBLIC_FIREBASE_API_KEY) return true;
  if (process.env.FIREBASE_WEBAPP_CONFIG) return true;
  if (process.env.FIREBASE_CONFIG) return true;
  return false;
}

export interface ServerPuzzlesResult {
  puzzles: BasePuzzle[];
  loaded: boolean;
}

export interface ServerPuzzleResult {
  puzzle: BasePuzzle | null;
  loaded: boolean;
}

export const PUZZLES_CACHE_TAG = 'puzzles-list';

const NOT_FOUND_SENTINEL = 'PUZZLE_NOT_FOUND';

async function withRetry<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (err instanceof Error && err.message === NOT_FOUND_SENTINEL) {
        throw err;
      }
      lastError = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
    }
  }
  throw lastError;
}

const fetchCachedPuzzles = unstable_cache(
  async () => withRetry(() => puzzleRepository.getPuzzles()),
  ['server-puzzles-list'],
  { revalidate: 60, tags: [PUZZLES_CACHE_TAG] }
);

const fetchCachedPuzzleById = unstable_cache(
  async (id: string) =>
    withRetry(async () => {
      const puzzle = await puzzleRepository.getPuzzleById(id);
      if (!puzzle) {
        // 未発見の結果はキャッシュせず、新規作成直後のアクセスを妨げないようにする
        throw new Error(NOT_FOUND_SENTINEL);
      }
      return puzzle;
    }),
  ['server-puzzle-by-id'],
  { revalidate: 60 }
);

/**
 * サーバーコンポーネント / sitemap 用に公開パズル一覧を安全に取得する（キャッシュあり）。
 * ローカル未設定やビルド時接続不可でも例外を投げず loaded: false を返す。
 */
export const getServerPuzzles = cache(
  async (): Promise<ServerPuzzlesResult> => {
    if (!hasFirebaseConfig()) {
      return { puzzles: [], loaded: false };
    }
    try {
      const puzzles = await fetchCachedPuzzles();
      return { puzzles, loaded: true };
    } catch (err) {
      console.warn('[SEO/SSR] Failed to fetch puzzles on server:', err);
      return { puzzles: [], loaded: false };
    }
  }
);

/**
 * トップページや一覧API向けに、キャッシュを経由せず最新の公開パズル一覧を取得する。
 * 新規投稿や通報による非公開化を即座に反映させるために使用する。
 */
export const getFreshServerPuzzles = cache(
  async (): Promise<ServerPuzzlesResult> => {
    if (!hasFirebaseConfig()) {
      return { puzzles: [], loaded: false };
    }
    try {
      const puzzles = await withRetry(() => puzzleRepository.getPuzzles());
      return { puzzles, loaded: true };
    } catch (err) {
      console.warn('[SSR] Failed to fetch fresh puzzles on server:', err);
      return { puzzles: [], loaded: false };
    }
  }
);

/**
 * サーバーコンポーネント / generateMetadata / opengraph-image 用に単一パズルを安全に取得する。
 * React cache() と Next.js Data Cache により重複読み込みを防止する。
 */
export const getServerPuzzleById = cache(
  async (id: string): Promise<ServerPuzzleResult> => {
    if (!id || !hasFirebaseConfig()) {
      return { puzzle: null, loaded: false };
    }
    try {
      const puzzle = await fetchCachedPuzzleById(id);
      return { puzzle, loaded: true };
    } catch (err) {
      if (err instanceof Error && err.message === NOT_FOUND_SENTINEL) {
        return { puzzle: null, loaded: true };
      }
      console.warn(`[SEO/SSR] Failed to fetch puzzle (${id}) on server:`, err);
      return { puzzle: null, loaded: false };
    }
  }
);
