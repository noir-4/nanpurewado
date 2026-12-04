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

interface UseSudokuCreatorOptions {
  isActive: boolean;
  onClearError: () => void;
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

  useEffect(() => {
    const complete = generateCompleteSudokuBoard();
    setCarveBaseSolution(complete);
    setBoard(carveUniqueHoles(complete, 36));
  }, []);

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
      setBoard((prev) => {
        const next = cloneSudokuBoard(prev);
        next[r][c] = next[r][c] === 0 ? (carveBaseSolution[r]?.[c] ?? 0) : 0;
        return next;
      });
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
        const nextBoard = cloneSudokuBoard(board);
        nextBoard[r][c] = 0;
        const nextGhost = cloneSudokuBoard(freeGhostBoard);
        nextGhost[r][c] = currentVal;
        setBoard(nextBoard);
        setFreeGhostBoard(nextGhost);
      } else if (ghostVal !== 0) {
        const nextBoard = cloneSudokuBoard(board);
        nextBoard[r][c] = ghostVal;
        setBoard(nextBoard);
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
        const nextBoard = cloneSudokuBoard(board);
        nextBoard[r][c] = 0;
        const nextGhost = cloneSudokuBoard(freeGhostBoard);
        nextGhost[r][c] = 0;
        setBoard(nextBoard);
        setFreeGhostBoard(nextGhost);
        return;
      }

      if (currentVal === num) {
        // 同じ数字を再入力した場合は、その数字を控えに残したまま空白（穴あけ）にする
        const nextBoard = cloneSudokuBoard(board);
        nextBoard[r][c] = 0;
        const nextGhost = cloneSudokuBoard(freeGhostBoard);
        nextGhost[r][c] = num;
        setBoard(nextBoard);
        setFreeGhostBoard(nextGhost);
        return;
      }

      const nextBoard = cloneSudokuBoard(board);
      nextBoard[r][c] = num;
      const nextGhost = cloneSudokuBoard(freeGhostBoard);
      nextGhost[r][c] = num;
      setBoard(nextBoard);
      setFreeGhostBoard(nextGhost);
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
  };
}
