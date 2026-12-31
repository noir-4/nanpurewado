'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { PuzzleType, SudokuBoardData } from '@/types/puzzle';
import type {
  CreatePuzzleInput,
  DailyPostQuotaStatus,
} from '@/repositories/puzzleRepository';
import { cloneSudokuBoard, validateUniqueSudoku } from '@/utils/sudokuLogic';
import { validateCrosswordCreation } from '@/utils/crosswordLogic';
import { checkNgWords } from '@/utils/ngWords';
import { getErrorCode, getFirebaseFriendlyError } from '@/lib/formatters';
import { useSudokuCreator } from '@/hooks/useSudokuCreator';
import { useCrosswordCreator } from '@/hooks/useCrosswordCreator';
import { useCreateDraft } from '@/hooks/useCreateDraft';
import { SudokuCreator } from '@/components/sudoku/SudokuCreator';
import {
  PublishSuccessModal,
  type PublishedPuzzleInfo,
} from '@/components/create/PublishSuccessModal';
import { ArrowLeft, ArrowRight, BookOpen, Grid3X3, Hash, Trash2 } from 'lucide-react';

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
  const [puzzleType, setPuzzleType] = useState<PuzzleType>('sudoku');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [publishedPuzzle, setPublishedPuzzle] =
    useState<PublishedPuzzleInfo | null>(null);
  const [dailyQuota, setDailyQuota] = useState<DailyPostQuotaStatus | null>(
    null
  );
  const [isLoadingQuota, setIsLoadingQuota] = useState(true);
  const [quotaError, setQuotaError] = useState<string | null>(null);

  const isDailyLimitReached = dailyQuota !== null && dailyQuota.remaining <= 0;

  useEffect(() => {
    let active = true;
    setIsLoadingQuota(true);
    setQuotaError(null);
    (async () => {
      try {
        const { puzzleRepository } = await import(
          '@/repositories/puzzleRepository'
        );
        const status = await puzzleRepository.getDailyPostQuota();
        if (active) {
          setDailyQuota(status);
        }
      } catch (err) {
        console.warn('Failed to fetch daily post quota:', err);
        if (active) {
          setQuotaError(
            getFirebaseFriendlyError(
              err,
              '本日の投稿枠を確認できませんでした。'
            )
          );
        }
      } finally {
        if (active) {
          setIsLoadingQuota(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const clearError = useCallback(() => setSubmitError(null), []);

  const sudoku = useSudokuCreator({
    isActive: puzzleType === 'sudoku',
    onClearError: clearError,
  });

  const crossword = useCrosswordCreator();

  const handleRestoreMeta = useCallback(
    (meta: { puzzleType?: PuzzleType; title?: string; author?: string }) => {
      if (meta.puzzleType) setPuzzleType(meta.puzzleType);
      if (meta.title !== undefined) setTitle(meta.title);
      if (meta.author !== undefined) setAuthor(meta.author);
    },
    []
  );

  const handleResetAll = useCallback(() => {
    setTitle('');
    setAuthor('');
    setSubmitError(null);
    sudoku.initFresh();
    crossword.resetDraft();
  }, [sudoku.initFresh, crossword.resetDraft]);

  const {
    draftNotice,
    dismissDraftNotice,
    clearAfterPublish,
    discardDraft,
  } = useCreateDraft({
    puzzleType,
    title,
    author,
    sudokuDraft: {
      mode: sudoku.mode,
      freeSubMode: sudoku.freeSubMode,
      board: sudoku.board,
      carveBaseSolution: sudoku.carveBaseSolution,
      freeGhostBoard: sudoku.freeGhostBoard,
    },
    crosswordDraft: {
      rows: crossword.rows,
      cols: crossword.cols,
      rawGrid: crossword.rawGrid,
      acrossClues: crossword.acrossClues,
      downClues: crossword.downClues,
    },
    onRestoreMeta: handleRestoreMeta,
    onRestoreSudoku: sudoku.restoreDraft,
    onInitFreshSudoku: sudoku.initFresh,
    onRestoreCrossword: crossword.restoreDraft,
    onResetAll: handleResetAll,
  });

  async function publishPuzzle(input: CreatePuzzleInput) {
    setIsSubmitting(true);
    let timeoutId: number | undefined;
    try {
      const { puzzleRepository } = await import(
        '@/repositories/puzzleRepository'
      );
      const created = await Promise.race([
        puzzleRepository.createPuzzle(input),
        new Promise<never>((_, reject) => {
          timeoutId = window.setTimeout(() => {
            reject(
              new Error(
                '通信がタイムアウトしました。通信環境をご確認のうえ再度お試しください。'
              )
            );
          }, 20000);
        }),
      ]);
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      clearAfterPublish();
      // キャッシュ更新は非同期で実行
      void fetch('/api/puzzles/revalidate', {
        method: 'POST',
        keepalive: true,
      }).catch(() => {});
      setDailyQuota((prev) => {
        if (!prev) return prev;
        const used = Math.min(prev.limit, prev.used + 1);
        return {
          used,
          limit: prev.limit,
          remaining: Math.max(0, prev.limit - used),
        };
      });
      setPublishedPuzzle({
        id: created.id,
        type: created.type,
        title: created.title,
        author: created.author,
      });
      setIsSubmitting(false);
    } catch (err) {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      console.error(`Failed to publish ${input.type} puzzle:`, err);
      if (getErrorCode(err) === 'daily-post-limit-exceeded') {
        setDailyQuota((prev) => {
          const limit = prev?.limit ?? 10;
          return { used: limit, limit, remaining: 0 };
        });
      }
      setSubmitError(
        getFirebaseFriendlyError(
          err,
          err instanceof Error && err.message.includes('タイムアウト')
            ? err.message
            : 'パズルの保存中にエラーが発生しました。時間をおいて再度お試しください。'
        )
      );
      setIsSubmitting(false);
    }
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    if (isDailyLimitReached) {
      setSubmitError(
        `本日の投稿上限（1日${dailyQuota.limit}問まで）に達しました。日本時間の0時以降にまた投稿できます。`
      );
      return;
    }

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

      const boardData: SudokuBoardData = {
        initialBoard: cloneSudokuBoard(sudoku.board),
        solutionBoard: cloneSudokuBoard(validation.solution),
      };
      await publishPuzzle({
        type: 'sudoku',
        title: cleanTitle,
        author: cleanAuthor,
        boardData,
      });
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

    await publishPuzzle({
      type: 'crossword',
      title: cleanTitle,
      author: cleanAuthor,
      boardData: cwBoardData,
    });
  }

  const handleClosePublishModal = useCallback(() => {
    setPublishedPuzzle(null);
    clearAfterPublish();
    handleResetAll();
  }, [clearAfterPublish, handleResetAll]);

  return (
    <div className="space-y-6">
      {/* 上部ナビ */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>一覧へ</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            下書き自動保存中
          </span>
          <button
            type="button"
            onClick={discardDraft}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-rose-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>下書きクリア</span>
          </button>
        </div>
      </div>

      {draftNotice && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs font-medium text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/50 dark:text-sky-200">
          <span>{draftNotice}</span>
          <button
            type="button"
            onClick={dismissDraftNotice}
            className="shrink-0 text-[11px] font-bold text-sky-700 hover:underline dark:text-sky-300"
          >
            閉じる
          </button>
        </div>
      )}

      {/* ページ見出し & パズル種別選択 */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-100">
            パズルを作る
          </h1>

          {dailyQuota ? (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-sm font-bold sm:px-4 sm:py-2 sm:text-base ${
                isDailyLimitReached
                  ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300'
                  : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {isDailyLimitReached ? (
                `本日の投稿上限（${dailyQuota.limit}問）に到達`
              ) : (
                <>
                  <span>本日の残り投稿枠：</span>
                  <span className="text-base font-extrabold tabular-nums sm:text-lg">
                    {dailyQuota.remaining}
                  </span>
                  <span className="tabular-nums">/ {dailyQuota.limit}問</span>
                </>
              )}
            </span>
          ) : isLoadingQuota ? (
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-medium text-slate-400 sm:px-4 sm:py-2 sm:text-base dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500">
              本日の投稿枠を確認中...
            </span>
          ) : null}
        </div>

        {quotaError && !dailyQuota && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200">
            {quotaError}
          </div>
        )}

        {isDailyLimitReached && (
          <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
            本日の投稿上限（1日{dailyQuota.limit}
            問）に達しました。日本時間の0時以降にまた投稿できます。
          </div>
        )}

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
          isDailyLimitReached={isDailyLimitReached}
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
          isDailyLimitReached={isDailyLimitReached}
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
      {/* 選択中のパズル種別に応じた作成ガイド */}
      <section
        aria-labelledby="create-guide-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="create-guide-heading"
            className="text-base font-bold text-slate-900 dark:text-slate-100"
          >
            {puzzleType === 'sudoku'
              ? 'ナンプレ（数独）作成のポイント'
              : 'クロスワード作成のポイント'}
          </h2>
          <Link
            href="/guide"
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>ガイド一覧</span>
          </Link>
        </div>

        {puzzleType === 'sudoku' ? (
          <div className="mt-3">
            <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
              <li>
                盤面に1〜9を配置すると、答えが1通りだけか（唯一解）を自動で判定します。
              </li>
              <li>
                初期ヒント数は30〜38マス前後が、初心者〜中級者にとって解きやすくおすすめです。
              </li>
              <li>
                作成途中の内容はブラウザに下書き自動保存されるため、途中から再開できます。
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-4">
              <Link
                href="/guide/sudoku-unique-solution"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
              >
                <span>唯一解ナンプレの作り方を詳しく見る</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/guide/sudoku-techniques"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
              >
                <span>中級・上級テクニック解説</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-3">
            <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
              <li>
                3×3〜15×15までサイズ自由。白マスと黒マスを配置するだけでカギ番号が自動採番されます。
              </li>
              <li>
                ひらがな入力はカタカナへ、小文字（ッ・ャ・ュ・ョ等）は通常文字へ自動正規化されます。
              </li>
              <li>
                別の答えが出ない具体的なヒント文（カギ）を書くと、解く人が気持ちよくクリアできます。
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-4">
              <Link
                href="/guide/crossword-grid-design"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-400"
              >
                <span>黒マス配置と盤面設計のコツ</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/guide/crossword-clues"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-400"
              >
                <span>面白いカギ（ヒント文）の書き方</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 公開完了モーダル */}
      {publishedPuzzle && (
        <PublishSuccessModal
          puzzle={publishedPuzzle}
          onClose={handleClosePublishModal}
        />
      )}
    </div>
  );
}
