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
  const hintsUsedRef = useRef(0);
  const undoHistory = useUndoHistory<SudokuHistoryEntry>();
  const { push: pushUndoEntry, pop: popUndoEntry, clear: clearUndoHistory } =
    undoHistory;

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
        setBoard(cloneSudokuBoard(savedProgress.sudokuBoard));
        setNotes(
          Array.isArray(savedProgress.sudokuNotes) &&
            savedProgress.sudokuNotes.length === 9
            ? savedProgress.sudokuNotes
            : createEmptyNotes()
        );
        const restoredHintsUsed = sanitizeHintsUsed(
          savedProgress.sudokuHintsUsed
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
      hintsUsedRef.current = 0;
      setHintsUsed(0);
      return { elapsedSeconds: 0, isCleared: false };
    },
    [clearUndoHistory]
  );

  const reset = useCallback(
    (bd: SudokuBoardData, options?: { resetHints?: boolean }) => {
      setBoard(cloneSudokuBoard(bd.initialBoard));
      setNotes(createEmptyNotes());
      setSelected(findFirstEmptyCell(bd.initialBoard));
      if (options?.resetHints) {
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
      const { initialBoard } = puzzle.boardData;
      const { r, c } = selected;

      // 初期配置マスは変更不可
      if (initialBoard[r][c] !== 0) return;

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
    [puzzle, selected, board, notes, isNoteMode, pushHistory, onClear]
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
    const { initialBoard, solutionBoard } = puzzle.boardData;
    if (!Array.isArray(solutionBoard) || solutionBoard.length !== 9) {
      return null;
    }

    if (selected) {
      const { r, c } = selected;
      if (
        initialBoard[r]?.[c] === 0 &&
        board[r]?.[c] !== solutionBoard[r]?.[c]
      ) {
        return { r, c };
      }
    }

    let firstWrong: { r: number; c: number } | null = null;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (initialBoard[r]?.[c] !== 0) continue;
        if (board[r]?.[c] === 0) {
          return { r, c };
        }
        if (!firstWrong && board[r]?.[c] !== solutionBoard[r]?.[c]) {
          firstWrong = { r, c };
        }
      }
    }
    return firstWrong;
  }, [puzzle, board, selected]);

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

    pushHistory(board, notes);
    const nextBoard = cloneSudokuBoard(board);
    nextBoard[r][c] = answer;
    setBoard(nextBoard);
    setNotes(clearRelatedNotes(notes, r, c, answer));
    setSelected({ r, c });

    if (isSudokuCleared(nextBoard)) {
      onClear();
    }
  }, [puzzle, hintTarget, board, notes, pushHistory, onClear]);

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
    notes,
    duplicates,
    selected,
    isNoteMode,
    canUndo,
    canHint,
    hintsUsed,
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
