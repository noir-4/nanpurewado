'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { SudokuBoardData, SudokuPuzzle } from '@/types/puzzle';
import {
  cloneSudokuBoard,
  findDuplicateCells,
  isSudokuCleared,
} from '@/utils/sudokuLogic';
import { SavedPlayProgress } from '@/lib/playStorage';

function createEmptyNotes(): number[][][] {
  return Array.from({ length: 9 }, () =>
    Array.from({ length: 9 }, () => [] as number[])
  );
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

  const restore = useCallback(
    (
      bd: SudokuBoardData,
      savedProgress: SavedPlayProgress | null
    ): { elapsedSeconds: number; isCleared: boolean } => {
      setSelected(findFirstEmptyCell(bd.initialBoard));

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
        return {
          elapsedSeconds: Number(savedProgress.elapsedSeconds ?? 0),
          isCleared: Boolean(savedProgress.isCleared),
        };
      }

      setBoard(cloneSudokuBoard(bd.initialBoard));
      setNotes(createEmptyNotes());
      return { elapsedSeconds: 0, isCleared: false };
    },
    []
  );

  const reset = useCallback((bd: SudokuBoardData) => {
    setBoard(cloneSudokuBoard(bd.initialBoard));
    setNotes(createEmptyNotes());
    setSelected(findFirstEmptyCell(bd.initialBoard));
  }, []);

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
        const nextBoard = cloneSudokuBoard(board);
        nextBoard[r][c] = 0;
        setBoard(nextBoard);
        setNotes((prev) => {
          const copy = prev.map((row) => row.map((cell) => [...cell]));
          copy[r][c] = [];
          return copy;
        });
        return;
      }

      if (isNoteMode) {
        if (board[r][c] !== 0) {
          const nextBoard = cloneSudokuBoard(board);
          nextBoard[r][c] = 0;
          setBoard(nextBoard);
        }
        setNotes((prev) => {
          const copy = prev.map((row) => row.map((cell) => [...cell]));
          const current = copy[r][c];
          if (current.includes(num)) {
            copy[r][c] = current.filter((n) => n !== num);
          } else {
            copy[r][c] = [...current, num].sort((a, b) => a - b);
          }
          return copy;
        });
        return;
      }

      const nextBoard = cloneSudokuBoard(board);
      const placedNum = nextBoard[r][c] === num ? 0 : num;
      nextBoard[r][c] = placedNum;
      setBoard(nextBoard);

      // 自マスのメモを消去し、同じタテ列・ヨコ列・3x3ブロック内の同じ候補メモも自動消去
      setNotes((prev) => {
        const copy = prev.map((row) => row.map((cell) => [...cell]));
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
              copy[startR + dr][startC + dc] = copy[startR + dr][
                startC + dc
              ].filter((n) => n !== placedNum);
            }
          }
        }
        return copy;
      });

      if (isSudokuCleared(nextBoard)) {
        onClear();
      }
    },
    [puzzle, selected, board, isNoteMode, onClear]
  );

  // キーボード操作対応
  useEffect(() => {
    if (!puzzle) return;

    function handleKeyDown(e: KeyboardEvent) {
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
  }, [puzzle, selected, handleInput]);

  return {
    board,
    notes,
    duplicates,
    selected,
    isNoteMode,
    setSelected,
    setIsNoteMode,
    handleInput,
    restore,
    reset,
  };
}
