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

export interface CrosswordInputBoxProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  draftText: string;
  onDraftTextChange: (next: string) => void;
  onCommitChars: (chars: string) => void;
  onBackspaceEmpty: () => void;
  onArrowKey?: (direction: 'up' | 'down' | 'left' | 'right') => void;
  placeholder?: string;
  label?: string;
  clearButtonLabel?: string;
  showKanaPalette?: boolean;
}

/**
 * PC（デスクトップ幅かつ精密ポインタ環境）のときのみ入力欄へ自動フォーカスする。
 * スマホ・タブレットでは .focus({ preventScroll: true }) でも仮想キーボード表示に伴い
 * ブラウザが入力フォームまで強制スクロールするため、自動フォーカスを行わない。
 */
export function focusCrosswordInputIfDesktop(
  input: HTMLInputElement | null
): void {
  if (!input || typeof window === 'undefined') return;
  const isDesktopPointer = window.matchMedia(
    '(min-width: 1024px) and (pointer: fine)'
  ).matches;
  if (isDesktopPointer) {
    input.focus({ preventScroll: true });
  }
}

/**
 * クロスワード用のカタカナ・ひらがな・ローマ字入力フォーム＆五十音パレット共通コンポーネント
 * - 日本語IME変換中の文字列を消去せず保持し、ひらがな入力も自動でカタカナへ正規化
 * - IMEオフ（半角英数）時の直接ローマ字変換（ka → カ、nn → ン 等）にも対応
 */
export function CrosswordInputBox({
  inputRef,
  draftText,
  onDraftTextChange,
  onCommitChars,
  onBackspaceEmpty,
  onArrowKey,
  placeholder = 'ここをタップして入力（例: ka → カ）...',
  label = '選択マスへ文字を入力（カタカナ・ひらがな・ローマ字「ka→カ」対応・小文字「ッ/ャ/ュ/ョ」は自動で「ツ/ヤ/ユ/ヨ」に変換）',
  clearButtonLabel = '1字消す',
  showKanaPalette = true,
}: CrosswordInputBoxProps) {
  const isComposingRef = useRef(false);

  function processAndCommitInput(rawValue: string) {
    const { converted, pending } = extractKatakanaAndPendingRomaji(rawValue);
    if (converted) {
      onCommitChars(converted);
    }
    onDraftTextChange(pending);
  }

  return (
    <div className="w-full space-y-3">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            aria-label={label || '選択マスへ文字を入力'}
            value={draftText}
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
            placeholder={placeholder}
            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none lg:text-sm"
          />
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
