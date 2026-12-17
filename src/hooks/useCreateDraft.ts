'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { PuzzleType } from '@/types/puzzle';
import {
  clearCreateDraft,
  loadCreateDraft,
  saveCreateDraft,
  type SavedCreateDraft,
  type SavedCrosswordDraft,
  type SavedSudokuDraft,
} from '@/lib/playStorage';
import { usePageLeaveEffect } from '@/hooks/usePageLeaveEffect';

interface UseCreateDraftOptions {
  puzzleType: PuzzleType;
  title: string;
  author: string;
  sudokuDraft: SavedSudokuDraft;
  crosswordDraft: SavedCrosswordDraft;
  onRestoreMeta: (meta: {
    puzzleType?: PuzzleType;
    title?: string;
    author?: string;
  }) => void;
  onRestoreSudoku: (draft: SavedSudokuDraft) => boolean;
  onInitFreshSudoku: () => void;
  onRestoreCrossword: (draft: SavedCrosswordDraft) => boolean;
  onResetAll: () => void;
}

/**
 * パズル作成画面の下書き自動保存・初回復元・破棄をまとめて管理するフック。
 */
export function useCreateDraft({
  puzzleType,
  title,
  author,
  sudokuDraft,
  crosswordDraft,
  onRestoreMeta,
  onRestoreSudoku,
  onInitFreshSudoku,
  onRestoreCrossword,
  onResetAll,
}: UseCreateDraftOptions) {
  const [isReady, setIsReady] = useState(false);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const latestDraftRef = useRef<SavedCreateDraft | null>(null);
  const hasInitializedAutoSaveRef = useRef(false);

  const onRestoreMetaRef = useRef(onRestoreMeta);
  useEffect(() => {
    onRestoreMetaRef.current = onRestoreMeta;
  }, [onRestoreMeta]);

  // 初回マウント時に下書きを復元（未保存なら新規ナンプレ盤面を生成）
  useEffect(() => {
    const saved = loadCreateDraft();
    if (saved) {
      onRestoreMetaRef.current({
        puzzleType:
          saved.puzzleType === 'crossword' || saved.puzzleType === 'sudoku'
            ? saved.puzzleType
            : undefined,
        title: typeof saved.title === 'string' ? saved.title : undefined,
        author: typeof saved.author === 'string' ? saved.author : undefined,
      });
      const restoredSudoku = saved.sudoku
        ? onRestoreSudoku(saved.sudoku)
        : false;
      if (!restoredSudoku) {
        onInitFreshSudoku();
      }
      if (saved.crossword) {
        onRestoreCrossword(saved.crossword);
      }
      setDraftNotice('前回の作成途中の下書きを復元しました。');
    } else {
      onInitFreshSudoku();
    }
    setIsReady(true);
  }, [onInitFreshSudoku, onRestoreSudoku, onRestoreCrossword]);

  // 作成中の状態を自動保存（初回初期化直後は保存せず、編集後から400msデバウンス）
  useEffect(() => {
    if (!isReady) return;
    if (!hasInitializedAutoSaveRef.current) {
      hasInitializedAutoSaveRef.current = true;
      return;
    }

    const draft: SavedCreateDraft = {
      puzzleType,
      title,
      author,
      sudoku: sudokuDraft,
      crossword: crosswordDraft,
      savedAt: new Date().toISOString(),
    };
    latestDraftRef.current = draft;

    const timer = window.setTimeout(() => {
      saveCreateDraft(draft);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [
    isReady,
    puzzleType,
    title,
    author,
    sudokuDraft.mode,
    sudokuDraft.freeSubMode,
    sudokuDraft.board,
    sudokuDraft.carveBaseSolution,
    sudokuDraft.freeGhostBoard,
    crosswordDraft.rows,
    crosswordDraft.cols,
    crosswordDraft.rawGrid,
    crosswordDraft.acrossClues,
    crosswordDraft.downClues,
  ]);

  const flushDraft = useCallback(() => {
    if (latestDraftRef.current) {
      saveCreateDraft(latestDraftRef.current);
    }
  }, []);

  usePageLeaveEffect(flushDraft, isReady);

  const clearAfterPublish = useCallback(() => {
    latestDraftRef.current = null;
    hasInitializedAutoSaveRef.current = false;
    clearCreateDraft();
  }, []);

  const discardDraft = useCallback(() => {
    const confirmed = window.confirm(
      '作成中の下書きを消去して初期状態に戻しますか？'
    );
    if (!confirmed) return;
    clearCreateDraft();
    latestDraftRef.current = null;
    hasInitializedAutoSaveRef.current = false;
    setDraftNotice(null);
    onResetAll();
  }, [onResetAll]);

  return {
    draftNotice,
    dismissDraftNotice: () => setDraftNotice(null),
    clearAfterPublish,
    discardDraft,
  };
}
