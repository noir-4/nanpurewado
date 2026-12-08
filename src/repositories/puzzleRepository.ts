import {
  BasePuzzle,
  CrosswordBoardData,
  PuzzleType,
  SerializedPuzzle,
  SudokuBoardData,
} from '@/types/puzzle';
import { generateSearchKeywords } from '@/utils/ngram';
import type { Firestore } from 'firebase/firestore';

export const REPORT_HIDE_THRESHOLD = 3;

export const REPORTED_PUZZLES_COLLECTION = 'reported_puzzles';

export const PUZZLE_COLLECTIONS: Record<PuzzleType, string> = {
  sudoku: 'sudoku_puzzles',
  crossword: 'crossword_puzzles',
};

function getCollectionName(type: PuzzleType): string {
  return PUZZLE_COLLECTIONS[type];
}

interface FirestoreContext {
  db: Firestore;
  firestore: typeof import('firebase/firestore');
}

let firestoreContextPromise: Promise<FirestoreContext> | null = null;

/**
 * Firebase SDK（firebase/app, firebase/firestore）を必要になったタイミングで動的インポートして初期化する。
 * これにより、初期ページ表示時のクライアント JS バンドルから巨大な Firestore SDK を分離できる。
 */
function getFirestoreContext(): Promise<FirestoreContext> {
  if (firestoreContextPromise) return firestoreContextPromise;

  firestoreContextPromise = (async () => {
    const [appMod, firestore] = await Promise.all([
      import('firebase/app'),
      import('firebase/firestore'),
    ]);

    const { getApps, initializeApp } = appMod;
    const { getFirestore, initializeFirestore } = firestore;

    const resolveFirestore = (app: ReturnType<typeof initializeApp>): Firestore => {
      if (typeof window !== 'undefined') {
        try {
          // モバイル回線・キャリアプロキシ環境でのWebChannelハングを防ぐため自動ロングポーリングを有効化
          return initializeFirestore(app, {
            experimentalAutoDetectLongPolling: true,
          });
        } catch {
          // 既に初期化済みの場合は既存インスタンスを取得
          return getFirestore(app);
        }
      }
      return getFirestore(app);
    };

    if (getApps().length > 0) {
      return { db: resolveFirestore(getApps()[0]), firestore };
    }

    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (apiKey) {
      const app = initializeApp({
        apiKey,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      });
      return { db: resolveFirestore(app), firestore };
    }

    // Firebase App Hosting がサーバー/ビルド時に注入する FIREBASE_WEBAPP_CONFIG を明示的に読み込む
    const webappConfigRaw = process.env.FIREBASE_WEBAPP_CONFIG;
    if (webappConfigRaw) {
      try {
        const parsed = JSON.parse(webappConfigRaw) as Record<string, string>;
        if (parsed && parsed.projectId) {
          const app = initializeApp(parsed);
          return { db: resolveFirestore(app), firestore };
        }
      } catch {
        // JSON パース失敗時は後続のデフォルト初期化にフォールバック
      }
    }

    try {
      // Firebase App Hosting の自動初期化フォールバック
      const app = initializeApp();
      return { db: resolveFirestore(app), firestore };
    } catch {
      firestoreContextPromise = null;
      throw new Error(
        'Firebase の接続設定が見つかりません。ローカル環境では .env.local に NEXT_PUBLIC_FIREBASE_* を設定してください。'
      );
    }
  })().catch((err) => {
    firestoreContextPromise = null;
    throw err;
  });

  return firestoreContextPromise;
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

/**
 * 取得時にシリアライズされた boardData を JSON.parse() で復元する
 */
function deserializePuzzle(raw: SerializedPuzzle | BasePuzzle): BasePuzzle {
  const parsedBoardData =
    typeof raw.boardData === 'string'
      ? (JSON.parse(raw.boardData) as SudokuBoardData | CrosswordBoardData)
      : raw.boardData;

  const baseMeta = {
    id: raw.id,
    title: raw.title,
    author: raw.author,
    playCount: Number(raw.playCount ?? 0),
    clearCount: Number(raw.clearCount ?? 0),
    reportCount: Number(raw.reportCount ?? 0),
    searchKeywords: Array.isArray(raw.searchKeywords) ? raw.searchKeywords : [],
    createdAt: raw.createdAt,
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
    const puzzle = deserializePuzzle({ ...data, id: docSnap.id, type });
    if (puzzle.reportCount < REPORT_HIDE_THRESHOLD) {
      list.push(puzzle);
    }
  });
  return list;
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
    const { db, firestore } = await getFirestoreContext();
    const { doc, getDoc } = firestore;

    if (type) {
      const snap = await getDoc(doc(db, getCollectionName(type), id));
      if (!snap.exists()) return null;
      const data = snap.data() as SerializedPuzzle;
      return deserializePuzzle({ ...data, id: snap.id, type });
    }

    const [sudokuSnap, crosswordSnap] = await Promise.all([
      getDoc(doc(db, PUZZLE_COLLECTIONS.sudoku, id)),
      getDoc(doc(db, PUZZLE_COLLECTIONS.crossword, id)),
    ]);

    if (sudokuSnap.exists()) {
      const data = sudokuSnap.data() as SerializedPuzzle;
      return deserializePuzzle({ ...data, id: sudokuSnap.id, type: 'sudoku' });
    }
    if (crosswordSnap.exists()) {
      const data = crosswordSnap.data() as SerializedPuzzle;
      return deserializePuzzle({
        ...data,
        id: crosswordSnap.id,
        type: 'crossword',
      });
    }
    return null;
  },

  /**
   * 新規パズルを種別ごとのコレクションに保存する（searchKeywords自動生成・boardDataのJSON文字列化を内部で実行）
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

    const { db, firestore } = await getFirestoreContext();
    const { doc, setDoc } = firestore;
    const serialized = serializePuzzle(newPuzzle);
    await setDoc(
      doc(db, getCollectionName(input.type), newPuzzle.id),
      serialized
    );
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
