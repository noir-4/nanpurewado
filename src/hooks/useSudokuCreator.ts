'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  carveUniqueHoles,
  cloneSudokuBoard,
  createEmptySudokuBoard,
  findDuplicateCells,
  generateCompleteSudokuBoard,
  validateUniqueSudoku,
} from '@/utils/sudokuLogic';
import {
  SudokuCreateMode,
  SudokuFreeSubMode,
} from '@/components/sudoku/SudokuCreator';
import type { SavedSudokuDraft } from '@/lib/playStorage';

function isValidSudokuGrid(grid: unknown): grid is number[][] {
  return (
    Array.isArray(grid) &&
    grid.length === 9 &&
    grid.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 9 &&
        row.every((v) => typeof v === 'number' && v >= 0 && v <= 9)
    )
  );
}

interface UseSudokuCreatorOptions {
  isActive: boolean;
  onClearError: () => void;
}

function updateCellValue(
  grid: number[][],
  r: number,
  c: number,
  value: number
): number[][] {
  const next = cloneSudokuBoard(grid);
  next[r][c] = value;
  return next;
}

export function useSudokuCreator({
  isActive,
  onClearError,
}: UseSudokuCreatorOptions) {
  const [mode, setMode] = useState<SudokuCreateMode>('carve');
  const [freeSubMode, setFreeSubMode] = useState<SudokuFreeSubMode>('input');
  const [carveBaseSolution, setCarveBaseSolution] = useState<number[][]>(() =>
    createEmptySudokuBoard()
  );
  const [freeGhostBoard, setFreeGhostBoard] = useState<number[][]>(() =>
    createEmptySudokuBoard()
  );
  const [board, setBoard] = useState<number[][]>(() =>
    createEmptySudokuBoard()
  );
  const [selected, setSelected] = useState<{ r: number; c: number }>({
    r: 0,
    c: 0,
  });

  const initFresh = useCallback(() => {
    const complete = generateCompleteSudokuBoard();
    setMode('carve');
    setFreeSubMode('input');
    setCarveBaseSolution(complete);
    setFreeGhostBoard(createEmptySudokuBoard());
    setBoard(carveUniqueHoles(complete, 36));
    setSelected({ r: 0, c: 0 });
  }, []);

  const restoreDraft = useCallback(
    (draft: SavedSudokuDraft): boolean => {
      if (!isValidSudokuGrid(draft.board)) return false;
      const nextMode: SudokuCreateMode =
        draft.mode === 'free' ? 'free' : 'carve';
      const nextFreeSubMode: SudokuFreeSubMode =
        draft.freeSubMode === 'hole' ? 'hole' : 'input';
      setMode(nextMode);
      setFreeSubMode(nextFreeSubMode);
      setBoard(cloneSudokuBoard(draft.board));
      setCarveBaseSolution(
        isValidSudokuGrid(draft.carveBaseSolution)
          ? cloneSudokuBoard(draft.carveBaseSolution)
          : generateCompleteSudokuBoard()
      );
      setFreeGhostBoard(
        isValidSudokuGrid(draft.freeGhostBoard)
          ? cloneSudokuBoard(draft.freeGhostBoard)
          : createEmptySudokuBoard()
      );
      setSelected({ r: 0, c: 0 });
      return true;
    },
    []
  );

  const switchMode = useCallback(
    (nextMode: SudokuCreateMode) => {
      setMode(nextMode);
      onClearError();
      if (nextMode === 'carve') {
        const complete = generateCompleteSudokuBoard();
        setCarveBaseSolution(complete);
        setBoard(carveUniqueHoles(complete, 36));
      } else {
        setFreeSubMode('input');
        setFreeGhostBoard(createEmptySudokuBoard());
        setBoard(createEmptySudokuBoard());
      }
    },
    [onClearError]
  );

  const regenerateCarveBase = useCallback((withAutoHoles: boolean) => {
    const complete = generateCompleteSudokuBoard();
    setCarveBaseSolution(complete);
    if (withAutoHoles) {
      setBoard(carveUniqueHoles(complete, 40));
    } else {
      setBoard(cloneSudokuBoard(complete));
    }
  }, []);

  const duplicates = useMemo(() => findDuplicateCells(board), [board]);
  const validation = useMemo(() => validateUniqueSudoku(board), [board]);

  const handleCarveCellClick = useCallback(
    (r: number, c: number) => {
      setSelected({ r, c });
      setBoard((prev) =>
        updateCellValue(
          prev,
          r,
          c,
          prev[r][c] === 0 ? (carveBaseSolution[r]?.[c] ?? 0) : 0
        )
      );
    },
    [carveBaseSolution]
  );

  const toggleFreeHole = useCallback(
    (targetR?: number, targetC?: number) => {
      if (mode !== 'free') return;
      const r = typeof targetR === 'number' ? targetR : selected.r;
      const c = typeof targetC === 'number' ? targetC : selected.c;
      const currentVal = board[r]?.[c] ?? 0;
      const ghostVal = freeGhostBoard[r]?.[c] ?? 0;

      if (currentVal !== 0) {
        setBoard(updateCellValue(board, r, c, 0));
        setFreeGhostBoard(updateCellValue(freeGhostBoard, r, c, currentVal));
      } else if (ghostVal !== 0) {
        setBoard(updateCellValue(board, r, c, ghostVal));
      }
    },
    [mode, selected, board, freeGhostBoard]
  );

  const handleFreeInput = useCallback(
    (num: number) => {
      if (mode !== 'free') return;
      const { r, c } = selected;
      const currentVal = board[r]?.[c] ?? 0;

      if (num === 0) {
        setBoard(updateCellValue(board, r, c, 0));
        setFreeGhostBoard(updateCellValue(freeGhostBoard, r, c, 0));
        return;
      }

      // 同じ数字を再入力した場合は、その数字を控えに残したまま空白（穴あけ）にする
      const nextBoardVal = currentVal === num ? 0 : num;
      setBoard(updateCellValue(board, r, c, nextBoardVal));
      setFreeGhostBoard(updateCellValue(freeGhostBoard, r, c, num));
    },
    [mode, selected, board, freeGhostBoard]
  );

  const handleCellClick = useCallback(
    (r: number, c: number) => {
      if (mode === 'carve') {
        handleCarveCellClick(r, c);
      } else {
        setSelected({ r, c });
        if (freeSubMode === 'hole') {
          toggleFreeHole(r, c);
        }
      }
    },
    [mode, freeSubMode, handleCarveCellClick, toggleFreeHole]
  );

  const resetFreeBoard = useCallback(() => {
    setFreeSubMode('input');
    setBoard(createEmptySudokuBoard());
    setFreeGhostBoard(createEmptySudokuBoard());
  }, []);

  useEffect(() => {
    if (!isActive) return;

    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const { r, c } = selected;
      if (e.key === 'ArrowUp') {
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
      } else if (mode === 'free') {
        if (e.key >= '1' && e.key <= '9') {
          e.preventDefault();
          handleFreeInput(Number(e.key));
        } else if (
          e.key === 'Backspace' ||
          e.key === 'Delete' ||
          e.key === '0'
        ) {
          e.preventDefault();
          handleFreeInput(0);
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          toggleFreeHole();
        }
      } else if (mode === 'carve') {
        if (
          e.key === ' ' ||
          e.key === 'Enter' ||
          e.key === 'Backspace' ||
          e.key === 'Delete'
        ) {
          e.preventDefault();
          handleCarveCellClick(r, c);
        }
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, selected, mode, handleFreeInput, toggleFreeHole, handleCarveCellClick]);

  return {
    mode,
    freeSubMode,
    board,
    carveBaseSolution,
    freeGhostBoard,
    duplicates,
    validation,
    selected,
    setFreeSubMode,
    switchMode,
    regenerateCarveBase,
    handleCellClick,
    handleFreeInput,
    toggleFreeHole,
    resetFreeBoard,
    initFresh,
    restoreDraft,
  };
}
