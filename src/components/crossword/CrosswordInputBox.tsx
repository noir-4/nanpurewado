'use client';

import React, { useRef } from 'react';
import { extractKatakanaAndPendingRomaji } from '@/utils/crosswordLogic';
import { Eraser } from 'lucide-react';

const BASIC_KANA_CHARS = Array.from(
  'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンー'
);

const VOICED_KANA_CHARS = Array.from(
  'ガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポヴ'
);

const ARROW_KEY_TO_DIR: Record<string, 'up' | 'down' | 'left' | 'right'> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

export interface BoardCellPosition {
  r: number;
  c: number;
  rows: number;
  cols: number;
}

/**
 * 盤面上の選択マスに重ねた入力要素へ座標を同期してからフォーカスする。
 * 盤面の下にある入力フォームではなく選択マス自体にフォーカスを置くことで、
 * スマホ・タブレットで仮想キーボードを表示しつつ、文字入力時の入力フォームへの強制スライドを防ぐ。
 */
export function focusCrosswordBoardInput(
  input: HTMLInputElement | null,
  cell?: BoardCellPosition | null
): void {
  if (!input) return;
  if (cell && cell.rows > 0 && cell.cols > 0) {
    input.style.left = `${(cell.c / cell.cols) * 100}%`;
    input.style.top = `${(cell.r / cell.rows) * 100}%`;
    input.style.width = `${(1 / cell.cols) * 100}%`;
    input.style.height = `${(1 / cell.rows) * 100}%`;
  }
  input.focus({ preventScroll: true });
}

export interface CrosswordBoardOverlayInputProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  rows: number;
  cols: number;
  selected: { r: number; c: number } | null;
  draftText: string;
  onDraftTextChange: (next: string) => void;
  onCommitChars: (chars: string) => void;
  onBackspaceEmpty: () => void;
  onArrowKey?: (direction: 'up' | 'down' | 'left' | 'right') => void;
  onFocusChange?: (focused: boolean) => void;
  ariaLabel?: string;
}

/**
 * 盤面グリッド（position: relative）内に配置する選択マス追従型の入力要素。
 * - 日本語IME変換中の文字列を保持し、ひらがな・小文字・ローマ字を自動正規化
 * - スマホ・タブレットでマスをタップした際に仮想キーボードを確実に開き、
 *   入力中もフォーカスが盤面上に留まるため下の入力欄へ画面がスライドしない
 */
export function CrosswordBoardOverlayInput({
  inputRef,
  rows,
  cols,
  selected,
  draftText,
  onDraftTextChange,
  onCommitChars,
  onBackspaceEmpty,
  onArrowKey,
  onFocusChange,
  ariaLabel = '選択マスへ文字を入力',
}: CrosswordBoardOverlayInputProps) {
  const isComposingRef = useRef(false);

  function processAndCommitInput(rawValue: string) {
    const { converted, pending } = extractKatakanaAndPendingRomaji(rawValue);
    if (converted) {
      onCommitChars(converted);
    }
    onDraftTextChange(pending);
  }

  const r = selected ? Math.min(Math.max(0, selected.r), Math.max(0, rows - 1)) : 0;
  const c = selected ? Math.min(Math.max(0, selected.c), Math.max(0, cols - 1)) : 0;

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode="text"
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="none"
      spellCheck={false}
      enterKeyHint="done"
      aria-label={ariaLabel}
      value={draftText}
      onFocus={() => onFocusChange?.(true)}
      onBlur={() => onFocusChange?.(false)}
      onCompositionStart={() => {
        isComposingRef.current = true;
      }}
      onCompositionEnd={(e) => {
        isComposingRef.current = false;
        processAndCommitInput(e.currentTarget.value);
      }}
      onChange={(e) => {
        const val = e.target.value;
        if (isComposingRef.current) {
          onDraftTextChange(val);
          return;
        }
        processAndCommitInput(val);
      }}
      onKeyDown={(e) => {
        if (isComposingRef.current) return;
        if (
          (e.key === 'Backspace' || e.key === 'Delete') &&
          draftText === ''
        ) {
          e.preventDefault();
          onBackspaceEmpty();
        } else if (e.key === 'Enter' && draftText === 'n') {
          e.preventDefault();
          onCommitChars('ン');
          onDraftTextChange('');
        } else if (onArrowKey && ARROW_KEY_TO_DIR[e.key]) {
          e.preventDefault();
          onArrowKey(ARROW_KEY_TO_DIR[e.key]);
        }
      }}
      style={{
        left: cols > 0 ? `${(c / cols) * 100}%` : '0%',
        top: rows > 0 ? `${(r / rows) * 100}%` : '0%',
        width: cols > 0 ? `${(1 / cols) * 100}%` : '0%',
        height: rows > 0 ? `${(1 / rows) * 100}%` : '0%',
      }}
      className="pointer-events-none absolute z-0 select-text border-0 bg-transparent p-0 text-base text-transparent caret-transparent opacity-0 outline-none"
    />
  );
}

export interface CrosswordInputBoxProps {
  draftText: string;
  isInputFocused?: boolean;
  onFocusInput: () => void;
  onDraftTextChange: (next: string) => void;
  onCommitChars: (chars: string) => void;
  onBackspaceEmpty: () => void;
  placeholder?: string;
  label?: string;
  clearButtonLabel?: string;
  showKanaPalette?: boolean;
}

/**
 * クロスワード用の入力ガイドバー＆五十音パレット共通コンポーネント
 * 実際の入力フォーカスは盤面上の CrosswordBoardOverlayInput が担うため、
 * バーをタップしても盤面位置を保ったまま仮想キーボードを開ける。
 */
export function CrosswordInputBox({
  draftText,
  isInputFocused = false,
  onFocusInput,
  onDraftTextChange,
  onCommitChars,
  onBackspaceEmpty,
  placeholder = 'マスまたはここをタップして入力（例: ka → カ）...',
  label = '選択マスへ文字を入力（カタカナ・ひらがな・ローマ字「ka→カ」対応・小文字「ッ/ャ/ュ/ョ」は自動で「ツ/ヤ/ユ/ヨ」に変換）',
  clearButtonLabel = '1字消す',
  showKanaPalette = true,
}: CrosswordInputBoxProps) {
  return (
    <div className="w-full space-y-3">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onFocusInput}
            aria-label={label || '選択マスへ文字を入力'}
            className={`min-w-0 flex-1 touch-manipulation truncate rounded-xl border bg-white px-3.5 py-2 text-left text-sm transition ${
              isInputFocused
                ? 'border-indigo-500 ring-2 ring-indigo-200'
                : 'border-slate-300 hover:border-slate-400'
            }`}
          >
            {draftText ? (
              <span className="font-bold text-indigo-700">{draftText}</span>
            ) : (
              <span className="text-slate-400">{placeholder}</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              onDraftTextChange('');
              onBackspaceEmpty();
            }}
            className="inline-flex shrink-0 touch-manipulation items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <Eraser className="h-4 w-4 text-slate-500" />
            <span>{clearButtonLabel}</span>
          </button>
        </div>
        {label && (
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
            {label}
          </p>
        )}
      </div>

      {showKanaPalette && (
        <details className="rounded-xl border border-slate-200 bg-white p-3">
          <summary className="cursor-pointer text-xs font-bold text-slate-700">
            画面上のカタカナ五十音パッドで入力する（クリックで開閉）
          </summary>
          <div className="mt-3 space-y-2">
            <div className="grid grid-cols-10 gap-1">
              {BASIC_KANA_CHARS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => onCommitChars(ch)}
                  className="touch-manipulation rounded-md border border-slate-200 bg-slate-50 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {ch}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-10 gap-1 pt-1">
              {VOICED_KANA_CHARS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => onCommitChars(ch)}
                  className="touch-manipulation rounded-md border border-slate-200 bg-amber-50/50 py-1.5 text-xs font-bold text-slate-800 hover:bg-amber-100"
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        </details>
      )}
    </div>
  );
}
