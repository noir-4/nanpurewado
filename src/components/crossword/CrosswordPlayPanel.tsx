'use client';

import React, { useState } from 'react';
import { CrosswordBoardData, CrosswordClue } from '@/types/puzzle';
import { AutoNumberResult, CrosswordWordInfo } from '@/utils/crosswordLogic';
import {
  CrosswordBoardOverlayInput,
  CrosswordInputBox,
  focusCrosswordBoardInput,
} from '@/components/crossword/CrosswordInputBox';
import { ArrowRightLeft, Undo2 } from 'lucide-react';

interface ClueListCardProps {
  title: string;
  direction: 'across' | 'down';
  clues: CrosswordClue[];
  words: CrosswordWordInfo[];
  activeWordNumber?: number;
  onSelectClue: (word: CrosswordWordInfo, direction: 'across' | 'down') => void;
}

function ClueListCard({
  title,
  direction,
  clues,
  words,
  activeWordNumber,
  onSelectClue,
}: ClueListCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
        {title}
      </h2>
      <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
        {clues.map((clue) => {
          const isHighlighted = activeWordNumber === clue.number;
          const wordInfo = words.find((w) => w.number === clue.number);

          return (
            <li key={`${direction}-${clue.number}`}>
              <button
                type="button"
                onClick={() => {
                  if (wordInfo) {
                    onSelectClue(wordInfo, direction);
                  }
                }}
                className={`flex w-full items-start gap-2.5 rounded-lg border p-3 text-left text-xs transition ${
                  isHighlighted
                    ? 'border-indigo-400 bg-indigo-50 font-semibold text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/70 dark:text-indigo-100'
                    : 'border-slate-100 bg-slate-50/70 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${
                    isHighlighted
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                  }`}
                >
                  {clue.number}
                </span>
                <span className="leading-relaxed">{clue.text}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export interface CrosswordPlayPanelProps {
  boardData: CrosswordBoardData;
  wordData: AutoNumberResult;
  inputs: string[][];
  selected: { r: number; c: number } | null;
  direction: 'across' | 'down';
  draftText: string;
  activeWords: {
    acrossWord?: CrosswordWordInfo;
    downWord?: CrosswordWordInfo;
  };
  canUndo: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onSelectCell: (r: number, c: number) => void;
  onToggleDirection: () => void;
  onSelectDirection: (dir: 'across' | 'down') => void;
  onDraftTextChange: (next: string) => void;
  onCommitChars: (chars: string) => void;
  onClearCell: () => void;
  onUndo: () => void;
}

export function CrosswordPlayPanel({
  boardData,
  wordData,
  inputs,
  selected,
  direction,
  draftText,
  activeWords,
  canUndo,
  inputRef,
  onSelectCell,
  onToggleDirection,
  onSelectDirection,
  onDraftTextChange,
  onCommitChars,
  onClearCell,
  onUndo,
}: CrosswordPlayPanelProps) {
  const [isInputFocused, setIsInputFocused] = useState(false);

  const activeWord =
    direction === 'across'
      ? activeWords.acrossWord ?? activeWords.downWord
      : activeWords.downWord ?? activeWords.acrossWord;

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 左カラム：クロスワード盤面 & 文字入力バー */}
      <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-3 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
        {/* 現在選択中のカギ案内バナー */}
        <div className="mb-3 w-full rounded-xl border border-indigo-100 bg-indigo-50/70 p-3 sm:mb-4 dark:border-indigo-900/60 dark:bg-indigo-950/40">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2 py-0.5 text-[11px] font-bold text-white">
              {direction === 'across' ? 'ヨコ' : 'タテ'}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!canUndo}
                onClick={onUndo}
                title="1手戻す（Ctrl+Z）"
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  canUndo
                    ? 'border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-indigo-950'
                    : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600'
                }`}
              >
                <Undo2 className="h-3 w-3" />
                <span>1手戻す</span>
              </button>
              <button
                type="button"
                onClick={onToggleDirection}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-indigo-950"
              >
                <ArrowRightLeft className="h-3 w-3" />
                <span>タテ・ヨコ切替</span>
              </button>
            </div>
          </div>

          <div className="mt-2 h-[4.5rem] space-y-1 overflow-y-auto text-xs text-slate-700 lg:h-auto lg:min-h-[3.75rem] lg:overflow-visible dark:text-slate-300">
            {activeWords.acrossWord && (
              <div
                className={`rounded-lg px-2 py-1 ${
                  direction === 'across'
                    ? 'bg-indigo-100/80 font-bold text-indigo-950 dark:bg-indigo-900/60 dark:text-indigo-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <span className="font-bold text-indigo-700 dark:text-indigo-300">
                  [ヨコ {activeWords.acrossWord.number}]
                </span>{' '}
                {boardData.clues.across.find(
                  (c) => c.number === activeWords.acrossWord?.number
                )?.text ?? ''}
              </div>
            )}
            {activeWords.downWord && (
              <div
                className={`rounded-lg px-2 py-1 ${
                  direction === 'down'
                    ? 'bg-indigo-100/80 font-bold text-indigo-950 dark:bg-indigo-900/60 dark:text-indigo-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <span className="font-bold text-indigo-700 dark:text-indigo-300">
                  [タテ {activeWords.downWord.number}]
                </span>{' '}
                {boardData.clues.down.find(
                  (c) => c.number === activeWords.downWord?.number
                )?.text ?? ''}
              </div>
            )}
            {!activeWords.acrossWord && !activeWords.downWord && (
              <p className="text-slate-500 dark:text-slate-400">
                マスをタップして入力
              </p>
            )}
          </div>
        </div>

        {/* 盤面グリッド */}
        <div
          className="relative grid w-full max-w-[440px] border-2 border-slate-800 bg-slate-800 select-none dark:border-slate-500 dark:bg-slate-500"
          style={{
            gridTemplateColumns: `repeat(${boardData.cols}, minmax(0, 1fr))`,
          }}
        >
          {wordData.grid.map((row, r) =>
            row.map((cell, c) => {
              if (cell.isBlack) {
                return (
                  <div
                    key={`${r}-${c}`}
                    className="aspect-square border border-slate-700 bg-slate-900 dark:border-slate-800 dark:bg-slate-950"
                  />
                );
              }

              const isSelected = selected?.r === r && selected?.c === c;
              const isInActiveWord =
                activeWord?.cells.some((pos) => pos.r === r && pos.c === c) ??
                false;
              const userChar = inputs[r]?.[c] ?? '';

              let bgClass =
                'bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700';
              if (isInActiveWord) {
                bgClass = 'bg-indigo-50 dark:bg-indigo-950/70';
              }
              if (isSelected) {
                bgClass =
                  'bg-indigo-200 ring-2 ring-inset ring-indigo-600 z-10 dark:bg-indigo-800 dark:ring-indigo-400';
              }

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => {
                    if (selected?.r === r && selected?.c === c) {
                      onToggleDirection();
                    } else {
                      onSelectCell(r, c);
                    }
                    focusCrosswordBoardInput(inputRef.current);
                  }}
                  className={`relative flex aspect-square touch-manipulation items-center justify-center border border-slate-300 transition dark:border-slate-700 ${bgClass}`}
                >
                  {cell.clueNumber !== undefined && (
                    <span className="absolute top-0.5 left-1 text-[9px] leading-none font-bold text-slate-500 sm:text-[11px] dark:text-slate-400">
                      {cell.clueNumber}
                    </span>
                  )}
                  <span className="mt-1 text-base font-bold text-slate-900 sm:text-xl dark:text-slate-100">
                    {isSelected && draftText ? (
                      <span className="text-indigo-700 underline decoration-dotted dark:text-indigo-300">
                        {draftText.slice(-1)}
                      </span>
                    ) : (
                      userChar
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
            onBackspaceEmpty={onClearCell}
            onFocusChange={setIsInputFocused}
          />
        </div>

        {/* カタカナ・ひらがな・ローマ字入力バー & 五十音パッド */}
        <div className="mt-3 w-full max-w-[440px] sm:mt-5">
          <CrosswordInputBox
            draftText={draftText}
            isInputFocused={isInputFocused}
            onFocusInput={() => focusCrosswordBoardInput(inputRef.current)}
            onDraftTextChange={onDraftTextChange}
            onCommitChars={onCommitChars}
            onBackspaceEmpty={onClearCell}
          />
        </div>
      </div>

      {/* 右カラム：ヨコのカギ・タテのカギ一覧（連動ハイライト付き） */}
      <div className="flex flex-col gap-4 lg:col-span-5">
        <ClueListCard
          title="ヨコのカギ"
          direction="across"
          clues={boardData.clues.across}
          words={wordData.acrossWords}
          activeWordNumber={activeWords.acrossWord?.number}
          onSelectClue={(wordInfo, dir) => {
            onSelectCell(wordInfo.startRow, wordInfo.startCol);
            onSelectDirection(dir);
            focusCrosswordBoardInput(inputRef.current);
          }}
        />

        <ClueListCard
          title="タテのカギ"
          direction="down"
          clues={boardData.clues.down}
          words={wordData.downWords}
          activeWordNumber={activeWords.downWord?.number}
          onSelectClue={(wordInfo, dir) => {
            onSelectCell(wordInfo.startRow, wordInfo.startCol);
            onSelectDirection(dir);
            focusCrosswordBoardInput(inputRef.current);
          }}
        />
      </div>
    </section>
  );
}
