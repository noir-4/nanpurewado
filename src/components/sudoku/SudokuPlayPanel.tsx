'use client';

import React, { useMemo } from 'react';
import { SudokuGrid } from '@/components/sudoku/SudokuGrid';
import { Eraser, NotebookPen, PenLine } from 'lucide-react';

const SUDOKU_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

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
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:p-6 lg:col-span-7">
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
              {/* ツール列（アイコンのみ：文字入力・メモ入力・消しゴム） */}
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
                  className={`flex h-11 items-center justify-center rounded-xl border transition active:scale-95 ${
                    !isNoteMode
                      ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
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
                  className={`flex h-11 items-center justify-center rounded-xl border transition active:scale-95 ${
                    isNoteMode
                      ? 'border-amber-500 bg-amber-500 text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <NotebookPen className="h-5 w-5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onInputNumber(0)}
                  aria-label="消しゴム（選択マスの数字・メモを消去）"
                  title="選択マスの数字・メモを消去"
                  className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95"
                >
                  <Eraser className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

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
                      className={`flex flex-col items-center justify-center rounded-lg border py-2 transition active:scale-95 sm:rounded-xl sm:py-2.5 ${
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

      {/* 操作パネル（PC用入力モード切替 & 数字パッド + 共通クリア条件） */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:col-span-5">
        <div className="hidden space-y-5 lg:block">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              入力モード切り替え
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              キーボード（1〜9、矢印キー、BackSpace、Mキー）でも操作できます
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1.5">
              <button
                type="button"
                onClick={() => onToggleNoteMode(false)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition sm:text-sm ${
                  !isNoteMode
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <PenLine className="h-4 w-4" />
                <span>本番数字入力</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleNoteMode(true)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition sm:text-sm ${
                  isNoteMode
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <NotebookPen className="h-4 w-4" />
                <span>候補メモ入力</span>
              </button>
            </div>
          </div>

          {/* 数字パッド 1〜9 */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                数字パッド（{isNoteMode ? 'メモ仮置き' : '本番入力'}）
              </span>
              <span className="text-[11px] text-slate-400">
                選択位置:{' '}
                {selected
                  ? `${selected.r + 1}行 ${selected.c + 1}列`
                  : '未選択'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {SUDOKU_DIGITS.map((num) => {
                const remaining = Math.max(0, 9 - placedCounts[num]);

                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => onInputNumber(num)}
                    className={`flex flex-col items-center justify-center rounded-xl border py-3 transition active:scale-95 ${
                      isNoteMode
                        ? 'border-amber-200 bg-amber-50/60 text-amber-900 hover:bg-amber-100'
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

            <button
              type="button"
              onClick={() => onInputNumber(0)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-100 sm:text-sm"
            >
              <Eraser className="h-4 w-4 text-slate-500" />
              <span>選択マスの数字・メモを消去</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600 lg:mt-6">
          <strong className="font-bold text-slate-800">クリア条件：</strong>
          全81マスを1〜9で埋め、タテ・ヨコ・3×3ブロックの重複（赤字）が0件になった瞬間にクリアとなります！
        </div>
      </div>
    </section>
  );
}
