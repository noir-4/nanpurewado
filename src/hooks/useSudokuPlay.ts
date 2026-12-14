'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SudokuBoardData, SudokuPuzzle } from '@/types/puzzle';
import {
  cloneSudokuBoard,
  findDuplicateCells,
  isSudokuCleared,
} from '@/utils/sudokuLogic';
import { SavedPlayProgress } from '@/lib/playStorage';
import { isUndoShortcut, useUndoHistory } from '@/hooks/useUndoHistory';

export const SUDOKU_HINT_LIMIT = 3;

interface SudokuHistoryEntry {
  board: number[][];
  notes: number[][][];
}

function sanitizeHintsUsed(raw: unknown): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(SUDOKU_HINT_LIMIT, Math.floor(num));
}

function sanitizeHintedCells(
  raw: unknown,
  initialBoard: number[][]
): [number, number][] {
  if (!Array.isArray(raw)) return [];
  const result: [number, number][] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!Array.isArray(item) || item.length < 2) continue;
    const r = Number(item[0]);
    const c = Number(item[1]);
    if (
      !Number.isInteger(r) ||
      !Number.isInteger(c) ||
      r < 0 ||
      r >= 9 ||
      c < 0 ||
      c >= 9
    ) {
      continue;
    }
    if ((initialBoard[r]?.[c] ?? 0) !== 0) continue;
    const key = `${r},${c}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push([r, c]);
    if (result.length >= SUDOKU_HINT_LIMIT) break;
  }
  return result;
}

function buildEffectiveInitialBoard(
  bd: SudokuBoardData,
  hintedCells: [number, number][]
): number[][] {
  const base = cloneSudokuBoard(bd.initialBoard);
  const { solutionBoard } = bd;
  for (const [r, c] of hintedCells) {
    const ans = solutionBoard[r]?.[c] ?? 0;
    if (ans >= 1 && ans <= 9) {
      base[r][c] = ans;
    }
  }
  return base;
}

function areBoardsEqual(a: number[][], b: number[][]): boolean {
  if (a.length !== b.length) return false;
  for (let r = 0; r < a.length; r++) {
    if (a[r]?.length !== b[r]?.length) return false;
    for (let c = 0; c < a[r].length; c++) {
      if (a[r][c] !== b[r][c]) return false;
    }
  }
  return true;
}

function areNotesEqual(a: number[][][], b: number[][][]): boolean {
  if (a.length !== b.length) return false;
  for (let r = 0; r < a.length; r++) {
    if (a[r]?.length !== b[r]?.length) return false;
    for (let c = 0; c < a[r].length; c++) {
      const ca = a[r][c];
      const cb = b[r][c];
      if (ca.length !== cb.length) return false;
      for (let i = 0; i < ca.length; i++) {
        if (ca[i] !== cb[i]) return false;
      }
    }
  }
  return true;
}

function createEmptyNotes(): number[][][] {
  return Array.from({ length: 9 }, () =>
    Array.from({ length: 9 }, () => [] as number[])
  );
}

function cloneNotes(notes: number[][][]): number[][][] {
  return notes.map((row) => row.map((cell) => [...cell]));
}

function clearRelatedNotes(
  notes: number[][][],
  r: number,
  c: number,
  placedNum: number
): number[][][] {
  const copy = cloneNotes(notes);
  copy[r][c] = [];
  if (placedNum >= 1 && placedNum <= 9) {
    for (let i = 0; i < 9; i++) {
      copy[r][i] = copy[r][i].filter((n) => n !== placedNum);
      copy[i][c] = copy[i][c].filter((n) => n !== placedNum);
    }
    const startR = Math.floor(r / 3) * 3;
    const startC = Math.floor(c / 3) * 3;
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        copy[startR + dr][startC + dc] = copy[startR + dr][startC + dc].filter(
          (n) => n !== placedNum
        );
      }
    }
  }
  return copy;
}

function findFirstEmptyCell(board: number[][]): { r: number; c: number } {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r]?.[c] === 0) {
        return { r, c };
      }
    }
  }
  return { r: 0, c: 0 };
}

interface UseSudokuPlayOptions {
  puzzle: SudokuPuzzle | null;
  onClear: () => void;
}

export function useSudokuPlay({ puzzle, onClear }: UseSudokuPlayOptions) {
  const [board, setBoard] = useState<number[][]>(() =>
    puzzle ? cloneSudokuBoard(puzzle.boardData.initialBoard) : []
  );
  const [notes, setNotes] = useState<number[][][]>(() =>
    puzzle ? createEmptyNotes() : []
  );
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(
    () => (puzzle ? findFirstEmptyCell(puzzle.boardData.initialBoard) : { r: 0, c: 0 })
  );
  const [isNoteMode, setIsNoteMode] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintedCells, setHintedCells] = useState<[number, number][]>([]);
  const hintsUsedRef = useRef(0);
  const hintedCellsRef = useRef<[number, number][]>([]);
  const undoHistory = useUndoHistory<SudokuHistoryEntry>();
  const {
    push: pushUndoEntry,
    pop: popUndoEntry,
    replaceAll: replaceAllUndoHistory,
    clear: clearUndoHistory,
  } = undoHistory;

  const effectiveInitialBoard = useMemo(() => {
    if (!puzzle) return [];
    return buildEffectiveInitialBoard(puzzle.boardData, hintedCells);
  }, [puzzle, hintedCells]);

  const pushHistory = useCallback(
    (prevBoard: number[][], prevNotes: number[][][]) => {
      pushUndoEntry({
        board: cloneSudokuBoard(prevBoard),
        notes: cloneNotes(prevNotes),
      });
    },
    [pushUndoEntry]
  );

  const restore = useCallback(
    (
      bd: SudokuBoardData,
      savedProgress: SavedPlayProgress | null
    ): { elapsedSeconds: number; isCleared: boolean } => {
      setSelected(findFirstEmptyCell(bd.initialBoard));
      clearUndoHistory();

      if (
        savedProgress &&
        savedProgress.type === 'sudoku' &&
        Array.isArray(savedProgress.sudokuBoard) &&
        savedProgress.sudokuBoard.length === 9
      ) {
        const restoredHintedCells = sanitizeHintedCells(
          savedProgress.sudokuHintedCells,
          bd.initialBoard
        );
        const restoredBoard = cloneSudokuBoard(savedProgress.sudokuBoard);
        let restoredNotes =
          Array.isArray(savedProgress.sudokuNotes) &&
          savedProgress.sudokuNotes.length === 9
            ? cloneNotes(savedProgress.sudokuNotes)
            : createEmptyNotes();

        for (const [r, c] of restoredHintedCells) {
          const ans = bd.solutionBoard[r]?.[c] ?? 0;
          if (ans >= 1 && ans <= 9) {
            restoredBoard[r][c] = ans;
            restoredNotes = clearRelatedNotes(restoredNotes, r, c, ans);
          }
        }

        const effectiveInitial = buildEffectiveInitialBoard(
          bd,
          restoredHintedCells
        );
        setSelected(findFirstEmptyCell(effectiveInitial));
        setBoard(restoredBoard);
        setNotes(restoredNotes);
        hintedCellsRef.current = restoredHintedCells;
        setHintedCells(restoredHintedCells);
        const restoredHintsUsed = Math.max(
          sanitizeHintsUsed(savedProgress.sudokuHintsUsed),
          restoredHintedCells.length
        );
        hintsUsedRef.current = restoredHintsUsed;
        setHintsUsed(restoredHintsUsed);
        return {
          elapsedSeconds: Number(savedProgress.elapsedSeconds ?? 0),
          isCleared: Boolean(savedProgress.isCleared),
        };
      }

      setBoard(cloneSudokuBoard(bd.initialBoard));
      setNotes(createEmptyNotes());
      hintedCellsRef.current = [];
      setHintedCells([]);
      hintsUsedRef.current = 0;
      setHintsUsed(0);
      return { elapsedSeconds: 0, isCleared: false };
    },
    [clearUndoHistory]
  );

  const reset = useCallback(
    (bd: SudokuBoardData, options?: { resetHints?: boolean }) => {
      const nextHintedCells: [number, number][] = options?.resetHints
        ? []
        : hintedCellsRef.current;
      const resetBoard = buildEffectiveInitialBoard(bd, nextHintedCells);
      setBoard(resetBoard);
      setNotes(createEmptyNotes());
      setSelected(findFirstEmptyCell(resetBoard));
      if (options?.resetHints) {
        hintedCellsRef.current = [];
        setHintedCells([]);
        hintsUsedRef.current = 0;
        setHintsUsed(0);
      }
      clearUndoHistory();
    },
    [clearUndoHistory]
  );

  const duplicates = useMemo(() => {
    if (!puzzle || board.length !== 9) {
      return Array.from({ length: 9 }, () => Array(9).fill(false));
    }
    return findDuplicateCells(board);
  }, [puzzle, board]);

  const handleInput = useCallback(
    (num: number) => {
      if (!puzzle || !selected) return;
      const { r, c } = selected;

      // 初期配置マスおよびヒントで開いたマスは変更不可
      if ((effectiveInitialBoard[r]?.[c] ?? 0) !== 0) return;

      if (num === 0) {
        const hasValue = (board[r]?.[c] ?? 0) !== 0;
        const hasNotes = (notes[r]?.[c]?.length ?? 0) > 0;
        if (!hasValue && !hasNotes) return;

        pushHistory(board, notes);
        const nextBoard = cloneSudokuBoard(board);
        nextBoard[r][c] = 0;
        setBoard(nextBoard);
        const nextNotes = cloneNotes(notes);
        nextNotes[r][c] = [];
        setNotes(nextNotes);
        return;
      }

      if (isNoteMode) {
        pushHistory(board, notes);
        if (board[r][c] !== 0) {
          const nextBoard = cloneSudokuBoard(board);
          nextBoard[r][c] = 0;
          setBoard(nextBoard);
        }
        const copy = cloneNotes(notes);
        const current = copy[r][c];
        if (current.includes(num)) {
          copy[r][c] = current.filter((n) => n !== num);
        } else {
          copy[r][c] = [...current, num].sort((a, b) => a - b);
        }
        setNotes(copy);
        return;
      }

      pushHistory(board, notes);
      const nextBoard = cloneSudokuBoard(board);
      const placedNum = nextBoard[r][c] === num ? 0 : num;
      nextBoard[r][c] = placedNum;
      setBoard(nextBoard);

      // 自マスのメモを消去し、同じタテ列・ヨコ列・3x3ブロック内の同じ候補メモも自動消去
      setNotes(clearRelatedNotes(notes, r, c, placedNum));

      if (isSudokuCleared(nextBoard)) {
        onClear();
      }
    },
    [
      puzzle,
      selected,
      effectiveInitialBoard,
      board,
      notes,
      isNoteMode,
      pushHistory,
      onClear,
    ]
  );

  const canUndo = undoHistory.canUndo;

  const handleUndo = useCallback(() => {
    const prev = popUndoEntry();
    if (!prev) return;
    setBoard(prev.board);
    setNotes(prev.notes);
  }, [popUndoEntry]);

  const hintTarget = useMemo(() => {
    if (!puzzle || board.length !== 9) return null;
    const { solutionBoard } = puzzle.boardData;
    if (!Array.isArray(solutionBoard) || solutionBoard.length !== 9) {
      return null;
    }

    if (selected) {
      const { r, c } = selected;
      if (
        (effectiveInitialBoard[r]?.[c] ?? 0) === 0 &&
        board[r]?.[c] !== solutionBoard[r]?.[c]
      ) {
        return { r, c };
      }
    }

    let firstWrong: { r: number; c: number } | null = null;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if ((effectiveInitialBoard[r]?.[c] ?? 0) !== 0) continue;
        if (board[r]?.[c] === 0) {
          return { r, c };
        }
        if (!firstWrong && board[r]?.[c] !== solutionBoard[r]?.[c]) {
          firstWrong = { r, c };
        }
      }
    }
    return firstWrong;
  }, [puzzle, effectiveInitialBoard, board, selected]);

  const hintsRemaining = Math.max(0, SUDOKU_HINT_LIMIT - hintsUsed);
  const canHint = hintsRemaining > 0 && hintTarget !== null;

  const handleHint = useCallback(() => {
    if (!puzzle || !hintTarget || hintsUsedRef.current >= SUDOKU_HINT_LIMIT) {
      return;
    }
    const { r, c } = hintTarget;
    const answer = puzzle.boardData.solutionBoard[r]?.[c] ?? 0;
    if (answer < 1 || answer > 9) return;

    const nextHintsUsed = Math.min(
      SUDOKU_HINT_LIMIT,
      hintsUsedRef.current + 1
    );
    hintsUsedRef.current = nextHintsUsed;
    setHintsUsed(nextHintsUsed);

    const nextHintedCells: [number, number][] = hintedCellsRef.current.some(
      ([hr, hc]) => hr === r && hc === c
    )
      ? hintedCellsRef.current
      : [...hintedCellsRef.current, [r, c]];
    hintedCellsRef.current = nextHintedCells;
    setHintedCells(nextHintedCells);

    const nextBoard = cloneSudokuBoard(board);
    nextBoard[r][c] = answer;
    const nextNotes = clearRelatedNotes(notes, r, c, answer);

    // ヒントで確定したマスを初期数字と同等に扱うため、Undo履歴からも戻せないように同期する
    replaceAllUndoHistory((prevHistory) => {
      const updated = prevHistory.map((entry) => {
        const updatedBoard = cloneSudokuBoard(entry.board);
        updatedBoard[r][c] = answer;
        const updatedNotes = clearRelatedNotes(entry.notes, r, c, answer);
        return { board: updatedBoard, notes: updatedNotes };
      });
      const deduped: SudokuHistoryEntry[] = [];
      for (const entry of updated) {
        const last = deduped[deduped.length - 1];
        if (
          last &&
          areBoardsEqual(last.board, entry.board) &&
          areNotesEqual(last.notes, entry.notes)
        ) {
          continue;
        }
        deduped.push(entry);
      }
      while (deduped.length > 0) {
        const tail = deduped[deduped.length - 1];
        if (
          areBoardsEqual(tail.board, nextBoard) &&
          areNotesEqual(tail.notes, nextNotes)
        ) {
          deduped.pop();
        } else {
          break;
        }
      }
      return deduped;
    });

    setBoard(nextBoard);
    setNotes(nextNotes);
    setSelected({ r, c });

    if (isSudokuCleared(nextBoard)) {
      onClear();
    }
  }, [puzzle, hintTarget, board, notes, replaceAllUndoHistory, onClear]);

  // キーボード操作対応
  useEffect(() => {
    if (!puzzle) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (isUndoShortcut(e)) {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (!selected) return;
      const { r, c } = selected;

      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        handleInput(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        handleInput(0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected({ r: (r + 8) % 9, c });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected({ r: (r + 1) % 9, c });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelected({ r, c: (c + 8) % 9 });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelected({ r, c: (c + 1) % 9 });
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setIsNoteMode((prev) => !prev);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [puzzle, selected, handleInput, handleUndo]);

  return {
    board,
    effectiveInitialBoard,
    notes,
    duplicates,
    selected,
    isNoteMode,
    canUndo,
    canHint,
    hintsUsed,
    hintedCells,
    hintsRemaining,
    hintLimit: SUDOKU_HINT_LIMIT,
    setSelected,
    setIsNoteMode,
    handleInput,
    handleUndo,
    handleHint,
    restore,
    reset,
  };
}
