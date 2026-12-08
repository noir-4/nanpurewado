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

function preserveScrollDuring(action: () => void): void {
  if (typeof window === 'undefined') {
    action();
    return;
  }
  const savedX = window.scrollX;
  const savedY = window.scrollY;
  action();
  const restore = () => {
    if (window.scrollX !== savedX || window.scrollY !== savedY) {
      window.scrollTo(savedX, savedY);
    }
  };
  restore();
  window.requestAnimationFrame(restore);
}

/**
 * 盤面上の固定アンカー入力要素へフォーカスする。
 * フォーカス中は次のマスへ座標を追従させず、現在の可視領域の上部安全圏に静止させることで、
 * スマホ・タブレットで仮想キーボードを開いたまま文字を入力しても画面が勝手にスクロールしないようにする。
 */
export function focusCrosswordBoardInput(input: HTMLInputElement | null): void {
  if (!input || typeof window === 'undefined') return;

  const vv = window.visualViewport;
  const viewportTop = vv ? vv.offsetTop : 0;
  const viewportHeight = vv ? vv.height : window.innerHeight;
  const inputRect = input.getBoundingClientRect();
  const isInSafeZone =
    inputRect.top >= viewportTop + 20 &&
    inputRect.bottom <= viewportTop + viewportHeight * 0.45;

  if (!isInSafeZone) {
    const parent = input.offsetParent as HTMLElement | null;
    if (parent) {
      const parentRect = parent.getBoundingClientRect();
      const clampedViewportY = Math.max(
        viewportTop + 40,
        Math.min(parentRect.top + 20, viewportTop + viewportHeight * 0.3)
      );
      input.style.top = `${Math.round(clampedViewportY - parentRect.top)}px`;
    }
  }

  preserveScrollDuring(() => {
    input.focus({ preventScroll: true });
  });
}

export interface CrosswordBoardOverlayInputProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  draftText: string;
  onDraftTextChange: (next: string) => void;
  onCommitChars: (chars: string) => void;
  onBackspaceEmpty: () => void;
  onArrowKey?: (direction: 'up' | 'down' | 'left' | 'right') => void;
  onFocusChange?: (focused: boolean) => void;
  ariaLabel?: string;
}

/**
 * 盤面グリッド（position: relative）内に配置する固定位置の入力要素。
 * - 選択マスが変わっても自身の座標を動かさないため、文字入力時の自動スクロールを防ぐ
 * - 日本語IME変換中の文字列を保持し、ひらがな・小文字・ローマ字を自動正規化
 */
export function CrosswordBoardOverlayInput({
  inputRef,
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
    preserveScrollDuring(() => {
      if (converted) {
        onCommitChars(converted);
      }
      onDraftTextChange(pending);
    });
  }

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
          preserveScrollDuring(() => {
            onDraftTextChange(val);
          });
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
          preserveScrollDuring(() => {
            onBackspaceEmpty();
          });
        } else if (e.key === 'Enter' && draftText === 'n') {
          e.preventDefault();
          preserveScrollDuring(() => {
            onCommitChars('ン');
            onDraftTextChange('');
          });
        } else if (onArrowKey && ARROW_KEY_TO_DIR[e.key]) {
          e.preventDefault();
          onArrowKey(ARROW_KEY_TO_DIR[e.key]);
        }
      }}
      className="pointer-events-none absolute top-0 left-1/2 z-0 h-6 w-6 -translate-x-1/2 select-text border-0 bg-transparent p-0 text-base text-transparent caret-transparent opacity-0 outline-none"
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
  placeholder = '文字を入力...',
  showKanaPalette = true,
}: CrosswordInputBoxProps) {
  return (
    <div className="w-full space-y-2.5">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onFocusInput}
          aria-label="選択マスへ文字を入力"
          className={`min-w-0 flex-1 touch-manipulation truncate rounded-lg border bg-white px-3.5 py-2 text-left text-sm transition dark:bg-slate-800 ${
            isInputFocused
              ? 'border-indigo-500 ring-2 ring-indigo-200 dark:border-indigo-400 dark:ring-indigo-900'
              : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
          }`}
        >
          {draftText ? (
            <span className="font-bold text-indigo-700 dark:text-indigo-300">
              {draftText}
            </span>
          ) : (
            <span className="text-slate-400 dark:text-slate-500">
              {placeholder}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            onDraftTextChange('');
            onBackspaceEmpty();
          }}
          aria-label="1字消す"
          title="1字消す"
          className="inline-flex h-10 w-11 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
        >
          <Eraser className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {showKanaPalette && (
        <details className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <summary className="cursor-pointer text-xs font-semibold text-slate-600 dark:text-slate-300">
            五十音パッド
          </summary>
          <div className="mt-3 space-y-2">
            <div className="grid grid-cols-10 gap-1">
              {BASIC_KANA_CHARS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => onCommitChars(ch)}
                  className="touch-manipulation rounded-md border border-slate-200 bg-slate-50 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-indigo-950 dark:hover:text-indigo-300"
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
                  className="touch-manipulation rounded-md border border-slate-200 bg-slate-50 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-indigo-950 dark:hover:text-indigo-300"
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
