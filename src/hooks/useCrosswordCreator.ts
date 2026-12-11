'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CrosswordBoardData,
  CrosswordCell,
  CrosswordClue,
} from '@/types/puzzle';
import {
  assignCrosswordNumbers,
  createEmptyCrosswordGrid,
  findIsolatedWhiteCells,
  normalizeKatakanaChar,
  syncCluesWithWords,
  validateCrosswordCreation,
} from '@/utils/crosswordLogic';
import type { SavedCrosswordDraft } from '@/lib/playStorage';

const SAMPLE_CROSSWORD_GRID: CrosswordCell[][] = [
  [
    { isBlack: false, char: 'サ' },
    { isBlack: false, char: 'ソ' },
    { isBlack: false, char: 'リ' },
    { isBlack: true, char: '' },
  ],
  [
    { isBlack: false, char: 'カ' },
    { isBlack: true, char: '' },
    { isBlack: false, char: 'ス' },
    { isBlack: false, char: 'シ' },
  ],
  [
    { isBlack: false, char: 'ナ' },
    { isBlack: false, char: 'ツ' },
    { isBlack: true, char: '' },
    { isBlack: false, char: 'カ' },
  ],
  [
    { isBlack: true, char: '' },
    { isBlack: false, char: 'キ' },
    { isBlack: false, char: 'リ' },
    { isBlack: true, char: '' },
  ],
];

const SAMPLE_ACROSS_CLUES: CrosswordClue[] = [
  { number: 1, text: '尾に毒針を持つ砂漠の生き物' },
  { number: 3, text: '酢飯に魚介をのせた和食' },
  { number: 5, text: '海水浴や花火が楽しい季節' },
  { number: 7, text: '朝に視界が白くかすむ現象' },
];

const SAMPLE_DOWN_CLUE_MAP: Record<number, string> = {
  1: '海や川を泳ぐ生き物',
  2: 'どんぐりが好きな小動物',
  4: '奈良公園にいるツノのある動物',
  6: '夜空に輝く天体',
};

export function useCrosswordCreator() {
  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(4);
  const [rawGrid, setRawGrid] = useState<CrosswordCell[][]>(() =>
    createEmptyCrosswordGrid(4, 4)
  );
  const [selected, setSelected] = useState<{ r: number; c: number }>({
    r: 0,
    c: 0,
  });
  const [toolMode, setToolMode] = useState<'char' | 'black'>('char');
  const [direction, setDirection] = useState<'across' | 'down'>('across');
  const [draftText, setDraftText] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [acrossClues, setAcrossClues] = useState<CrosswordClue[]>([]);
  const [downClues, setDownClues] = useState<CrosswordClue[]>([]);

  const resize = useCallback((newRows: number, newCols: number) => {
    const clampedR = Math.max(3, Math.min(15, newRows));
    const clampedC = Math.max(3, Math.min(15, newCols));
    setRows(clampedR);
    setCols(clampedC);

    setRawGrid((prev) => {
      const next = createEmptyCrosswordGrid(clampedR, clampedC);
      for (let r = 0; r < clampedR; r++) {
        for (let c = 0; c < clampedC; c++) {
          if (prev[r]?.[c]) {
            next[r][c] = { ...prev[r][c] };
          }
        }
      }
      return next;
    });

    setSelected((prev) => ({
      r: Math.min(prev.r, clampedR - 1),
      c: Math.min(prev.c, clampedC - 1),
    }));
  }, []);

  const numbered = useMemo(() => assignCrosswordNumbers(rawGrid), [rawGrid]);

  const isolatedSet = useMemo(() => {
    const isolated = findIsolatedWhiteCells(numbered.grid);
    return new Set(isolated.map((pos) => `${pos.r}-${pos.c}`));
  }, [numbered]);

  useEffect(() => {
    setAcrossClues((prev) => syncCluesWithWords(prev, numbered.acrossWords));
    setDownClues((prev) => syncCluesWithWords(prev, numbered.downWords));
  }, [numbered]);

  const validation = useMemo(() => {
    const boardData: CrosswordBoardData = {
      rows,
      cols,
      grid: numbered.grid,
      clues: {
        across: acrossClues,
        down: downClues,
      },
    };
    return validateCrosswordCreation(boardData);
  }, [rows, cols, numbered, acrossClues, downClues]);

  const toggleBlack = useCallback((r: number, c: number) => {
    setRawGrid((prev) => {
      const next = prev.map((row) => row.map((cell) => ({ ...cell })));
      const nowBlack = !next[r][c].isBlack;
      next[r][c].isBlack = nowBlack;
      if (nowBlack) {
        next[r][c].char = '';
      }
      return next;
    });
  }, []);

  const setCellChar = useCallback((r: number, c: number, rawInput: string) => {
    const normalized = normalizeKatakanaChar(rawInput);
    setRawGrid((prev) => {
      const next = prev.map((row) => row.map((cell) => ({ ...cell })));
      next[r][c].isBlack = false;
      next[r][c].char = normalized;
      return next;
    });
  }, []);

  const commitChars = useCallback(
    (rawText: string) => {
      const chars = Array.from(rawText)
        .map((ch) => normalizeKatakanaChar(ch))
        .filter(Boolean);
      if (chars.length === 0) return;

      let currR = selected.r;
      let currC = selected.c;
      const nextGrid = rawGrid.map((row) => row.map((cell) => ({ ...cell })));

      for (const ch of chars) {
        if (nextGrid[currR]?.[currC]?.isBlack) break;
        nextGrid[currR][currC].char = ch;

        if (direction === 'across') {
          if (currC + 1 < cols && !nextGrid[currR][currC + 1].isBlack) {
            currC += 1;
          }
        } else {
          if (currR + 1 < rows && !nextGrid[currR + 1][currC].isBlack) {
            currR += 1;
          }
        }
      }

      setRawGrid(nextGrid);
      setSelected({ r: currR, c: currC });
    },
    [selected, rawGrid, direction, cols, rows]
  );

  const backspaceEmpty = useCallback(() => {
    const { r, c } = selected;
    if (rawGrid[r]?.[c]?.char) {
      setCellChar(r, c, '');
      return;
    }

    let prevR = r;
    let prevC = c;
    if (direction === 'across' && c > 0 && !rawGrid[r][c - 1].isBlack) {
      prevC = c - 1;
    } else if (direction === 'down' && r > 0 && !rawGrid[r - 1][c].isBlack) {
      prevR = r - 1;
    }

    if (prevR !== r || prevC !== c) {
      setCellChar(prevR, prevC, '');
      setSelected({ r: prevR, c: prevC });
    }
  }, [selected, rawGrid, direction, setCellChar]);

  const handleArrowKey = useCallback(
    (dir: 'up' | 'down' | 'left' | 'right') => {
      setSelected((p) => {
        if (dir === 'up') return { r: (p.r + rows - 1) % rows, c: p.c };
        if (dir === 'down') return { r: (p.r + 1) % rows, c: p.c };
        if (dir === 'left') return { r: p.r, c: (p.c + cols - 1) % cols };
        return { r: p.r, c: (p.c + 1) % cols };
      });
      setDraftText('');
    },
    [rows, cols]
  );

  const loadTemplate = useCallback(() => {
    setRows(4);
    setCols(4);
    const clonedGrid = SAMPLE_CROSSWORD_GRID.map((row) =>
      row.map((cell) => ({ ...cell }))
    );
    setRawGrid(clonedGrid);
    const numberedSample = assignCrosswordNumbers(clonedGrid);
    setAcrossClues(SAMPLE_ACROSS_CLUES.map((c) => ({ ...c })));
    setDownClues(
      numberedSample.downWords.map((w) => ({
        number: w.number,
        text: SAMPLE_DOWN_CLUE_MAP[w.number] ?? '',
      }))
    );
  }, []);

  const toggleDirection = useCallback(() => {
    setDirection((d) => (d === 'across' ? 'down' : 'across'));
  }, []);

  const selectCell = useCallback((r: number, c: number) => {
    setSelected({ r, c });
  }, []);

  const updateAcrossClue = useCallback((number: number, text: string) => {
    setAcrossClues((prev) =>
      prev.map((c) => (c.number === number ? { ...c, text } : c))
    );
  }, []);

  const updateDownClue = useCallback((number: number, text: string) => {
    setDownClues((prev) =>
      prev.map((c) => (c.number === number ? { ...c, text } : c))
    );
  }, []);

  const buildBoardData = useCallback((): CrosswordBoardData => {
    return {
      rows,
      cols,
      grid: numbered.grid,
      clues: {
        across: acrossClues.map((c) => ({ ...c, text: c.text.trim() })),
        down: downClues.map((c) => ({ ...c, text: c.text.trim() })),
      },
    };
  }, [rows, cols, numbered.grid, acrossClues, downClues]);

  const restoreDraft = useCallback((draft: SavedCrosswordDraft): boolean => {
    if (
      typeof draft.rows !== 'number' ||
      typeof draft.cols !== 'number' ||
      !Array.isArray(draft.rawGrid) ||
      draft.rawGrid.length !== draft.rows ||
      draft.rawGrid[0]?.length !== draft.cols
    ) {
      return false;
    }
    const clampedR = Math.max(3, Math.min(15, draft.rows));
    const clampedC = Math.max(3, Math.min(15, draft.cols));
    const restoredGrid: CrosswordCell[][] = draft.rawGrid
      .slice(0, clampedR)
      .map((row) =>
        row.slice(0, clampedC).map((cell) => ({
          isBlack: Boolean(cell?.isBlack),
          char: cell?.isBlack ? '' : normalizeKatakanaChar(cell?.char ?? ''),
        }))
      );
    setRows(clampedR);
    setCols(clampedC);
    setRawGrid(restoredGrid);
    setSelected({ r: 0, c: 0 });
    setDraftText('');
    setAcrossClues(
      Array.isArray(draft.acrossClues)
        ? draft.acrossClues.map((c) => ({
            number: Number(c.number),
            text: String(c.text ?? ''),
          }))
        : []
    );
    setDownClues(
      Array.isArray(draft.downClues)
        ? draft.downClues.map((c) => ({
            number: Number(c.number),
            text: String(c.text ?? ''),
          }))
        : []
    );
    return true;
  }, []);

  const resetDraft = useCallback(() => {
    setRows(4);
    setCols(4);
    setRawGrid(createEmptyCrosswordGrid(4, 4));
    setSelected({ r: 0, c: 0 });
    setToolMode('char');
    setDirection('across');
    setDraftText('');
    setAcrossClues([]);
    setDownClues([]);
  }, []);

  return {
    rows,
    cols,
    rawGrid,
    numbered,
    isolatedSet,
    selected,
    toolMode,
    direction,
    draftText,
    acrossClues,
    downClues,
    validation,
    inputRef,
    setToolMode,
    setDraftText,
    resize,
    loadTemplate,
    toggleDirection,
    selectCell,
    toggleBlack,
    commitChars,
    backspaceEmpty,
    handleArrowKey,
    updateAcrossClue,
    updateDownClue,
    buildBoardData,
    restoreDraft,
    resetDraft,
  };
}
