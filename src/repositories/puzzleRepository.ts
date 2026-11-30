import {
  BasePuzzle,
  CrosswordBoardData,
  PuzzleType,
  SerializedPuzzle,
  SudokuBoardData,
} from '@/types/puzzle';
import { generateSearchKeywords } from '@/utils/ngram';
import { getApps, initializeApp } from 'firebase/app';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  increment,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

export const REPORT_HIDE_THRESHOLD = 3;

function getFirestoreDb() {
  if (getApps().length > 0) return getFirestore(getApps()[0]);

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
    return getFirestore(app);
  }

  try {
    // Firebase App Hosting がビルド時に注入する FIREBASE_WEBAPP_CONFIG で自動初期化
    const app = initializeApp();
    return getFirestore(app);
  } catch {
    throw new Error(
      'Firebase の接続設定が見つかりません。ローカル環境では .env.local に NEXT_PUBLIC_FIREBASE_* を設定してください。'
    );
  }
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

  return {
    ...raw,
    playCount: Number(raw.playCount ?? 0),
    clearCount: Number(raw.clearCount ?? 0),
    reportCount: Number(raw.reportCount ?? 0),
    searchKeywords: Array.isArray(raw.searchKeywords) ? raw.searchKeywords : [],
    boardData: parsedBoardData,
  };
}

export interface CreatePuzzleInput {
  type: PuzzleType;
  title: string;
  author: string;
  boardData: SudokuBoardData | CrosswordBoardData;
}

/**
 * パズルデータアクセス層（Cloud Firestore 本番専用）
 */
export const puzzleRepository = {
  /**
   * 公開パズル一覧を取得する（通報数が閾値以上のものは除外）
   */
  async getPuzzles(type?: PuzzleType): Promise<BasePuzzle[]> {
    const db = getFirestoreDb();
    const colRef = collection(db, 'puzzles');
    const q = type
      ? query(colRef, where('type', '==', type), orderBy('createdAt', 'desc'))
      : query(colRef, orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    const list: BasePuzzle[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as SerializedPuzzle;
      const puzzle = deserializePuzzle({ ...data, id: docSnap.id });
      if (puzzle.reportCount < REPORT_HIDE_THRESHOLD) {
        list.push(puzzle);
      }
    });
    return list;
  },

  /**
   * ID指定で単一パズルを取得する
   */
  async getPuzzleById(id: string): Promise<BasePuzzle | null> {
    const db = getFirestoreDb();
    const docRef = doc(db, 'puzzles', id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    const data = snap.data() as SerializedPuzzle;
    return deserializePuzzle({ ...data, id: snap.id });
  },

  /**
   * 新規パズルを Firestore に保存する（searchKeywords自動生成・boardDataのJSON文字列化を内部で実行）
   */
  async createPuzzle(input: CreatePuzzleInput): Promise<BasePuzzle> {
    const cleanTitle = input.title.trim().slice(0, 100);
    const cleanAuthor = (input.author.trim() || '名無しさん').slice(0, 50);
    const newPuzzle: BasePuzzle = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `puzzle-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: input.type,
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
      boardData: input.boardData,
    };

    const db = getFirestoreDb();
    const serialized = serializePuzzle(newPuzzle);
    await setDoc(doc(db, 'puzzles', newPuzzle.id), serialized);
    return newPuzzle;
  },

  /**
   * プレイ回数を +1 加算する
   */
  async incrementPlayCount(id: string): Promise<void> {
    const db = getFirestoreDb();
    await updateDoc(doc(db, 'puzzles', id), {
      playCount: increment(1),
    });
  },

  /**
   * クリア回数を +1 加算する
   */
  async incrementClearCount(id: string): Promise<void> {
    const db = getFirestoreDb();
    await updateDoc(doc(db, 'puzzles', id), {
      clearCount: increment(1),
    });
  },

  /**
   * 通報回数を +1 加算する（3回以上に達したパズルは一覧取得から除外される）
   */
  async incrementReportCount(id: string): Promise<number> {
    const db = getFirestoreDb();
    const docRef = doc(db, 'puzzles', id);
    await updateDoc(docRef, {
      reportCount: increment(1),
    });
    const snap = await getDoc(docRef);
    const data = snap.data() as SerializedPuzzle | undefined;
    return Number(data?.reportCount ?? 1);
  },
};
