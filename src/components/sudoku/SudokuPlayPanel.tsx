'use client';

import React, { useMemo } from 'react';
import { SudokuGrid } from '@/components/sudoku/SudokuGrid';
import { SUDOKU_DIGITS } from '@/utils/sudokuLogic';
import { Eraser, NotebookPen, PenLine } from 'lucide-react';

export interface SudokuPlayPanelProps {
  board: number[][];
  initialBoard: number[][];
  notes: number[][][];
  duplicates: boolean[][];
  selected: { r: number; c: number } | null;
  isNoteMode: boolean;
  onSelectCell: (r: number, c: number) => void;
  onToggleNoteMode: (noteMode: boolean) => void;
  onInputNumber: (num: number) => void;
}

interface SudokuToolBarProps {
  isNoteMode: boolean;
  onToggleNoteMode: (noteMode: boolean) => void;
  onErase: () => void;
}

function SudokuToolBar({
  isNoteMode,
  onToggleNoteMode,
  onErase,
}: SudokuToolBarProps) {
  return (
    <div
      role="toolbar"
      aria-label="入力ツール"
      className="grid grid-cols-3 gap-2"
    >
      <button
        type="button"
        onClick={() => onToggleNoteMode(false)}
        aria-label="文字入力（本番数字入力）"
        aria-pressed={!isNoteMode}
        title="本番数字入力"
        className={`flex h-11 touch-manipulation items-center justify-center rounded-lg border transition active:scale-95 ${
          !isNoteMode
            ? 'border-sky-600 bg-sky-600 text-white'
            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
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
        className={`flex h-11 touch-manipulation items-center justify-center rounded-lg border transition active:scale-95 ${
          isNoteMode
            ? 'border-amber-500 bg-amber-500 text-white'
            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`}
      >
        <NotebookPen className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onErase}
        aria-label="消しゴム（選択マスの数字・メモを消去）"
        title="選択マスの数字・メモを消去"
        className="flex h-11 touch-manipulation items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95"
      >
        <Eraser className="h-5 w-5" aria-hidden="true" />
      </button>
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
  onSelectCell,
  onToggleNoteMode,
  onInputNumber,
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
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-3 sm:p-6 lg:col-span-7">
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
                onToggleNoteMode={onToggleNoteMode}
                onErase={() => onInputNumber(0)}
              />

              {/* 数字パッド 1〜9（横一列） */}
              <div
                role="group"
                aria-label="数字入力パッド"
                className="grid grid-cols-9 gap-1 sm:gap-1.5"
              >
                {SUDOKU_DIGITS.map((num) => {
                  const remaining = Math.max(0, 9 - placedCounts[num]);
                  const isComplete = remaining === 0;

                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => onInputNumber(num)}
                      aria-label={`${num}を入力（残り${remaining}個）`}
                      className={`flex touch-manipulation flex-col items-center justify-center rounded-lg border py-2 transition active:scale-95 sm:rounded-xl sm:py-2.5 ${
                        isNoteMode
                          ? 'border-amber-200 bg-amber-50/70 text-amber-900 hover:bg-amber-100'
                          : isComplete
                            ? 'border-slate-100 bg-slate-50/60 text-slate-400 hover:border-sky-200 hover:bg-sky-50 hover:text-slate-700'
                            : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-sky-300 hover:bg-sky-50'
                      }`}
                    >
                      <span className="text-lg leading-none font-bold sm:text-xl">
                        {num}
                      </span>
                      <span className="mt-1 text-[9px] leading-none text-slate-400 sm:text-[10px]">
                        {remaining}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          }
        />
      </div>

      {/* 操作パネル（PC用アイコンツールバー & 数字パッド + 共通クリア条件） */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 sm:p-6 lg:col-span-5">
        <div className="hidden space-y-4 lg:block">
          <SudokuToolBar
            isNoteMode={isNoteMode}
            onToggleNoteMode={onToggleNoteMode}
            onErase={() => onInputNumber(0)}
          />

          {/* 数字パッド 1〜9 */}
          <div
            role="group"
            aria-label="数字入力パッド"
            className="grid grid-cols-3 gap-2.5"
          >
            {SUDOKU_DIGITS.map((num) => {
              const remaining = Math.max(0, 9 - placedCounts[num]);
              const isComplete = remaining === 0;

              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => onInputNumber(num)}
                  aria-label={`${num}を入力（残り${remaining}個）`}
                  className={`flex flex-col items-center justify-center rounded-lg border py-3 transition active:scale-95 ${
                    isNoteMode
                      ? 'border-amber-200 bg-amber-50/60 text-amber-900 hover:bg-amber-100'
                      : isComplete
                        ? 'border-slate-100 bg-slate-50/60 text-slate-400 hover:border-sky-200 hover:bg-sky-50 hover:text-slate-700'
                        : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-sky-300 hover:bg-sky-50'
                  }`}
                >
                  <span className="text-xl font-bold">{num}</span>
                  <span className="text-[10px] text-slate-400">
                    残り {remaining}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 lg:mt-6">
          全マスを重複なく埋めるとクリアです。
        </div>
      </div>
    </section>
  );
}
