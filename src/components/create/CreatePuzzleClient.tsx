'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PuzzleType, SudokuBoardData } from '@/types/puzzle';
import { cloneSudokuBoard, validateUniqueSudoku } from '@/utils/sudokuLogic';
import { validateCrosswordCreation } from '@/utils/crosswordLogic';
import { checkNgWords } from '@/utils/ngWords';
import { getFirebaseFriendlyError } from '@/lib/formatters';
import { useSudokuCreator } from '@/hooks/useSudokuCreator';
import { useCrosswordCreator } from '@/hooks/useCrosswordCreator';
import { SudokuCreator } from '@/components/sudoku/SudokuCreator';
import { ArrowLeft, Grid3X3, Hash } from 'lucide-react';

const CrosswordCreator = dynamic(
  () =>
    import('@/components/crossword/CrosswordCreator').then(
      (m) => m.CrosswordCreator
    ),
  {
    loading: () => (
      <div className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900" />
    ),
  }
);

export function CreatePuzzleClient() {
  const router = useRouter();

  const [puzzleType, setPuzzleType] = useState<PuzzleType>('sudoku');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearError = useCallback(() => setSubmitError(null), []);

  const sudoku = useSudokuCreator({
    isActive: puzzleType === 'sudoku',
    onClearError: clearError,
  });

  const crossword = useCrosswordCreator();

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    const cleanTitle = title.trim();
    const cleanAuthor = author.trim() || '名無しさん';

    if (!cleanTitle) {
      setSubmitError('パズルのタイトルを入力してください。');
      return;
    }

    const metaNg = checkNgWords([cleanTitle, cleanAuthor]);
    if (metaNg.hasNg) {
      setSubmitError(
        `タイトルまたは製作者名に禁止ワード（「${metaNg.matchedWord}」）が含まれているため公開できません。`
      );
      return;
    }

    if (puzzleType === 'sudoku') {
      const validation = validateUniqueSudoku(sudoku.board);
      if (validation.status !== 'unique' || !validation.solution) {
        setSubmitError(`唯一解エラー：${validation.message}`);
        return;
      }

      setIsSubmitting(true);
      try {
        const { puzzleRepository } = await import(
          '@/repositories/puzzleRepository'
        );
        const boardData: SudokuBoardData = {
          initialBoard: cloneSudokuBoard(sudoku.board),
          solutionBoard: cloneSudokuBoard(validation.solution),
        };
        const created = await puzzleRepository.createPuzzle({
          type: 'sudoku',
          title: cleanTitle,
          author: cleanAuthor,
          boardData,
        });
        router.push(`/play/${created.id}`);
      } catch (err) {
        console.error('Failed to publish sudoku puzzle:', err);
        setSubmitError(
          getFirebaseFriendlyError(
            err,
            'パズルの保存中にエラーが発生しました。時間をおいて再度お試しください。'
          )
        );
        setIsSubmitting(false);
      }
      return;
    }

    const cwBoardData = crossword.buildBoardData();
    const cwCheck = validateCrosswordCreation(cwBoardData);
    if (!cwCheck.valid) {
      setSubmitError(cwCheck.message);
      return;
    }

    const allTextsToCheck: string[] = [
      ...crossword.numbered.acrossWords.map((w) => w.answer),
      ...crossword.numbered.downWords.map((w) => w.answer),
      ...cwBoardData.clues.across.map((c) => c.text),
      ...cwBoardData.clues.down.map((c) => c.text),
    ];
    const cwNg = checkNgWords(allTextsToCheck);
    if (cwNg.hasNg) {
      setSubmitError(
        `盤面の言葉またはヒント文に禁止ワード（「${cwNg.matchedWord}」）が含まれているため公開できません。`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const { puzzleRepository } = await import(
        '@/repositories/puzzleRepository'
      );
      const created = await puzzleRepository.createPuzzle({
        type: 'crossword',
        title: cleanTitle,
        author: cleanAuthor,
        boardData: cwBoardData,
      });
      router.push(`/play/${created.id}`);
    } catch (err) {
      console.error('Failed to publish crossword puzzle:', err);
      setSubmitError(
        getFirebaseFriendlyError(
          err,
          'パズルの保存中にエラーが発生しました。時間をおいて再度お試しください。'
        )
      );
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* 上部ナビ */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>一覧へ</span>
        </Link>
      </div>

      {/* ページ見出し & パズル種別選択 */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-100">
          パズルを作る
        </h1>

        {/* パズル種別切替タブ */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1 sm:max-w-md sm:gap-2 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => {
              setPuzzleType('sudoku');
              clearError();
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-bold whitespace-nowrap transition sm:gap-2 sm:px-3 sm:text-sm ${
              puzzleType === 'sudoku'
                ? 'bg-white text-sky-700 dark:bg-slate-900 dark:text-sky-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Grid3X3 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span>ナンプレ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPuzzleType('crossword');
              clearError();
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-bold whitespace-nowrap transition sm:gap-2 sm:px-3 sm:text-sm ${
              puzzleType === 'crossword'
                ? 'bg-white text-indigo-700 dark:bg-slate-900 dark:text-indigo-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Hash className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span>クロスワード</span>
          </button>
        </div>

        {/* タイトル・製作者名入力 */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="puzzle-title-input"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              タイトル（必須）
            </label>
            <input
              id="puzzle-title-input"
              type="text"
              maxLength={50}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                puzzleType === 'sudoku'
                  ? '例：日曜日のナンプレ'
                  : '例：どうぶつクロス（4×4）'
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="puzzle-author-input"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              作者名（任意）
            </label>
            <input
              id="puzzle-author-input"
              type="text"
              maxLength={25}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="名無しさん"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-slate-900"
            />
          </div>
        </div>
      </section>

      {/* ナンプレ作成エディタ */}
      {puzzleType === 'sudoku' && (
        <SudokuCreator
          mode={sudoku.mode}
          freeSubMode={sudoku.freeSubMode}
          board={sudoku.board}
          carveBaseSolution={sudoku.carveBaseSolution}
          freeGhostBoard={sudoku.freeGhostBoard}
          duplicates={sudoku.duplicates}
          validation={sudoku.validation}
          selected={sudoku.selected}
          submitError={submitError}
          isSubmitting={isSubmitting}
          onSwitchMode={sudoku.switchMode}
          onSetFreeSubMode={sudoku.setFreeSubMode}
          onCellClick={sudoku.handleCellClick}
          onRegenerateCarveBase={sudoku.regenerateCarveBase}
          onFreeInput={sudoku.handleFreeInput}
          onToggleFreeHole={sudoku.toggleFreeHole}
          onResetFreeBoard={sudoku.resetFreeBoard}
          onPublish={handlePublish}
        />
      )}

      {/* クロスワード作成エディタ */}
      {puzzleType === 'crossword' && (
        <CrosswordCreator
          rows={crossword.rows}
          cols={crossword.cols}
          rawGrid={crossword.rawGrid}
          numbered={crossword.numbered}
          isolatedSet={crossword.isolatedSet}
          selected={crossword.selected}
          toolMode={crossword.toolMode}
          direction={crossword.direction}
          draftText={crossword.draftText}
          acrossClues={crossword.acrossClues}
          downClues={crossword.downClues}
          validation={crossword.validation}
          submitError={submitError}
          isSubmitting={isSubmitting}
          inputRef={crossword.inputRef}
          onResize={crossword.resize}
          onLoadTemplate={crossword.loadTemplate}
          onSetToolMode={crossword.setToolMode}
          onToggleDirection={crossword.toggleDirection}
          onSelectCell={crossword.selectCell}
          onToggleBlack={crossword.toggleBlack}
          onDraftTextChange={crossword.setDraftText}
          onCommitChars={crossword.commitChars}
          onBackspaceEmpty={crossword.backspaceEmpty}
          onArrowKey={crossword.handleArrowKey}
          onUpdateAcrossClue={crossword.updateAcrossClue}
          onUpdateDownClue={crossword.updateDownClue}
          onPublish={handlePublish}
        />
      )}
    </div>
  );
}
