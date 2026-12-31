'use client';

import React from 'react';
import { SudokuGrid } from '@/components/sudoku/SudokuGrid';
import { SUDOKU_DIGITS, SudokuValidationResult } from '@/utils/sudokuLogic';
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
  isDailyLimitReached: boolean;
  onSwitchMode: (mode: SudokuCreateMode) => void;
  onSetFreeSubMode: (subMode: SudokuFreeSubMode) => void;
  onCellClick: (r: number, c: number) => void;
  onRegenerateCarveBase: (withAutoHoles: boolean) => void;
  onFreeInput: (num: number) => void;
  onToggleFreeHole: () => void;
  onResetFreeBoard: () => void;
  onPublish: (e: React.FormEvent) => void;
}

interface MobileFreeInputControlsProps {
  freeSubMode: SudokuFreeSubMode;
  onSetFreeSubMode: (subMode: SudokuFreeSubMode) => void;
  onFreeInput: (num: number) => void;
  onResetFreeBoard: () => void;
}

function MobileFreeInputControls({
  freeSubMode,
  onSetFreeSubMode,
  onFreeInput,
  onResetFreeBoard,
}: MobileFreeInputControlsProps) {
  return (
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
          className={`flex h-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border text-xs font-bold transition active:scale-95 ${
            freeSubMode === 'input'
              ? 'border-sky-600 bg-sky-600 text-white'
              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100'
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
          className={`flex h-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border text-xs font-bold transition active:scale-95 ${
            freeSubMode === 'hole'
              ? 'border-amber-500 bg-amber-500 text-white'
              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100'
          }`}
        >
          <SquareDashed className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>空白化</span>
        </button>

        <button
          type="button"
          onClick={() => onFreeInput(0)}
          aria-label="消しゴム（選択マスの数字を完全に消去）"
          title="選択マスの数字を完全に消去"
          className="flex h-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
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
            className="flex touch-manipulation items-center justify-center rounded-lg border border-slate-200 bg-slate-50 py-2.5 text-xl leading-none font-bold text-slate-900 transition hover:border-sky-300 hover:bg-sky-50 active:scale-95 sm:rounded-xl sm:py-3 sm:text-2xl dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-500 dark:hover:bg-sky-950/60"
          >
            {num}
          </button>
        ))}
      </div>

      <div className="flex justify-end pt-0.5">
        <button
          type="button"
          onClick={onResetFreeBoard}
          className="inline-flex touch-manipulation items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>全マスリセット</span>
        </button>
      </div>
    </div>
  );
}

interface CarveToolPanelProps {
  onRegenerateCarveBase: (withAutoHoles: boolean) => void;
}

function CarveToolPanel({ onRegenerateCarveBase }: CarveToolPanelProps) {
  return (
    <div className="grid grid-cols-1 gap-2">
      <button
        type="button"
        onClick={() => onRegenerateCarveBase(true)}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-bold text-sky-700 transition hover:bg-sky-100 dark:border-sky-900/70 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-950"
      >
        <Wand2 className="h-4 w-4" />
        <span>自動生成（穴あき）</span>
      </button>

      <button
        type="button"
        onClick={() => onRegenerateCarveBase(false)}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
      >
        <RefreshCw className="h-4 w-4" />
        <span>完成盤面から穴あけ</span>
      </button>
    </div>
  );
}

interface DesktopFreeInputPanelProps {
  freeSubMode: SudokuFreeSubMode;
  selectedVal: number;
  selectedGhostVal: number;
  onSetFreeSubMode: (subMode: SudokuFreeSubMode) => void;
  onFreeInput: (num: number) => void;
  onToggleFreeHole: () => void;
  onResetFreeBoard: () => void;
}

function DesktopFreeInputPanel({
  freeSubMode,
  selectedVal,
  selectedGhostVal,
  onSetFreeSubMode,
  onFreeInput,
  onToggleFreeHole,
  onResetFreeBoard,
}: DesktopFreeInputPanelProps) {
  const canToggleSelectedHole = selectedVal !== 0 || selectedGhostVal !== 0;

  return (
    <div className="hidden space-y-3 lg:block">
      <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => onSetFreeSubMode('input')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-bold transition ${
            freeSubMode === 'input'
              ? 'bg-sky-600 text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
          }`}
        >
          <PenLine className="h-3.5 w-3.5" />
          <span>入力</span>
        </button>
        <button
          type="button"
          onClick={() => onSetFreeSubMode('hole')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-bold transition ${
            freeSubMode === 'hole'
              ? 'bg-amber-500 text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
          }`}
        >
          <SquareDashed className="h-3.5 w-3.5" />
          <span>空白化</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {SUDOKU_DIGITS.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onFreeInput(n)}
            className="rounded-lg border border-slate-200 bg-slate-50 py-3 text-2xl leading-none font-bold text-slate-900 transition hover:border-sky-300 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-sky-500 dark:hover:bg-sky-950/60"
          >
            {n}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={!canToggleSelectedHole}
          onClick={() => onToggleFreeHole()}
          className={`flex items-center justify-center gap-1.5 rounded-lg border py-2.5 text-xs font-bold transition ${
            canToggleSelectedHole
              ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-900/60'
              : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600'
          }`}
        >
          <SquareDashed className="h-4 w-4" />
          <span>
            {selectedVal !== 0
              ? '空白化'
              : selectedGhostVal !== 0
                ? `戻す（${selectedGhostVal}）`
                : '空白化'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onFreeInput(0)}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Eraser className="h-4 w-4" />
          <span>消去</span>
        </button>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onResetFreeBoard}
          className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
        >
          全リセット
        </button>
      </div>
    </div>
  );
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
  isDailyLimitReached,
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

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 左カラム：9x9盤面（スマホ・タブレット時は自由入力モードで盤面直下に1列入力UIを表示） */}
      <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-3 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
        {/* 作成モード2タブ切り替え */}
        <div className="mb-4 grid w-full grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => onSwitchMode('carve')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-bold transition ${
              mode === 'carve'
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>自動生成から穴あけ</span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchMode('free')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-bold transition ${
              mode === 'free'
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>白紙から入力</span>
          </button>
        </div>

        <p className="mb-3 text-center text-xs text-slate-500 dark:text-slate-400">
          {mode === 'carve'
            ? 'マスをタップして穴あけ・戻し'
            : freeSubMode === 'hole'
              ? 'マスをタップして数字のまま空白化'
              : 'マスを選んで数字を入力'}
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
              <MobileFreeInputControls
                freeSubMode={freeSubMode}
                onSetFreeSubMode={onSetFreeSubMode}
                onFreeInput={onFreeInput}
                onResetFreeBoard={onResetFreeBoard}
              />
            ) : undefined
          }
        />
      </div>

      {/* 右カラム：唯一解バリデーション状況 & モード別操作パネル */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-5">
          {/* 唯一解リアルタイム判定ステータス */}
          <div
            className={`rounded-xl border p-4 ${
              validation.status === 'unique'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              {validation.status === 'unique' ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
              <span>
                {validation.status === 'unique' ? '公開OK（唯一解）' : '公開不可'}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed">
              {validation.message}
            </p>
          </div>

          {mode === 'carve' ? (
            <CarveToolPanel onRegenerateCarveBase={onRegenerateCarveBase} />
          ) : (
            <DesktopFreeInputPanel
              freeSubMode={freeSubMode}
              selectedVal={selectedVal}
              selectedGhostVal={selectedGhostVal}
              onSetFreeSubMode={onSetFreeSubMode}
              onFreeInput={onFreeInput}
              onToggleFreeHole={onToggleFreeHole}
              onResetFreeBoard={onResetFreeBoard}
            />
          )}
        </div>

        {/* 公開ボタン */}
        <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
          {submitError && (
            <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
              {submitError}
            </div>
          )}

          <button
            type="button"
            disabled={
              isSubmitting ||
              isDailyLimitReached ||
              validation.status !== 'unique'
            }
            onClick={onPublish}
            className={`flex w-full items-center justify-center gap-2 rounded-lg py-3 text-sm font-bold text-white transition ${
              validation.status === 'unique' &&
              !isSubmitting &&
              !isDailyLimitReached
                ? 'bg-sky-600 hover:bg-sky-700'
                : 'cursor-not-allowed bg-slate-300 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
            }`}
          >
            <Send className="h-4 w-4" />
            <span>
              {isSubmitting
                ? '公開中...'
                : isDailyLimitReached
                  ? '本日の投稿上限に達しました'
                  : 'ナンプレを公開'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
