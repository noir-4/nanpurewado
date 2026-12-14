import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import {
  BasePuzzle,
  CrosswordBoardData,
  PuzzleType,
  SudokuBoardData,
} from '@/types/puzzle';
import {
  PUZZLE_COLLECTIONS,
  REPORT_HIDE_THRESHOLD,
} from '@/repositories/puzzleRepository';

export const PUZZLES_CACHE_TAG = 'puzzles-list';

const NOT_FOUND_SENTINEL = 'PUZZLE_NOT_FOUND';
const SERVER_FETCH_TIMEOUT_MS = 6000;

interface FirestoreRestValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  arrayValue?: {
    values?: FirestoreRestValue[];
  };
}

interface FirestoreRestDoc {
  name?: string;
  fields?: Record<string, FirestoreRestValue>;
}

interface FirestoreRestListResponse {
  documents?: FirestoreRestDoc[];
  nextPageToken?: string;
}

function resolveProjectId(): string | null {
  const direct = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  if (direct) return direct;

  for (const raw of [
    process.env.FIREBASE_WEBAPP_CONFIG,
    process.env.FIREBASE_CONFIG,
  ]) {
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as { projectId?: string };
      if (parsed?.projectId?.trim()) {
        return parsed.projectId.trim();
      }
    } catch {
      // ignore invalid JSON
    }
  }
  return null;
}

function readRestString(field?: FirestoreRestValue): string {
  return typeof field?.stringValue === 'string' ? field.stringValue : '';
}

function readRestNumber(field?: FirestoreRestValue): number {
  if (typeof field?.integerValue === 'string') {
    const n = Number(field.integerValue);
    return Number.isFinite(n) ? n : 0;
  }
  if (typeof field?.doubleValue === 'number' && Number.isFinite(field.doubleValue)) {
    return field.doubleValue;
  }
  return 0;
}

function readRestStringArray(field?: FirestoreRestValue): string[] {
  const values = field?.arrayValue?.values;
  if (!Array.isArray(values)) return [];
  const out: string[] = [];
  for (const v of values) {
    if (typeof v?.stringValue === 'string') {
      out.push(v.stringValue);
    }
  }
  return out;
}

function isValidBoardData(
  type: PuzzleType,
  data: unknown
): data is SudokuBoardData | CrosswordBoardData {
  if (!data || typeof data !== 'object') return false;
  if (type === 'sudoku') {
    const bd = data as Partial<SudokuBoardData>;
    return (
      Array.isArray(bd.initialBoard) &&
      bd.initialBoard.length === 9 &&
      Array.isArray(bd.solutionBoard) &&
      bd.solutionBoard.length === 9
    );
  }
  const bd = data as Partial<CrosswordBoardData>;
  return (
    typeof bd.rows === 'number' &&
    typeof bd.cols === 'number' &&
    Array.isArray(bd.grid) &&
    Boolean(bd.clues)
  );
}

function decodeRestPuzzleDoc(
  doc: FirestoreRestDoc,
  type: PuzzleType
): BasePuzzle | null {
  try {
    const fields = doc.fields;
    if (!fields) return null;

    const docIdFromName = doc.name ? doc.name.split('/').pop() ?? '' : '';
    const id = readRestString(fields.id) || docIdFromName;
    if (!id) return null;

    const rawBoardData = readRestString(fields.boardData);
    if (!rawBoardData) return null;

    const parsedBoardData = JSON.parse(rawBoardData) as unknown;
    if (!isValidBoardData(type, parsedBoardData)) {
      console.warn(`[SSR] Invalid boardData for puzzle (${id})`);
      return null;
    }

    const baseMeta = {
      id,
      title: readRestString(fields.title),
      author: readRestString(fields.author) || '名無しさん',
      playCount: readRestNumber(fields.playCount),
      clearCount: readRestNumber(fields.clearCount),
      reportCount: readRestNumber(fields.reportCount),
      searchKeywords: readRestStringArray(fields.searchKeywords),
      createdAt: readRestString(fields.createdAt) || new Date(0).toISOString(),
    };

    if (type === 'sudoku') {
      return {
        ...baseMeta,
        type: 'sudoku',
        boardData: parsedBoardData as SudokuBoardData,
      };
    }

    return {
      ...baseMeta,
      type: 'crossword',
      boardData: parsedBoardData as CrosswordBoardData,
    };
  } catch (err) {
    console.warn('[SSR] Failed to decode Firestore REST puzzle doc:', err);
    return null;
  }
}

async function fetchJsonWithTimeout<T>(url: string): Promise<T | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    SERVER_FETCH_TIMEOUT_MS
  );
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      signal: controller.signal,
    });
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      throw new Error(`Firestore REST status ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchRestCollectionPuzzles(
  projectId: string,
  type: PuzzleType
): Promise<BasePuzzle[]> {
  const collection = PUZZLE_COLLECTIONS[type];
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/(default)/documents/${collection}`;

  const list: BasePuzzle[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < 10; page++) {
    const params = new URLSearchParams({ pageSize: '300' });
    if (pageToken) {
      params.set('pageToken', pageToken);
    }
    const json = await fetchJsonWithTimeout<FirestoreRestListResponse>(
      `${baseUrl}?${params.toString()}`
    );
    if (!json || !Array.isArray(json.documents)) {
      break;
    }
    for (const doc of json.documents) {
      const puzzle = decodeRestPuzzleDoc(doc, type);
      if (puzzle && puzzle.reportCount < REPORT_HIDE_THRESHOLD) {
        list.push(puzzle);
      }
    }
    if (!json.nextPageToken) {
      break;
    }
    pageToken = json.nextPageToken;
  }

  return list;
}

async function fetchAllRestPuzzles(projectId: string): Promise<BasePuzzle[]> {
  const [sudokus, crosswords] = await Promise.all([
    fetchRestCollectionPuzzles(projectId, 'sudoku'),
    fetchRestCollectionPuzzles(projectId, 'crossword'),
  ]);

  return [...sudokus, ...crosswords].sort((a, b) => {
    const ta = new Date(a.createdAt).getTime();
    const tb = new Date(b.createdAt).getTime();
    return (Number.isNaN(tb) ? 0 : tb) - (Number.isNaN(ta) ? 0 : ta);
  });
}

async function fetchRestPuzzleById(
  projectId: string,
  id: string
): Promise<BasePuzzle | null> {
  const encodedProject = encodeURIComponent(projectId);
  const encodedId = encodeURIComponent(id);

  const [sudokuDoc, crosswordDoc] = await Promise.all([
    fetchJsonWithTimeout<FirestoreRestDoc>(
      `https://firestore.googleapis.com/v1/projects/${encodedProject}/databases/(default)/documents/${PUZZLE_COLLECTIONS.sudoku}/${encodedId}`
    ),
    fetchJsonWithTimeout<FirestoreRestDoc>(
      `https://firestore.googleapis.com/v1/projects/${encodedProject}/databases/(default)/documents/${PUZZLE_COLLECTIONS.crossword}/${encodedId}`
    ),
  ]);

  if (sudokuDoc) {
    return decodeRestPuzzleDoc(sudokuDoc, 'sudoku');
  }
  if (crosswordDoc) {
    return decodeRestPuzzleDoc(crosswordDoc, 'crossword');
  }
  return null;
}

export interface ServerPuzzlesResult {
  puzzles: BasePuzzle[];
  loaded: boolean;
}

export interface ServerPuzzleResult {
  puzzle: BasePuzzle | null;
  loaded: boolean;
}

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
  async (projectId: string) => withRetry(() => fetchAllRestPuzzles(projectId)),
  ['server-puzzles-list'],
  { revalidate: 60, tags: [PUZZLES_CACHE_TAG] }
);

const fetchCachedPuzzleById = unstable_cache(
  async (projectId: string, id: string) =>
    withRetry(async () => {
      const puzzle = await fetchRestPuzzleById(projectId, id);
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
 * ステートレスな Firestore REST API + タイムアウト付きで取得し、Cloud Run 上のソケットハングを防ぐ。
 */
export const getServerPuzzles = cache(
  async (): Promise<ServerPuzzlesResult> => {
    const projectId = resolveProjectId();
    if (!projectId) {
      return { puzzles: [], loaded: false };
    }
    try {
      const puzzles = await fetchCachedPuzzles(projectId);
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
    const projectId = resolveProjectId();
    if (!projectId) {
      return { puzzles: [], loaded: false };
    }
    try {
      const puzzles = await withRetry(() => fetchAllRestPuzzles(projectId));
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
    const projectId = resolveProjectId();
    if (!id || !projectId) {
      return { puzzle: null, loaded: false };
    }
    try {
      const puzzle = await fetchCachedPuzzleById(projectId, id);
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
