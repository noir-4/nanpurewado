import { cache } from 'react';
import { BasePuzzle } from '@/types/puzzle';
import { puzzleRepository } from '@/repositories/puzzleRepository';

function hasFirebaseConfig(): boolean {
  if (process.env.NEXT_PUBLIC_FIREBASE_API_KEY) return true;
  if (process.env.FIREBASE_WEBAPP_CONFIG) return true;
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

/**
 * サーバーコンポーネント / sitemap 用に公開パズル一覧を安全に取得する。
 * ローカル未設定やビルド時接続不可でも例外を投げず loaded: false を返す。
 */
export const getServerPuzzles = cache(
  async (): Promise<ServerPuzzlesResult> => {
    if (!hasFirebaseConfig()) {
      return { puzzles: [], loaded: false };
    }
    try {
      const puzzles = await puzzleRepository.getPuzzles();
      return { puzzles, loaded: true };
    } catch (err) {
      console.warn('[SEO/SSR] Failed to fetch puzzles on server:', err);
      return { puzzles: [], loaded: false };
    }
  }
);

/**
 * サーバーコンポーネント / generateMetadata / opengraph-image 用に単一パズルを安全に取得する。
 * React cache() により同一リクエスト内での重複読み込みを防止する。
 */
export const getServerPuzzleById = cache(
  async (id: string): Promise<ServerPuzzleResult> => {
    if (!id || !hasFirebaseConfig()) {
      return { puzzle: null, loaded: false };
    }
    try {
      const puzzle = await puzzleRepository.getPuzzleById(id);
      return { puzzle, loaded: true };
    } catch (err) {
      console.warn(`[SEO/SSR] Failed to fetch puzzle (${id}) on server:`, err);
      return { puzzle: null, loaded: false };
    }
  }
);
