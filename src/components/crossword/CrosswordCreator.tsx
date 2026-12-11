'use client';

import React, { useState } from 'react';
import { CrosswordCell, CrosswordClue } from '@/types/puzzle';
import { AutoNumberResult, CrosswordWordInfo } from '@/utils/crosswordLogic';
import {
  CrosswordBoardOverlayInput,
  CrosswordInputBox,
  focusCrosswordBoardInput,
} from '@/components/crossword/CrosswordInputBox';
import {
  AlertCircle,
  ArrowRightLeft,
  CheckCircle2,
  Send,
  Sparkles,
  Square,
  Type,
} from 'lucide-react';

const GRID_SIZE_OPTIONS = Array.from({ length: 13 }, (_, i) => i + 3);

interface SizeAxisControlProps {
  label: string;
  unit: string;
  value: number;
  onChange: (value: number) => void;
}

function SizeAxisControl({ label, unit, value, onChange }: SizeAxisControlProps) {
  return (
    <div>
      <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
        <span>
          {label}: {value}マス
        </span>
        <select
          aria-label={label}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          {GRID_SIZE_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {n}
              {unit}
            </option>
          ))}
        </select>
      </div>
      <input
        type="range"
        aria-label={`${label}スライダー`}
        min={3}
        max={15}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 w-full accent-indigo-600"
      />
    </div>
  );
}

interface ClueEditorListProps {
  directionLabel: 'ヨコ' | 'タテ';
  keyPrefix: string;
  words: CrosswordWordInfo[];
  clues: CrosswordClue[];
  onUpdateClue: (number: number, text: string) => void;
}

function ClueEditorList({
  directionLabel,
  keyPrefix,
  words,
  clues,
  onUpdateClue,
}: ClueEditorListProps) {
  return (
    <div>
      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
        {directionLabel}のカギ（{words.length}件）
      </h3>
      {words.length === 0 ? (
        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
          2マス以上つなげると番号が付きます
        </p>
      ) : (
        <div className="mt-2.5 max-h-60 space-y-2.5 overflow-y-auto pr-1">
          {words.map((word) => {
            const clueObj = clues.find((c) => c.number === word.number);
            return (
              <div
                key={`${keyPrefix}-input-${word.number}`}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-indigo-700 dark:text-indigo-300">
                    {directionLabel} {word.number}番
                  </span>
                  <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    答え：{word.answer}
                  </span>
                </div>
                <input
                  type="text"
                  value={clueObj?.text ?? ''}
                  onChange={(e) => onUpdateClue(word.number, e.target.value)}
                  placeholder={`「${word.answer}」のヒント文を入力...`}
                  className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-base text-slate-900 focus:border-indigo-500 focus:outline-none lg:text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export interface CrosswordCreatorProps {
  rows: number;
  cols: number;
  rawGrid: CrosswordCell[][];
  numbered: AutoNumberResult;
  isolatedSet: Set<string>;
  selected: { r: number; c: number };
  toolMode: 'char' | 'black';
  direction: 'across' | 'down';
  draftText: string;
  acrossClues: CrosswordClue[];
  downClues: CrosswordClue[];
  validation: { valid: boolean; message: string };
  submitError: string | null;
  isSubmitting: boolean;
  isDailyLimitReached: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onResize: (newRows: number, newCols: number) => void;
  onLoadTemplate: () => void;
  onSetToolMode: (mode: 'char' | 'black') => void;
  onToggleDirection: () => void;
  onSelectCell: (r: number, c: number) => void;
  onToggleBlack: (r: number, c: number) => void;
  onDraftTextChange: (next: string) => void;
  onCommitChars: (chars: string) => void;
  onBackspaceEmpty: () => void;
  onArrowKey: (dir: 'up' | 'down' | 'left' | 'right') => void;
  onUpdateAcrossClue: (number: number, text: string) => void;
  onUpdateDownClue: (number: number, text: string) => void;
  onPublish: (e: React.FormEvent) => void;
}

export function CrosswordCreator({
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
  submitError,
  isSubmitting,
  isDailyLimitReached,
  inputRef,
  onResize,
  onLoadTemplate,
  onSetToolMode,
  onToggleDirection,
  onSelectCell,
  onToggleBlack,
  onDraftTextChange,
  onCommitChars,
  onBackspaceEmpty,
  onArrowKey,
  onUpdateAcrossClue,
  onUpdateDownClue,
  onPublish,
}: CrosswordCreatorProps) {
  const [isInputFocused, setIsInputFocused] = useState(false);
  const currentCellChar = rawGrid[selected.r]?.[selected.c]?.char ?? '';

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 左カラム：サイズ設定 & 盤面エディタ */}
        <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-4 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          {/* タテ・ヨコ自由サイズ指定（3〜15） */}
          <div className="mb-4 w-full rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-bold text-slate-800 sm:text-sm dark:text-slate-200">
                盤面サイズ（3〜15）
              </h2>
              <button
                type="button"
                onClick={onLoadTemplate}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>サンプル読込</span>
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SizeAxisControl
                label="タテ（行数）"
                unit="行"
                value={rows}
                onChange={(nextRows) => onResize(nextRows, cols)}
              />
              <SizeAxisControl
                label="ヨコ（列数）"
                unit="列"
                value={cols}
                onChange={(nextCols) => onResize(rows, nextCols)}
              />
            </div>
          </div>

          {/* 編集ツール切替：カタカナ入力 or 黒マス配置 & 進行方向 */}
          <div className="mb-4 flex w-full flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => onSetToolMode('char')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-bold transition ${
                  toolMode === 'char'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <Type className="h-3.5 w-3.5" />
                <span>文字入力</span>
              </button>

              <button
                type="button"
                onClick={() => onSetToolMode('black')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-bold transition ${
                  toolMode === 'black'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>黒マス切替</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleDirection}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-900/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
              >
                <ArrowRightLeft className="h-3.5 w-3.5" />
                <span>{direction === 'across' ? '方向：ヨコ' : '方向：タテ'}</span>
              </button>
            </div>
          </div>

          {/* クロスワード盤面グリッド */}
          <div
            className="relative grid w-full max-w-[460px] border-2 border-slate-800 bg-slate-800 select-none dark:border-slate-500 dark:bg-slate-500"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            }}
          >
            {numbered.grid.map((row, r) =>
              row.map((cell, c) => {
                const isSelected = selected.r === r && selected.c === c;
                const isIsolated = isolatedSet.has(`${r}-${c}`);

                if (cell.isBlack) {
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => {
                        onSelectCell(r, c);
                        onToggleBlack(r, c);
                      }}
                      className={`aspect-square border border-slate-700 bg-slate-900 transition dark:border-slate-800 dark:bg-slate-950 ${
                        isSelected ? 'ring-2 ring-inset ring-indigo-500 z-10' : ''
                      }`}
                      title="クリックで白マスに戻す"
                    />
                  );
                }

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => {
                      if (toolMode === 'black') {
                        onSelectCell(r, c);
                        onDraftTextChange('');
                        onToggleBlack(r, c);
                        return;
                      }
                      if (selected.r === r && selected.c === c) {
                        onToggleDirection();
                      } else {
                        onSelectCell(r, c);
                      }
                      onDraftTextChange('');
                      focusCrosswordBoardInput(inputRef.current);
                    }}
                    onDoubleClick={() => {
                      if (toolMode !== 'black') {
                        onSelectCell(r, c);
                        onDraftTextChange('');
                        onToggleBlack(r, c);
                        inputRef.current?.blur();
                      }
                    }}
                    title={
                      isIsolated
                        ? '孤立した白マスです（2マス以上つなげるか黒マスにしてください）'
                        : 'クリックで文字入力 / ダブルクリックで黒マスにする'
                    }
                    className={`relative flex aspect-square touch-manipulation items-center justify-center border border-slate-300 transition dark:border-slate-700 ${
                      isSelected
                        ? 'bg-indigo-100 ring-2 ring-inset ring-indigo-600 z-10 dark:bg-indigo-800 dark:ring-indigo-400'
                        : isIsolated
                          ? 'bg-amber-50 ring-1 ring-inset ring-amber-400 dark:bg-amber-950/60 dark:ring-amber-500'
                          : 'bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cell.clueNumber !== undefined && (
                      <span className="absolute top-0.5 left-1 text-[9px] leading-none font-bold text-indigo-600 sm:text-[11px] dark:text-indigo-300">
                        {cell.clueNumber}
                      </span>
                    )}
                    <span className="mt-1 text-base font-bold text-slate-900 sm:text-xl dark:text-slate-100">
                      {isSelected && draftText ? (
                        <span className="text-indigo-700 underline decoration-dotted dark:text-indigo-300">
                          {draftText.slice(-1)}
                        </span>
                      ) : (
                        cell.char
                      )}
                    </span>
                  </button>
                );
              })
            )}

            <CrosswordBoardOverlayInput
              inputRef={inputRef}
              draftText={draftText}
              onDraftTextChange={onDraftTextChange}
              onCommitChars={onCommitChars}
              onBackspaceEmpty={onBackspaceEmpty}
              onArrowKey={onArrowKey}
              onFocusChange={setIsInputFocused}
            />
          </div>

          {/* 選択マスの編集バー */}
          <div className="mt-4 w-full max-w-[460px] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {selected.r + 1}行 {selected.c + 1}列（
                {direction === 'across' ? 'ヨコ' : 'タテ'}）
              </span>
              <button
                type="button"
                onClick={() => onToggleBlack(selected.r, selected.c)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Square className="h-3 w-3 fill-slate-800 dark:fill-slate-200" />
                <span>黒マス</span>
              </button>
            </div>

            <CrosswordInputBox
              draftText={draftText}
              isInputFocused={isInputFocused}
              onFocusInput={() => focusCrosswordBoardInput(inputRef.current)}
              onDraftTextChange={onDraftTextChange}
              onCommitChars={onCommitChars}
              onBackspaceEmpty={onBackspaceEmpty}
              placeholder={
                currentCellChar ? `現在：${currentCellChar}` : '文字を入力...'
              }
              showKanaPalette={true}
            />
          </div>
        </div>

        {/* 右カラム：自動採番されたタテ・ヨコのカギ入力フォーム */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-5">
            {/* バリデーション状態表示 */}
            <div
              className={`rounded-xl border p-4 ${
                validation.valid
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                {validation.valid ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <span>{validation.valid ? '公開OK' : '公開不可'}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed">
                {validation.message}
              </p>
            </div>

            <ClueEditorList
              directionLabel="ヨコ"
              keyPrefix="across"
              words={numbered.acrossWords}
              clues={acrossClues}
              onUpdateClue={onUpdateAcrossClue}
            />

            <ClueEditorList
              directionLabel="タテ"
              keyPrefix="down"
              words={numbered.downWords}
              clues={downClues}
              onUpdateClue={onUpdateDownClue}
            />
          </div>

          {/* クロスワード公開ボタン */}
          <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
            {submitError && (
              <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
                {submitError}
              </div>
            )}

            <button
              type="button"
              disabled={isSubmitting || isDailyLimitReached || !validation.valid}
              onClick={onPublish}
              className={`flex w-full items-center justify-center gap-2 rounded-lg py-3 text-sm font-bold text-white transition ${
                validation.valid && !isSubmitting && !isDailyLimitReached
                  ? 'bg-indigo-600 hover:bg-indigo-700'
                  : 'cursor-not-allowed bg-slate-300 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
              }`}
            >
              <Send className="h-4 w-4" />
              <span>
                {isSubmitting
                  ? '公開中...'
                  : isDailyLimitReached
                    ? '本日の投稿上限に達しました'
                    : 'クロスワードを公開'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
