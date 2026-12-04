'use client';

import React from 'react';
import { SudokuGrid } from '@/components/sudoku/SudokuGrid';
import { SudokuValidationResult } from '@/utils/sudokuLogic';
import {
  AlertCircle,
  CheckCircle2,
  Eraser,
  PenLine,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  SquareDashed,
  Wand2,
} from 'lucide-react';

const SUDOKU_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export type SudokuCreateMode = 'carve' | 'free';
export type SudokuFreeSubMode = 'input' | 'hole';

export interface SudokuCreatorProps {
  mode: SudokuCreateMode;
  freeSubMode: SudokuFreeSubMode;
  board: number[][];
  carveBaseSolution: number[][];
  freeGhostBoard: number[][];
  duplicates: boolean[][];
  validation: SudokuValidationResult;
  selected: { r: number; c: number };
  submitError: string | null;
  isSubmitting: boolean;
  onSwitchMode: (mode: SudokuCreateMode) => void;
  onSetFreeSubMode: (subMode: SudokuFreeSubMode) => void;
  onCellClick: (r: number, c: number) => void;
  onRegenerateCarveBase: (withAutoHoles: boolean) => void;
  onFreeInput: (num: number) => void;
  onToggleFreeHole: () => void;
  onResetFreeBoard: () => void;
  onPublish: (e: React.FormEvent) => void;
}

export function SudokuCreator({
  mode,
  freeSubMode,
  board,
  carveBaseSolution,
  freeGhostBoard,
  duplicates,
  validation,
  selected,
  submitError,
  isSubmitting,
  onSwitchMode,
  onSetFreeSubMode,
  onCellClick,
  onRegenerateCarveBase,
  onFreeInput,
  onToggleFreeHole,
  onResetFreeBoard,
  onPublish,
}: SudokuCreatorProps) {
  const selectedVal = board[selected.r]?.[selected.c] ?? 0;
  const selectedGhostVal = freeGhostBoard[selected.r]?.[selected.c] ?? 0;
  const canToggleSelectedHole = selectedVal !== 0 || selectedGhostVal !== 0;
  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 左カラム：9x9盤面（スマホ・タブレット時は自由入力モードで盤面直下に1列入力UIを表示） */}
      <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:p-6 lg:col-span-7">
        {/* 作成モード2タブ切り替え */}
        <div className="mb-4 grid w-full grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1.5">
          <button
            type="button"
            onClick={() => onSwitchMode('carve')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              mode === 'carve'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>ランダム生成から穴あけ</span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchMode('free')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              mode === 'free'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>白紙から自由入力</span>
          </button>
        </div>

        <p className="mb-3 text-center text-xs text-slate-500">
          {mode === 'carve'
            ? 'マスをタップすると「空白（穴あけ）」と「元の完成数字」が切り替わります。'
            : freeSubMode === 'hole'
              ? '数字を入れたマスをタップすると、元の数字を薄く残したまま「空白（穴あけ）」と「元の数字」が切り替わります。'
              : 'マスを選択して数字（1〜9）を入力してください。「空白化」モードまたは同じ数字の再入力で、元の数字を残したまま空白にできます。'}
        </p>

        <SudokuGrid
          board={board}
          ghostBoard={mode === 'carve' ? carveBaseSolution : freeGhostBoard}
          duplicates={duplicates}
          selected={selected}
          onSelectCell={onCellClick}
          ariaLabel="ナンプレ作成盤面"
          showLegend={true}
          afterGrid={
            mode === 'free' ? (
              <div className="mt-3 w-full max-w-[432px] space-y-2 lg:hidden">
                {/* ツール列（数字入力 / 空白化・穴あけ / 消去） */}
                <div
                  role="toolbar"
                  aria-label="入力ツール"
                  className="grid grid-cols-3 gap-2"
                >
                  <button
                    type="button"
                    onClick={() => onSetFreeSubMode('input')}
                    aria-label="数字入力モード"
                    aria-pressed={freeSubMode === 'input'}
                    title="数字入力モード"
                    className={`flex h-11 touch-manipulation items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition active:scale-95 ${
                      freeSubMode === 'input'
                        ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <PenLine className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>入力</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSetFreeSubMode('hole')}
                    aria-label="入れた数字をそのまま空白にするモード（タップで穴あけ切替）"
                    aria-pressed={freeSubMode === 'hole'}
                    title="タップで空白（穴あけ）切替"
                    className={`flex h-11 touch-manipulation items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition active:scale-95 ${
                      freeSubMode === 'hole'
                        ? 'border-amber-500 bg-amber-500 text-white shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <SquareDashed
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>空白化</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onFreeInput(0)}
                    aria-label="消しゴム（選択マスの数字を完全に消去）"
                    title="選択マスの数字を完全に消去"
                    className="flex h-11 touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95"
                  >
                    <Eraser className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>消去</span>
                  </button>
                </div>

                {/* 数字パッド 1〜9（横一列） */}
                <div
                  role="group"
                  aria-label="数字入力パッド"
                  className="grid grid-cols-9 gap-1 sm:gap-1.5"
                >
                  {SUDOKU_DIGITS.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => onFreeInput(num)}
                      aria-label={`${num}を入力`}
                      className="flex touch-manipulation items-center justify-center rounded-lg border border-slate-200 bg-slate-50 py-2.5 text-lg leading-none font-bold text-slate-900 transition hover:border-sky-300 hover:bg-sky-50 active:scale-95 sm:rounded-xl sm:py-3 sm:text-xl"
                    >
                      {num}
                    </button>
                  ))}
                </div>

                <div className="flex justify-end pt-0.5">
                  <button
                    type="button"
                    onClick={onResetFreeBoard}
                    className="inline-flex touch-manipulation items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>全マスリセット</span>
                  </button>
                </div>
              </div>
            ) : undefined
          }
        />
      </div>

      {/* 右カラム：唯一解バリデーション状況 & モード別操作パネル */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
        <div className="space-y-5">
          {/* 唯一解リアルタイム判定ステータス */}
          <div
            className={`rounded-2xl border p-4 ${
              validation.status === 'unique'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              {validation.status === 'unique' ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
              )}
              <span>
                {validation.status === 'unique'
                  ? '唯一解チェック：OK（公開可能）'
                  : '唯一解チェック：NG（公開不可）'}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed">
              {validation.message}
            </p>
          </div>

          {mode === 'carve' ? (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-slate-900">
                ランダム生成・穴あけツール
              </h2>
              <p className="text-xs leading-relaxed text-slate-600">
                盤面のマスをタップして空白（穴）を増やしたり戻したりできます。薄い数字は元の解答数字の控えです。
              </p>

              <div className="grid grid-cols-1 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onRegenerateCarveBase(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-bold text-sky-700 transition hover:bg-sky-100"
                >
                  <Wand2 className="h-4 w-4" />
                  <span>新しい盤面を生成して自動で唯一解の穴をあける</span>
                </button>

                <button
                  type="button"
                  onClick={() => onRegenerateCarveBase(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>穴なしの完成盤面から自分で1マスずつ穴をあける</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="hidden space-y-3 lg:block">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  自由入力ツール（入力・空白化）
                </h2>
                <button
                  type="button"
                  onClick={onResetFreeBoard}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  全マスリセット
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => onSetFreeSubMode('input')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                    freeSubMode === 'input'
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <PenLine className="h-3.5 w-3.5" />
                  <span>数字を入力</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetFreeSubMode('hole')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                    freeSubMode === 'hole'
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <SquareDashed className="h-3.5 w-3.5" />
                  <span>タップで空白化</span>
                </button>
              </div>

              <p className="text-xs leading-relaxed text-slate-500">
                {freeSubMode === 'hole'
                  ? '数字を入れたマスをクリックすると、元の数字を薄く残したまま空白（穴）と表示を切り替えられます。'
                  : '数字を入力したあと、同じ数字を再入力するか「空白化」すると元の数字を残したまま空白にできます。'}
              </p>

              <div className="grid grid-cols-3 gap-2">
                {SUDOKU_DIGITS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => onFreeInput(n)}
                    className="rounded-xl border border-slate-200 bg-slate-50 py-3 text-lg font-bold text-slate-900 transition hover:border-sky-300 hover:bg-sky-50"
                  >
                    {n}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={!canToggleSelectedHole}
                onClick={() => onToggleFreeHole()}
                className={`flex w-full items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                  canToggleSelectedHole
                    ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                    : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                <SquareDashed className="h-4 w-4" />
                <span>
                  {selectedVal !== 0
                    ? `選択マス（${selectedVal}）を数字のまま空白にする`
                    : selectedGhostVal !== 0
                      ? `選択マスを元の数字（${selectedGhostVal}）に戻す`
                      : '選択マスを数字のまま空白にする'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onFreeInput(0)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <Eraser className="h-4 w-4" />
                <span>選択マスを完全に消去（控えも消す）</span>
              </button>
            </div>
          )}
        </div>

        {/* 公開ボタン */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          {submitError && (
            <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {submitError}
            </div>
          )}

          <button
            type="button"
            disabled={isSubmitting || validation.status !== 'unique'}
            onClick={onPublish}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white shadow-sm transition ${
              validation.status === 'unique' && !isSubmitting
                ? 'bg-sky-600 hover:bg-sky-700 active:scale-[0.99]'
                : 'cursor-not-allowed bg-slate-300 text-slate-500'
            }`}
          >
            <Send className="h-4 w-4" />
            <span>
              {isSubmitting
                ? '公開処理中...'
                : 'このナンプレを公開する（唯一解確認済み）'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
