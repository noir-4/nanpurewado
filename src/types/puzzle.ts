export type PuzzleType = 'sudoku' | 'crossword';

// ナンプレ用データ
export interface SudokuBoardData {
  initialBoard: number[][];  // 9x9（0は空白、1〜9は初期配置数字）
  solutionBoard: number[][]; // 9x9（1〜9の完成解答）
}

// クロスワード用データ
export interface CrosswordCell {
  isBlack: boolean;       // 黒マスかどうか
  char: string;           // 正解のカタカナ1文字（大文字正規化済み、黒マスの場合は空文字）
  clueNumber?: number;    // タテ・ヨコのカギ番号（該当する場合のみ1, 2, 3...）
}

export interface CrosswordClue {
  number: number;
  text: string;           // ヒント文
}

export interface CrosswordBoardData {
  rows: number;           // 3〜15
  cols: number;           // 3〜15
  grid: CrosswordCell[][];
  clues: {
    across: CrosswordClue[]; // ヨコのカギ
    down: CrosswordClue[];   // タテのカギ
  };
}

export interface PuzzleMeta {
  id: string;              // UUID (crypto.randomUUID())
  title: string;           // パズルの題名
  author: string;          // 製作者名（未入力時は「名無しさん」等のデフォルト値）
  playCount: number;       // プレイ人数（ブラウザ単位の累計カウント）
  clearCount: number;      // クリア人数（ブラウザ単位の累計カウント）
  reportCount: number;     // 通報回数（一定数以上で一覧から非表示）
  searchKeywords: string[]; // タイトルと製作者名から自動生成した1〜2文字のN-gram配列（将来のFirestore検索用）
  createdAt: string;       // ISO日時文字列
}

export interface SudokuPuzzle extends PuzzleMeta {
  type: 'sudoku';
  boardData: SudokuBoardData;
}

export interface CrosswordPuzzle extends PuzzleMeta {
  type: 'crossword';
  boardData: CrosswordBoardData;
}

export type BasePuzzle = SudokuPuzzle | CrosswordPuzzle;

/**
 * ホーム一覧表示用の軽量データ型（boardData や searchKeywords をクライアントへ送信しない）
 */
export interface PuzzleListItem {
  id: string;
  type: PuzzleType;
  title: string;
  author: string;
  playCount: number;
  clearCount: number;
  createdAt: string;
  shortSpec: string;
}

export function isSudokuPuzzle(puzzle: BasePuzzle): puzzle is SudokuPuzzle {
  return puzzle.type === 'sudoku';
}

export function isCrosswordPuzzle(
  puzzle: BasePuzzle
): puzzle is CrosswordPuzzle {
  return puzzle.type === 'crossword';
}

// Firestore保存用シリアライズデータ型
export interface SerializedPuzzle extends PuzzleMeta {
  type: PuzzleType;
  boardData: string;
}
