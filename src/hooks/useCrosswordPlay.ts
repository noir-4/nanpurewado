'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CrosswordBoardData, CrosswordPuzzle } from '@/types/puzzle';
import {
  assignCrosswordNumbers,
  isCrosswordCleared,
  normalizeKatakanaChar,
} from '@/utils/crosswordLogic';
import { SavedPlayProgress } from '@/lib/playStorage';
import { focusCrosswordBoardInput } from '@/components/crossword/CrosswordInputBox';

function createEmptyInputs(rows: number, cols: number): string[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(''));
}

function findFirstWhiteCell(
  bd: CrosswordBoardData
): { r: number; c: number } | null {
  for (let r = 0; r < bd.rows; r++) {
    for (let c = 0; c < bd.cols; c++) {
      if (!bd.grid[r]?.[c]?.isBlack) {
        return { r, c };
      }
    }
  }
  return null;
}

interface UseCrosswordPlayOptions {
  puzzle: CrosswordPuzzle | null;
  onClear: () => void;
}

export function useCrosswordPlay({
  puzzle,
  onClear,
}: UseCrosswordPlayOptions) {
  const [inputs, setInputs] = useState<string[][]>(() =>
    puzzle ? createEmptyInputs(puzzle.boardData.rows, puzzle.boardData.cols) : []
  );
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(
    () => (puzzle ? findFirstWhiteCell(puzzle.boardData) : null)
  );
  const [direction, setDirection] = useState<'across' | 'down'>('across');
  const [draftText, setDraftText] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const restore = useCallback(
    (
      bd: CrosswordBoardData,
      savedProgress: SavedPlayProgress | null
    ): { elapsedSeconds: number; isCleared: boolean } => {
      setSelected(findFirstWhiteCell(bd));

      if (
        savedProgress &&
        savedProgress.type === 'crossword' &&
        Array.isArray(savedProgress.cwInputs) &&
        savedProgress.cwInputs.length === bd.rows &&
        savedProgress.cwInputs[0]?.length === bd.cols
      ) {
        setInputs(
          savedProgress.cwInputs.map((row) =>
            row.map((ch) => normalizeKatakanaChar(ch))
          )
        );
        return {
          elapsedSeconds: Number(savedProgress.elapsedSeconds ?? 0),
          isCleared: Boolean(savedProgress.isCleared),
        };
      }

      setInputs(createEmptyInputs(bd.rows, bd.cols));
      return { elapsedSeconds: 0, isCleared: false };
    },
    []
  );

  const reset = useCallback((bd: CrosswordBoardData) => {
    setInputs(createEmptyInputs(bd.rows, bd.cols));
    setSelected(findFirstWhiteCell(bd));
    setDraftText('');
  }, []);

  const wordData = useMemo(() => {
    if (!puzzle) return null;
    return assignCrosswordNumbers(puzzle.boardData.grid);
  }, [puzzle]);

  const activeWords = useMemo(() => {
    if (!wordData || !selected) {
      return { acrossWord: undefined, downWord: undefined };
    }
    const { r, c } = selected;
    const acrossWord = wordData.acrossWords.find((w) =>
      w.cells.some((cell) => cell.r === r && cell.c === c)
    );
    const downWord = wordData.downWords.find((w) =>
      w.cells.some((cell) => cell.r === r && cell.c === c)
    );
    return { acrossWord, downWord };
  }, [wordData, selected]);

  const handleCharInput = useCallback(
    (rawText: string) => {
      if (!puzzle || !selected || !wordData) return;
      const bd = puzzle.boardData;

      const chars = Array.from(rawText)
        .map((ch) => normalizeKatakanaChar(ch))
        .filter(Boolean);
      if (chars.length === 0) return;

      const nextInputs = inputs.map((row) => [...row]);
      let currR = selected.r;
      let currC = selected.c;

      const currentWord =
        direction === 'across'
          ? activeWords.acrossWord ?? activeWords.downWord
          : activeWords.downWord ?? activeWords.acrossWord;

      for (const normalized of chars) {
        if (bd.grid[currR]?.[currC]?.isBlack) break;
        nextInputs[currR][currC] = normalized;

        if (currentWord) {
          const idx = currentWord.cells.findIndex(
            (cell) => cell.r === currR && cell.c === currC
          );
          if (idx >= 0 && idx + 1 < currentWord.cells.length) {
            currR = currentWord.cells[idx + 1].r;
            currC = currentWord.cells[idx + 1].c;
          }
        }
      }

      setInputs(nextInputs);
      setSelected({ r: currR, c: currC });

      if (isCrosswordCleared(bd, nextInputs)) {
        onClear();
      }
    },
    [puzzle, selected, wordData, inputs, direction, activeWords, onClear]
  );

  const handleClearCell = useCallback(() => {
    if (!puzzle || !selected) return;
    const { r, c } = selected;
    const nextInputs = inputs.map((row) => [...row]);
    if (nextInputs[r][c] !== '') {
      nextInputs[r][c] = '';
      setInputs(nextInputs);
      return;
    }

    const currentWord =
      direction === 'across'
        ? activeWords.acrossWord ?? activeWords.downWord
        : activeWords.downWord ?? activeWords.acrossWord;
    if (currentWord) {
      const idx = currentWord.cells.findIndex(
        (cell) => cell.r === r && cell.c === c
      );
      if (idx > 0) {
        const prevCell = currentWord.cells[idx - 1];
        nextInputs[prevCell.r][prevCell.c] = '';
        setInputs(nextInputs);
        setSelected(prevCell);
      }
    }
  }, [puzzle, selected, inputs, direction, activeWords]);

  const selectCell = useCallback((r: number, c: number) => {
    setSelected({ r, c });
    setDraftText('');
  }, []);

  const toggleDirection = useCallback(() => {
    setDirection((d) => (d === 'across' ? 'down' : 'across'));
  }, []);

  // キーボード操作（矢印移動・入力フォーカス誘導）
  useEffect(() => {
    if (!puzzle) return;
    const bd = puzzle.boardData;

    function handleGlobalKeyDown(e: KeyboardEvent) {
      if (!selected) return;
      const tag = (e.target as HTMLElement)?.tagName;
      const isInputFocused =
        e.target === inputRef.current || tag === 'INPUT' || tag === 'TEXTAREA';

      if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight'
      ) {
        e.preventDefault();
        const dr = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
        const dc = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
        let nr = selected.r;
        let nc = selected.c;
        for (let step = 0; step < Math.max(bd.rows, bd.cols); step++) {
          nr = (nr + dr + bd.rows) % bd.rows;
          nc = (nc + dc + bd.cols) % bd.cols;
          if (!bd.grid[nr][nc].isBlack) {
            setSelected({ r: nr, c: nc });
            setDraftText('');
            break;
          }
        }
        return;
      }

      if (!isInputFocused) {
        if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          handleClearCell();
        } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          focusCrosswordBoardInput(inputRef.current, {
            r: selected.r,
            c: selected.c,
            rows: bd.rows,
            cols: bd.cols,
          });
        }
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [puzzle, selected, handleClearCell]);

  return {
    inputs,
    selected,
    direction,
    draftText,
    wordData,
    activeWords,
    inputRef,
    setDirection,
    setDraftText,
    selectCell,
    toggleDirection,
    handleCharInput,
    handleClearCell,
    restore,
    reset,
  };
}
