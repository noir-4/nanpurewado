import {
  BasePuzzle,
  CrosswordBoardData,
  PuzzleType,
  SerializedPuzzle,
  SudokuBoardData,
} from '@/types/puzzle';
import { generateSearchKeywords } from '@/utils/ngram';
import {
  ensureAnonymousUid,
  getFirestoreContext,
  type FirestoreContext,
} from '@/lib/firebaseClient';
import type { Timestamp } from 'firebase/firestore';

export const REPORT_HIDE_THRESHOLD = 3;

export const DAILY_POST_LIMIT = 10;

export const REPORTED_PUZZLES_COLLECTION = 'reported_puzzles';

export const USER_POST_QUOTAS_COLLECTION = 'user_post_quotas';

export interface DailyPostQuotaStatus {
  used: number;
  limit: number;
  remaining: number;
}

export class DailyPostLimitError extends Error {
  readonly code = 'daily-post-limit-exceeded';

  constructor(limit: number = DAILY_POST_LIMIT) {
    super(
      `本日の投稿上限（1日${limit}問まで）に達しました。日本時間の0時以降にまた投稿できます。`
    );
    this.name = 'DailyPostLimitError';
  }
}

const jstDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function isSameJstDate(a: Date, b: Date): boolean {
  return jstDateFormatter.format(a) === jstDateFormatter.format(b);
}

interface UserPostQuotaDoc {
  count?: number;
  lastPostedAt?: Timestamp;
  lastPuzzleId?: string;
  lastPuzzleType?: PuzzleType;
}

export const PUZZLE_COLLECTIONS: Record<PuzzleType, string> = {
  sudoku: 'sudoku_puzzles',
  crossword: 'crossword_puzzles',
};

function getCollectionName(type: PuzzleType): string {
  return PUZZLE_COLLECTIONS[type];
}

/**
 * Firestore制約（2次元配列の直接保存不可）に対応するため、
 * 保存時に boardData を JSON.stringify() でシリアライズする
 */
function serializePuzzle(puzzle: BasePuzzle): SerializedPuzzle {
  return {
    ...puzzle,
    boardData: JSON.stringify(puzzle.boardData),
  };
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

/**
 * 取得時にシリアライズされた boardData を JSON.parse() で安全に復元する。
 * 破損データがあっても一覧全体が落ちないよう null を返す。
 */
function tryDeserializePuzzle(
  raw: SerializedPuzzle | BasePuzzle
): BasePuzzle | null {
  try {
    const parsedBoardData =
      typeof raw.boardData === 'string'
        ? (JSON.parse(raw.boardData) as unknown)
        : raw.boardData;

    if (!isValidBoardData(raw.type, parsedBoardData)) {
      console.warn(`Invalid boardData for puzzle (${raw.id})`);
      return null;
    }

    const baseMeta = {
      id: raw.id,
      title: typeof raw.title === 'string' ? raw.title : '',
      author: typeof raw.author === 'string' ? raw.author : '名無しさん',
      playCount: Number(raw.playCount ?? 0) || 0,
      clearCount: Number(raw.clearCount ?? 0) || 0,
      reportCount: Number(raw.reportCount ?? 0) || 0,
      searchKeywords: Array.isArray(raw.searchKeywords)
        ? raw.searchKeywords
        : [],
      createdAt:
        typeof raw.createdAt === 'string'
          ? raw.createdAt
          : new Date(0).toISOString(),
    };

    if (raw.type === 'sudoku') {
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
    console.warn(`Failed to deserialize puzzle (${raw.id}):`, err);
    return null;
  }
}

export type CreatePuzzleInput =
  | {
      type: 'sudoku';
      title: string;
      author: string;
      boardData: SudokuBoardData;
    }
  | {
      type: 'crossword';
      title: string;
      author: string;
      boardData: CrosswordBoardData;
    };

async function fetchPuzzlesByType(type: PuzzleType): Promise<BasePuzzle[]> {
  const { db, firestore } = await getFirestoreContext();
  const { collection, getDocs, orderBy, query } = firestore;
  const colRef = collection(db, getCollectionName(type));
  const q = query(colRef, orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  const list: BasePuzzle[] = [];
  snap.forEach((docSnap) => {
    const data = docSnap.data() as SerializedPuzzle;
    const puzzle = tryDeserializePuzzle({ ...data, id: docSnap.id, type });
    if (puzzle && puzzle.reportCount < REPORT_HIDE_THRESHOLD) {
      list.push(puzzle);
    }
  });
  return list;
}

async function fetchPuzzleDoc(
  ctx: FirestoreContext,
  type: PuzzleType,
  id: string
): Promise<BasePuzzle | null> {
  const { doc, getDoc } = ctx.firestore;
  const snap = await getDoc(doc(ctx.db, getCollectionName(type), id));
  if (!snap.exists()) return null;
  const data = snap.data() as SerializedPuzzle;
  return tryDeserializePuzzle({ ...data, id: snap.id, type });
}

/**
 * パズルデータアクセス層（Cloud Firestore 本番専用）
 * ナンプレは sudoku_puzzles、クロスワードは crossword_puzzles に保存する
 */
export const puzzleRepository = {
  /**
   * 公開パズル一覧を取得する（通報数が閾値以上のものは除外）
   */
  async getPuzzles(type?: PuzzleType): Promise<BasePuzzle[]> {
    if (type) {
      return fetchPuzzlesByType(type);
    }
    const [sudokus, crosswords] = await Promise.all([
      fetchPuzzlesByType('sudoku'),
      fetchPuzzlesByType('crossword'),
    ]);
    return [...sudokus, ...crosswords].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  /**
   * ID指定で単一パズルを取得する（type 未指定時は両コレクションを検索）
   */
  async getPuzzleById(
    id: string,
    type?: PuzzleType
  ): Promise<BasePuzzle | null> {
    const ctx = await getFirestoreContext();

    if (type) {
      return fetchPuzzleDoc(ctx, type, id);
    }

    const [sudoku, crossword] = await Promise.all([
      fetchPuzzleDoc(ctx, 'sudoku', id),
      fetchPuzzleDoc(ctx, 'crossword', id),
    ]);

    return sudoku ?? crossword;
  },

  /**
   * 現在の端末（匿名ユーザー）の本日の投稿回数・残り回数を取得する（JST基準・ナンプレ/クロスワード合算）
   */
  async getDailyPostQuota(): Promise<DailyPostQuotaStatus> {
    const uid = await ensureAnonymousUid();
    const { db, firestore } = await getFirestoreContext();
    const { doc, getDoc } = firestore;
    const snap = await getDoc(doc(db, USER_POST_QUOTAS_COLLECTION, uid));

    if (!snap.exists()) {
      return {
        used: 0,
        limit: DAILY_POST_LIMIT,
        remaining: DAILY_POST_LIMIT,
      };
    }

    const data = snap.data() as UserPostQuotaDoc;
    const lastPostedDate = data.lastPostedAt?.toDate?.();
    const isToday =
      lastPostedDate instanceof Date && isSameJstDate(lastPostedDate, new Date());
    const used = isToday
      ? Math.max(0, Math.min(DAILY_POST_LIMIT, Number(data.count ?? 0)))
      : 0;

    return {
      used,
      limit: DAILY_POST_LIMIT,
      remaining: Math.max(0, DAILY_POST_LIMIT - used),
    };
  },

  /**
   * 新規パズルを種別ごとのコレクションに保存する（searchKeywords自動生成・boardDataのJSON文字列化を内部で実行）
   * Firestoreルールと連携し、匿名UIDごとの日次投稿回数（1日10問まで）を同一トランザクションで検証・更新する
   */
  async createPuzzle(input: CreatePuzzleInput): Promise<BasePuzzle> {
    const cleanTitle = input.title.trim().slice(0, 100);
    const cleanAuthor = (input.author.trim() || '名無しさん').slice(0, 50);
    const baseMeta = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `puzzle-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: cleanTitle,
      author: cleanAuthor,
      playCount: 0,
      clearCount: 0,
      reportCount: 0,
      searchKeywords: generateSearchKeywords(cleanTitle, cleanAuthor).slice(
        0,
        500
      ),
      createdAt: new Date().toISOString(),
    };
    const newPuzzle: BasePuzzle =
      input.type === 'sudoku'
        ? { ...baseMeta, type: 'sudoku', boardData: input.boardData }
        : { ...baseMeta, type: 'crossword', boardData: input.boardData };

    const uid = await ensureAnonymousUid();
    const { db, firestore } = await getFirestoreContext();
    const { doc, runTransaction, serverTimestamp } = firestore;
    const serialized = serializePuzzle(newPuzzle);
    const puzzleRef = doc(db, getCollectionName(input.type), newPuzzle.id);
    const quotaRef = doc(db, USER_POST_QUOTAS_COLLECTION, uid);

    await runTransaction(db, async (tx) => {
      const quotaSnap = await tx.get(quotaRef);
      let nextCount = 1;

      if (quotaSnap.exists()) {
        const quotaData = quotaSnap.data() as UserPostQuotaDoc;
        const lastPostedDate = quotaData.lastPostedAt?.toDate?.();
        const isToday =
          lastPostedDate instanceof Date &&
          isSameJstDate(lastPostedDate, new Date());

        if (isToday) {
          const currentCount = Number(quotaData.count ?? 0);
          if (currentCount >= DAILY_POST_LIMIT) {
            throw new DailyPostLimitError(DAILY_POST_LIMIT);
          }
          nextCount = currentCount + 1;
        }
      }

      tx.set(quotaRef, {
        count: nextCount,
        lastPostedAt: serverTimestamp(),
        lastPuzzleId: newPuzzle.id,
        lastPuzzleType: input.type,
      });
      tx.set(puzzleRef, serialized);
    });

    return newPuzzle;
  },

  /**
   * プレイ人数を +1 加算する
   */
  async incrementPlayCount(id: string, type: PuzzleType): Promise<void> {
    const { db, firestore } = await getFirestoreContext();
    const { doc, increment, updateDoc } = firestore;
    await updateDoc(doc(db, getCollectionName(type), id), {
      playCount: increment(1),
    });
  },

  /**
   * クリア人数を +1 加算する
   */
  async incrementClearCount(id: string, type: PuzzleType): Promise<void> {
    const { db, firestore } = await getFirestoreContext();
    const { doc, increment, updateDoc } = firestore;
    await updateDoc(doc(db, getCollectionName(type), id), {
      clearCount: increment(1),
    });
  },

  /**
   * 通報回数を +1 加算する（3回以上に達したパズルは reported_puzzles コレクションへ移動する）
   */
  async incrementReportCount(id: string, type: PuzzleType): Promise<number> {
    const { db, firestore } = await getFirestoreContext();
    const { doc, runTransaction } = firestore;
    const sourceRef = doc(db, getCollectionName(type), id);
    const reportedRef = doc(db, REPORTED_PUZZLES_COLLECTION, id);

    return runTransaction(db, async (tx) => {
      const snap = await tx.get(sourceRef);
      if (!snap.exists()) {
        // すでに他の通報により reported_puzzles へ移動済み
        return REPORT_HIDE_THRESHOLD;
      }

      const data = snap.data() as SerializedPuzzle;
      const nextReportCount = Number(data.reportCount ?? 0) + 1;

      if (nextReportCount >= REPORT_HIDE_THRESHOLD) {
        tx.set(reportedRef, {
          ...data,
          id,
          type,
          reportCount: nextReportCount,
          reportedAt: new Date().toISOString(),
        });
        tx.delete(sourceRef);
      } else {
        tx.update(sourceRef, {
          reportCount: nextReportCount,
        });
      }

      return nextReportCount;
    });
  },
};
