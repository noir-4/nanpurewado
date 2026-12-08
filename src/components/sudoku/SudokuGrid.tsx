'use client';

import React from 'react';
import { SUDOKU_DIGITS } from '@/utils/sudokuLogic';

const BOX_INDICES = [0, 1, 2] as const;

export interface SudokuGridProps {
  board: number[][];
  initialBoard?: number[][];
  notes?: number[][][];
  ghostBoard?: number[][];
  duplicates: boolean[][];
  selected: { r: number; c: number } | null;
  onSelectCell: (r: number, c: number) => void;
  ariaLabel?: string;
  showLegend?: boolean;
  afterGrid?: React.ReactNode;
}

/**
 * プレイ画面・作成画面共通の9x9ナンプレ盤面コンポーネント
 * 3x3ブロック（太線2px）× 各ブロック内3x3マス（細線1px）の入れ子グリッドで
 * 画面幅やメモ表示の有無にかかわらず枠線が崩れないように構成している。
 */
export function SudokuGrid({
  board,
  initialBoard,
  notes,
  ghostBoard,
  duplicates,
  selected,
  onSelectCell,
  ariaLabel = 'ナンプレ盤面',
  showLegend = true,
  afterGrid,
}: SudokuGridProps) {
  const selectedVal = selected ? board[selected.r]?.[selected.c] ?? 0 : 0;

  return (
    <div className="flex w-full flex-col items-center">
      <div
        className="grid aspect-square w-full max-w-[432px] grid-cols-3 grid-rows-3 gap-[2px] border-2 border-slate-800 bg-slate-800 select-none dark:border-slate-500 dark:bg-slate-500"
        role="grid"
        aria-label={ariaLabel}
      >
        {BOX_INDICES.map((br) =>
          BOX_INDICES.map((bc) => (
            <div
              key={`box-${br}-${bc}`}
              className="grid h-full w-full min-h-0 min-w-0 grid-cols-3 grid-rows-3 gap-px bg-slate-300 dark:bg-slate-700"
            >
              {BOX_INDICES.map((dr) =>
                BOX_INDICES.map((dc) => {
                  const r = br * 3 + dr;
                  const c = bc * 3 + dc;
                  const val = board[r]?.[c] ?? 0;
                  const isInitial = initialBoard
                    ? (initialBoard[r]?.[c] ?? 0) !== 0
                    : false;
                  const isSelected = selected?.r === r && selected?.c === c;
                  const isSameLine =
                    selected !== null &&
                    (selected.r === r || selected.c === c);
                  const isSameNumber =
                    val !== 0 && selectedVal !== 0 && val === selectedVal;
                  const isDuplicate = duplicates[r]?.[c] ?? false;
                  const cellNotes = notes?.[r]?.[c] ?? [];
                  const ghostVal = ghostBoard?.[r]?.[c] ?? 0;

                  let bgClass = 'bg-white dark:bg-slate-900';
                  if (isSameLine) {
                    bgClass = 'bg-sky-50 dark:bg-sky-950/60';
                  }
                  if (isSameNumber) {
                    bgClass = 'bg-sky-200 dark:bg-sky-900/80';
                  }
                  if (isSelected) {
                    bgClass =
                      'bg-sky-300 ring-2 ring-inset ring-sky-600 z-10 dark:bg-sky-800 dark:ring-sky-400';
                  }

                  let textClass = isInitial
                    ? 'text-slate-900 font-extrabold dark:text-slate-100'
                    : initialBoard
                      ? 'text-sky-700 font-semibold dark:text-sky-300'
                      : 'text-slate-900 font-bold dark:text-slate-100';
                  if (isDuplicate) {
                    textClass = 'text-red-600 font-bold dark:text-red-400';
                  }

                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => onSelectCell(r, c)}
                      className={`relative flex h-full w-full min-h-0 min-w-0 touch-manipulation items-center justify-center overflow-hidden transition-colors focus:outline-none ${bgClass}`}
                      aria-label={`${r + 1}行${c + 1}列 ${
                        val ? `数字${val}` : '空白'
                      }`}
                    >
                      {val !== 0 ? (
                        <span
                          className={`text-lg leading-none sm:text-2xl ${textClass}`}
                        >
                          {val}
                        </span>
                      ) : cellNotes.length > 0 ? (
                        <div className="grid h-full w-full grid-cols-3 grid-rows-3 p-0.5">
                          {SUDOKU_DIGITS.map((n) => (
                            <span
                              key={n}
                              className={`flex items-center justify-center text-[8px] leading-none sm:text-[10px] ${
                                cellNotes.includes(n)
                                  ? n === selectedVal
                                    ? 'font-bold text-sky-700 dark:text-sky-300'
                                    : 'font-medium text-slate-500 dark:text-slate-400'
                                  : 'opacity-0'
                              }`}
                            >
                              {n}
                            </span>
                          ))}
                        </div>
                      ) : ghostVal !== 0 ? (
                        <span className="text-[11px] leading-none font-medium text-slate-400/80 sm:text-xs dark:text-slate-500">
                          {ghostVal}
                        </span>
                      ) : null}
                    </button>
                  );
                })
              )}
            </div>
          ))
        )}
      </div>

      {afterGrid}

      {showLegend && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-xs bg-sky-300 ring-1 ring-sky-600 dark:bg-sky-800 dark:ring-sky-400" />
            選択マス
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-xs bg-sky-200 dark:bg-sky-900/80" />
            同じ数字
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-xs border border-slate-200 bg-sky-50 dark:border-slate-700 dark:bg-sky-950/60" />
            タテ・ヨコ列
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="font-bold text-red-600 dark:text-red-400">赤字</span>
            重複
          </span>
        </div>
      )}
    </div>
  );
}
