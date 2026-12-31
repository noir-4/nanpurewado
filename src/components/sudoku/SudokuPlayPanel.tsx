'use client';

import React, { useMemo } from 'react';
import { SudokuGrid } from '@/components/sudoku/SudokuGrid';
import { SUDOKU_DIGITS } from '@/utils/sudokuLogic';
import { Eraser, Lightbulb, NotebookPen, PenLine, Undo2 } from 'lucide-react';

export interface SudokuPlayPanelProps {
  board: number[][];
  initialBoard: number[][];
  notes: number[][][];
  duplicates: boolean[][];
  selected: { r: number; c: number } | null;
  isNoteMode: boolean;
  canUndo: boolean;
  canHint: boolean;
  hintsRemaining: number;
  hintLimit: number;
  onSelectCell: (r: number, c: number) => void;
  onToggleNoteMode: (noteMode: boolean) => void;
  onInputNumber: (num: number) => void;
  onUndo: () => void;
  onHint: () => void;
}

interface SudokuToolBarProps {
  isNoteMode: boolean;
  canUndo: boolean;
  canHint: boolean;
  hintsRemaining: number;
  hintLimit: number;
  buttonHeightClass?: string;
  onToggleNoteMode: (noteMode: boolean) => void;
  onErase: () => void;
  onUndo: () => void;
  onHint: () => void;
}

function SudokuToolBar({
  isNoteMode,
  canUndo,
  canHint,
  hintsRemaining,
  hintLimit,
  buttonHeightClass = 'h-11',
  onToggleNoteMode,
  onErase,
  onUndo,
  onHint,
}: SudokuToolBarProps) {
  return (
    <div
      role="toolbar"
      aria-label="入力ツール"
      className="grid grid-cols-5 gap-1.5 sm:gap-2"
    >
      <button
        type="button"
        onClick={() => onToggleNoteMode(false)}
        aria-label="文字入力（本番数字入力）"
        aria-pressed={!isNoteMode}
        title="本番数字入力"
        className={`flex ${buttonHeightClass} touch-manipulation items-center justify-center rounded-lg border transition active:scale-95 ${
          !isNoteMode
            ? 'border-sky-600 bg-sky-600 text-white'
            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100'
        }`}
      >
        <PenLine className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => onToggleNoteMode(true)}
        aria-label="メモ入力（候補メモ）"
        aria-pressed={isNoteMode}
        title="候補メモ入力"
        className={`flex ${buttonHeightClass} touch-manipulation items-center justify-center rounded-lg border transition active:scale-95 ${
          isNoteMode
            ? 'border-amber-500 bg-amber-500 text-white'
            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100'
        }`}
      >
        <NotebookPen className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onErase}
        aria-label="消しゴム（選択マスの数字・メモを消去）"
        title="選択マスの数字・メモを消去"
        className={`flex ${buttonHeightClass} touch-manipulation items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100`}
      >
        <Eraser className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        disabled={!canUndo}
        onClick={onUndo}
        aria-label="1手戻す"
        title="1手戻す（Ctrl+Z）"
        className={`flex ${buttonHeightClass} touch-manipulation items-center justify-center rounded-lg border transition ${
          canUndo
            ? 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100'
            : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600'
        }`}
      >
        <Undo2 className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        disabled={!canHint}
        onClick={onHint}
        aria-label={
          hintsRemaining > 0
            ? `ヒント（1マスだけ答えを開く・残り${hintsRemaining}回）`
            : `ヒント（上限の${hintLimit}回に達しました）`
        }
        title={
          hintsRemaining > 0
            ? `ヒント：1マスだけ答えを開く（残り${hintsRemaining}/${hintLimit}回）`
            : `ヒントは1問につき${hintLimit}回までです`
        }
        className={`flex ${buttonHeightClass} touch-manipulation items-center justify-center gap-0.5 rounded-lg border transition sm:gap-1 ${
          canHint
            ? 'border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100 hover:text-amber-700 active:scale-95 dark:border-amber-900/70 dark:bg-amber-950/50 dark:text-amber-400 dark:hover:bg-amber-950'
            : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600'
        }`}
      >
        <Lightbulb className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
        <span className="text-[11px] leading-none font-bold tabular-nums sm:text-xs">
          {hintsRemaining}/{hintLimit}
        </span>
      </button>
    </div>
  );
}

interface SudokuDigitPadProps {
  layout: 'row' | 'grid';
  isNoteMode: boolean;
  placedCounts: number[];
  onInputNumber: (num: number) => void;
}

function SudokuDigitPad({
  layout,
  isNoteMode,
  placedCounts,
  onInputNumber,
}: SudokuDigitPadProps) {
  const isRow = layout === 'row';

  return (
    <div
      role="group"
      aria-label="数字入力パッド"
      className={
        isRow
          ? 'grid grid-cols-9 gap-1 sm:gap-1.5'
          : 'grid flex-1 grid-cols-3 grid-rows-3 gap-3'
      }
    >
      {SUDOKU_DIGITS.map((num) => {
        const remaining = Math.max(0, 9 - placedCounts[num]);
        const isComplete = remaining === 0;

        const colorClass = isNoteMode
          ? 'border-amber-200 bg-amber-50/70 text-amber-900 hover:bg-amber-100 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-900/60'
          : isComplete
            ? 'border-slate-100 bg-slate-50/60 text-slate-400 hover:border-sky-200 hover:bg-sky-50 hover:text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-600 dark:hover:border-sky-700 dark:hover:bg-sky-950/60 dark:hover:text-slate-300'
            : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-sky-300 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-500 dark:hover:bg-sky-950/60';

        return (
          <button
            key={num}
            type="button"
            onClick={() => onInputNumber(num)}
            aria-label={`${num}を入力（残り${remaining}個）`}
            className={`flex touch-manipulation flex-col items-center justify-center rounded-lg border transition active:scale-95 ${
              isRow ? 'py-2 sm:rounded-xl sm:py-2.5' : 'h-full rounded-xl py-3'
            } ${colorClass}`}
          >
            <span
              className={
                isRow
                  ? 'text-xl leading-none font-bold sm:text-2xl'
                  : 'text-3xl leading-none font-bold'
              }
            >
              {num}
            </span>
            <span
              className={
                isRow
                  ? 'mt-1 text-[9px] leading-none text-slate-400 sm:text-[10px]'
                  : 'mt-1.5 text-xs text-slate-400'
              }
            >
              {isRow ? remaining : `残り ${remaining}`}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function SudokuPlayPanel({
  board,
  initialBoard,
  notes,
  duplicates,
  selected,
  isNoteMode,
  canUndo,
  canHint,
  hintsRemaining,
  hintLimit,
  onSelectCell,
  onToggleNoteMode,
  onInputNumber,
  onUndo,
  onHint,
}: SudokuPlayPanelProps) {
  const placedCounts = useMemo(() => {
    const counts = Array<number>(10).fill(0);
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const val = board[r]?.[c] ?? 0;
        if (val >= 1 && val <= 9) {
          counts[val]++;
        }
      }
    }
    return counts;
  }, [board]);

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 9x9 盤面（スマホ・タブレット時は盤面直下に1列入力UIを表示） */}
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-3 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
        <SudokuGrid
          board={board}
          initialBoard={initialBoard}
          notes={notes}
          duplicates={duplicates}
          selected={selected}
          onSelectCell={onSelectCell}
          ariaLabel="ナンプレ盤面"
          showLegend={true}
          afterGrid={
            <div className="mt-3 w-full max-w-[432px] space-y-2 lg:hidden">
              <SudokuToolBar
                isNoteMode={isNoteMode}
                canUndo={canUndo}
                canHint={canHint}
                hintsRemaining={hintsRemaining}
                hintLimit={hintLimit}
                onToggleNoteMode={onToggleNoteMode}
                onErase={() => onInputNumber(0)}
                onUndo={onUndo}
                onHint={onHint}
              />
              <SudokuDigitPad
                layout="row"
                isNoteMode={isNoteMode}
                placedCounts={placedCounts}
                onInputNumber={onInputNumber}
              />
            </div>
          }
        />
      </div>

      {/* 操作パネル（PC用アイコンツールバー & 数字パッド） */}
      <div className="hidden flex-col rounded-xl border border-slate-200 bg-white px-6 py-[15px] lg:col-span-5 lg:flex dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-1 flex-col gap-3">
          <SudokuToolBar
            isNoteMode={isNoteMode}
            canUndo={canUndo}
            canHint={canHint}
            hintsRemaining={hintsRemaining}
            hintLimit={hintLimit}
            buttonHeightClass="h-14"
            onToggleNoteMode={onToggleNoteMode}
            onErase={() => onInputNumber(0)}
            onUndo={onUndo}
            onHint={onHint}
          />
          <SudokuDigitPad
            layout="grid"
            isNoteMode={isNoteMode}
            placedCounts={placedCounts}
            onInputNumber={onInputNumber}
          />
        </div>
      </div>
    </section>
  );
}
