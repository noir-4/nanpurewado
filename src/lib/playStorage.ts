import {
  CrosswordCell,
  CrosswordClue,
  PuzzleListItem,
  PuzzleType,
} from '@/types/puzzle';

export interface SavedPlayProgress {
  type: PuzzleType;
  sudokuBoard?: number[][];
  sudokuNotes?: number[][][];
  sudokuHintsUsed?: number;
  sudokuHintedCells?: [number, number][];
  cwInputs?: string[][];
  elapsedSeconds: number;
  isCleared: boolean;
}

export interface SavedSudokuDraft {
  mode: 'carve' | 'free';
  freeSubMode: 'input' | 'hole';
  board: number[][];
  carveBaseSolution: number[][];
  freeGhostBoard: number[][];
}

export interface SavedCrosswordDraft {
  rows: number;
  cols: number;
  rawGrid: CrosswordCell[][];
  acrossClues: CrosswordClue[];
  downClues: CrosswordClue[];
}

export interface SavedCreateDraft {
  puzzleType: PuzzleType;
  title: string;
  author: string;
  sudoku?: SavedSudokuDraft;
  crossword?: SavedCrosswordDraft;
  savedAt: string;
}

const PROGRESS_KEY_PREFIX = 'nanpurewado_progress_';
const PLAYED_KEY_PREFIX = 'nanpurewado_played_';
const CLEARED_KEY_PREFIX = 'nanpurewado_cleared_';
const REPORTED_KEY_PREFIX = 'nanpurewado_reported_';
const PUZZLE_LIST_CACHE_KEY = 'nanpurewado_puzzle_list_cache_v1';
const CREATE_DRAFT_KEY = 'nanpurewado_create_draft_v1';
const FAVORITES_KEY = 'nanpurewado_favorites_v1';

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function readJsonStorage<T>(key: string): T | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJsonStorage(key: string, value: unknown): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function loadPlayProgress(puzzleId: string): SavedPlayProgress | null {
  return readJsonStorage<SavedPlayProgress>(`${PROGRESS_KEY_PREFIX}${puzzleId}`);
}

export function savePlayProgress(
  puzzleId: string,
  payload: SavedPlayProgress
): void {
  writeJsonStorage(`${PROGRESS_KEY_PREFIX}${puzzleId}`, payload);
}

export function loadCachedPuzzleList(): PuzzleListItem[] {
  const parsed = readJsonStorage<unknown>(PUZZLE_LIST_CACHE_KEY);
  return Array.isArray(parsed) ? (parsed as PuzzleListItem[]) : [];
}

export function saveCachedPuzzleList(items: PuzzleListItem[]): void {
  writeJsonStorage(PUZZLE_LIST_CACHE_KEY, items);
}

function getPersistentFlag(prefix: string, puzzleId: string): boolean {
  if (!isBrowser()) return false;
  const key = `${prefix}${puzzleId}`;
  try {
    return Boolean(
      window.localStorage.getItem(key) || window.sessionStorage.getItem(key)
    );
  } catch {
    return false;
  }
}

function setPersistentFlag(prefix: string, puzzleId: string): void {
  if (!isBrowser()) return;
  const key = `${prefix}${puzzleId}`;
  try {
    window.localStorage.setItem(key, 'true');
  } catch {
    // ignore storage errors
  }
}

function removePersistentFlag(prefix: string, puzzleId: string): void {
  if (!isBrowser()) return;
  const key = `${prefix}${puzzleId}`;
  try {
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}

function getSessionFlag(prefix: string, puzzleId: string): boolean {
  if (!isBrowser()) return false;
  try {
    return Boolean(window.sessionStorage.getItem(`${prefix}${puzzleId}`));
  } catch {
    return false;
  }
}

function setSessionFlag(prefix: string, puzzleId: string): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.setItem(`${prefix}${puzzleId}`, 'true');
  } catch {
    // ignore storage errors
  }
}

/**
 * プレイ人数・クリア人数はブラウザ単位（localStorage）で1人1カウント、
 * 通報済み状態はセッション単位（sessionStorage）で管理する。
 */
export const playTrackingFlags = {
  hasPlayed: (id: string) => getPersistentFlag(PLAYED_KEY_PREFIX, id),
  markPlayed: (id: string) => setPersistentFlag(PLAYED_KEY_PREFIX, id),
  unmarkPlayed: (id: string) => removePersistentFlag(PLAYED_KEY_PREFIX, id),

  hasCleared: (id: string) => getPersistentFlag(CLEARED_KEY_PREFIX, id),
  markCleared: (id: string) => setPersistentFlag(CLEARED_KEY_PREFIX, id),
  unmarkCleared: (id: string) => removePersistentFlag(CLEARED_KEY_PREFIX, id),

  hasReported: (id: string) => getSessionFlag(REPORTED_KEY_PREFIX, id),
  markReported: (id: string) => setSessionFlag(REPORTED_KEY_PREFIX, id),
};

/**
 * 指定パズルがこのブラウザでクリア済みかどうかを判定する。
 * クリア済みフラグまたは保存済み進捗データの isCleared を参照する。
 */
function isPuzzleClearedLocally(puzzleId: string): boolean {
  if (!isBrowser()) return false;
  if (playTrackingFlags.hasCleared(puzzleId)) return true;
  return Boolean(loadPlayProgress(puzzleId)?.isCleared);
}

/**
 * 渡されたパズルID群のうち、このブラウザでクリア済みのID集合を返す。
 */
export function getClearedPuzzleIds(puzzleIds: string[]): Set<string> {
  const cleared = new Set<string>();
  if (!isBrowser()) return cleared;
  for (const id of puzzleIds) {
    if (isPuzzleClearedLocally(id)) {
      cleared.add(id);
    }
  }
  return cleared;
}

export function loadCreateDraft(): SavedCreateDraft | null {
  const parsed = readJsonStorage<SavedCreateDraft>(CREATE_DRAFT_KEY);
  return parsed && typeof parsed === 'object' ? parsed : null;
}

export function saveCreateDraft(draft: SavedCreateDraft): void {
  writeJsonStorage(CREATE_DRAFT_KEY, draft);
}

export function clearCreateDraft(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(CREATE_DRAFT_KEY);
  } catch {
    // ignore storage errors
  }
}

export function loadFavoritePuzzleIds(): Set<string> {
  const parsed = readJsonStorage<unknown>(FAVORITES_KEY);
  if (!Array.isArray(parsed)) return new Set();
  const ids = new Set<string>();
  for (const item of parsed) {
    if (typeof item === 'string' && item.length > 0) {
      ids.add(item);
    }
  }
  return ids;
}

export function isPuzzleFavorited(puzzleId: string): boolean {
  if (!puzzleId) return false;
  return loadFavoritePuzzleIds().has(puzzleId);
}

export function toggleFavoritePuzzle(puzzleId: string): boolean {
  if (!puzzleId || !isBrowser()) return false;
  const current = loadFavoritePuzzleIds();
  let nextFavorited: boolean;
  if (current.has(puzzleId)) {
    current.delete(puzzleId);
    nextFavorited = false;
  } else {
    current.add(puzzleId);
    nextFavorited = true;
  }
  writeJsonStorage(FAVORITES_KEY, Array.from(current));
  return nextFavorited;
}
