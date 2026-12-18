'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  BasePuzzle,
  isCrosswordPuzzle,
  isSudokuPuzzle,
} from '@/types/puzzle';
import { REPORT_HIDE_THRESHOLD } from '@/repositories/puzzleRepository';
import {
  formatElapsedTime,
  formatJapaneseDate,
  getFirebaseFriendlyError,
} from '@/lib/formatters';
import {
  isPuzzleFavorited,
  loadPlayProgress,
  playTrackingFlags,
  savePlayProgress,
  toggleFavoritePuzzle,
} from '@/lib/playStorage';
import { useSudokuPlay } from '@/hooks/useSudokuPlay';
import { useCrosswordPlay } from '@/hooks/useCrosswordPlay';
import { usePageLeaveEffect } from '@/hooks/usePageLeaveEffect';
import { AdBanner } from '@/components/AdBanner';
import {
  ArrowLeft,
  Flag,
  RotateCcw,
  User,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Copy,
  Check,
  Star,
} from 'lucide-react';

const SudokuPlayPanel = dynamic(() =>
  import('@/components/sudoku/SudokuPlayPanel').then((m) => m.SudokuPlayPanel)
);

const CrosswordPlayPanel = dynamic(() =>
  import('@/components/crossword/CrosswordPlayPanel').then(
    (m) => m.CrosswordPlayPanel
  )
);

const ClearModal = dynamic(
  () => import('@/components/play/ClearModal').then((m) => m.ClearModal),
  { ssr: false }
);

async function loadPuzzleRepository() {
  const { puzzleRepository } = await import('@/repositories/puzzleRepository');
  return puzzleRepository;
}

interface PlayMessageCardProps {
  title: string;
  description: string;
  tone: 'error' | 'neutral';
}

function PlayMessageCard({ title, description, tone }: PlayMessageCardProps) {
  const isError = tone === 'error';
  return (
    <div
      className={`mx-auto max-w-xl rounded-xl border p-10 text-center ${
        isError
          ? 'border-rose-200 bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/40'
          : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
      }`}
    >
      <h1
        className={`text-lg font-bold ${
          isError
            ? 'text-rose-900 dark:text-rose-200'
            : 'text-slate-900 dark:text-slate-100'
        }`}
      >
        {title}
      </h1>
      <p
        className={`mt-2 text-xs ${
          isError
            ? 'text-rose-700 dark:text-rose-300'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        {description}
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-700"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>トップページへ戻る</span>
      </Link>
    </div>
  );
}

interface PlayActionBarProps {
  isFavorite: boolean;
  copiedUrl: boolean;
  hasReported: boolean;
  onToggleFavorite: () => void;
  onCopyUrl: () => void;
  onReset: () => void;
  onReport: () => void;
}

function PlayActionBar({
  isFavorite,
  copiedUrl,
  hasReported,
  onToggleFavorite,
  onCopyUrl,
  onReset,
  onReport,
}: PlayActionBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>一覧へ</span>
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={isFavorite}
          onClick={onToggleFavorite}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
            isFavorite
              ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-950'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Star
            className={`h-3.5 w-3.5 ${
              isFavorite ? 'fill-current text-amber-500 dark:text-amber-400' : ''
            }`}
          />
          <span>{isFavorite ? 'お気に入り済み' : 'お気に入り'}</span>
        </button>
        <button
          type="button"
          onClick={onCopyUrl}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {copiedUrl ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-700 dark:text-emerald-400">
                コピー済み
              </span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>URLコピー</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>やり直す</span>
        </button>

        <button
          type="button"
          disabled={hasReported}
          onClick={onReport}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
            hasReported
              ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600'
              : 'border-rose-200 bg-white text-rose-700 hover:bg-rose-50 dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-950/50'
          }`}
        >
          <Flag className="h-3.5 w-3.5" />
          <span>{hasReported ? '報告済み' : '報告'}</span>
        </button>
      </div>
    </div>
  );
}

interface PuzzleInfoHeaderProps {
  puzzle: BasePuzzle;
  elapsedSeconds: number;
  isCleared: boolean;
}

function PuzzleInfoHeader({
  puzzle,
  elapsedSeconds,
  isCleared,
}: PuzzleInfoHeaderProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                isSudokuPuzzle(puzzle)
                  ? 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                  : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
              }`}
            >
              {isSudokuPuzzle(puzzle) ? 'ナンプレ（数独）' : 'クロスワード'}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <Clock className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span>{formatElapsedTime(elapsedSeconds)}</span>
            </span>
            {isCleared && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>クリア済み！</span>
              </span>
            )}
          </div>
          <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-100">
            {puzzle.title}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <User className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
              <span>{puzzle.author}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
              <time dateTime={puzzle.createdAt}>
                {formatJapaneseDate(puzzle.createdAt, 'numeric')}
              </time>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-lg bg-slate-50 px-3.5 py-2 text-xs dark:bg-slate-800/80">
          <div>
            <span className="text-slate-500 dark:text-slate-400">プレイ人数: </span>
            <strong className="font-bold text-slate-800 dark:text-slate-100">
              {puzzle.playCount}人
            </strong>
          </div>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <span className="text-slate-500 dark:text-slate-400">クリア人数: </span>
            <strong className="font-bold text-emerald-700 dark:text-emerald-400">
              {puzzle.clearCount}人
            </strong>
          </div>
        </div>
      </div>
    </section>
  );
}

interface PlayPuzzleClientProps {
  puzzleId: string;
  initialPuzzle: BasePuzzle | null;
  initialLoaded: boolean;
}

export function PlayPuzzleClient({
  puzzleId,
  initialPuzzle,
  initialLoaded,
}: PlayPuzzleClientProps) {
  const router = useRouter();

  const [puzzle, setPuzzle] = useState<BasePuzzle | null>(initialPuzzle);
  const [isLoading, setIsLoading] = useState(!initialLoaded);
  const [hasRestoredProgress, setHasRestoredProgress] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isCleared, setIsCleared] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [hasReported, setHasReported] = useState(false);
  const [reportMessage, setReportMessage] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const elapsedSecondsRef = useRef(0);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (!puzzleId) return;
    const syncFavorite = () => {
      setIsFavorite(isPuzzleFavorited(puzzleId));
    };
    syncFavorite();
    window.addEventListener('focus', syncFavorite);
    window.addEventListener('storage', syncFavorite);
    return () => {
      window.removeEventListener('focus', syncFavorite);
      window.removeEventListener('storage', syncFavorite);
    };
  }, [puzzleId]);

  useEffect(() => {
    elapsedSecondsRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  const triggerClear = useCallback(async () => {
    if (isCleared || !puzzle) return;
    setIsCleared(true);
    setShowClearModal(true);

    if (!playTrackingFlags.hasCleared(puzzle.id)) {
      playTrackingFlags.markCleared(puzzle.id);
      setPuzzle((prev) =>
        prev ? { ...prev, clearCount: prev.clearCount + 1 } : prev
      );
      try {
        const puzzleRepository = await loadPuzzleRepository();
        await puzzleRepository.incrementClearCount(puzzle.id, puzzle.type);
      } catch (err) {
        console.error('Failed to increment clear count:', err);
        playTrackingFlags.unmarkCleared(puzzle.id);
        setPuzzle((prev) =>
          prev
            ? { ...prev, clearCount: Math.max(0, prev.clearCount - 1) }
            : prev
        );
      }
    }
  }, [isCleared, puzzle]);

  const sudokuPuzzle = puzzle && isSudokuPuzzle(puzzle) ? puzzle : null;
  const crosswordPuzzle = puzzle && isCrosswordPuzzle(puzzle) ? puzzle : null;

  const sudoku = useSudokuPlay({
    puzzle: sudokuPuzzle,
    onClear: triggerClear,
  });

  const crossword = useCrosswordPlay({
    puzzle: crosswordPuzzle,
    onClear: triggerClear,
  });

  const { restore: restoreSudoku, reset: resetSudoku } = sudoku;
  const { restore: restoreCrossword, reset: resetCrossword } = crossword;

  // 初期ロード・途中セーブデータの即時復元・プレイ人数加算（バックグラウンド非同期）
  useEffect(() => {
    if (!puzzleId) return;
    let mounted = true;
    setHasRestoredProgress(false);

    async function init() {
      let data: BasePuzzle | null = initialPuzzle;

      if (!initialLoaded) {
        setIsLoading(true);
        setLoadError(null);
        try {
          const puzzleRepository = await loadPuzzleRepository();
          data = await puzzleRepository.getPuzzleById(puzzleId);
        } catch (err) {
          console.error('Failed to load puzzle:', err);
          if (mounted) {
            setLoadError(
              getFirebaseFriendlyError(
                err,
                'パズルの読み込みに失敗しました。時間をおいて再度お試しください。'
              )
            );
            setPuzzle(null);
            setIsLoading(false);
          }
          return;
        }
      }

      if (!mounted) return;

      if (!data) {
        setPuzzle(null);
        setIsLoading(false);
        return;
      }

      if (playTrackingFlags.hasReported(puzzleId)) {
        setHasReported(true);
      }

      // まずパズル表示とローカル進捗復元を即時完了させ、Firestore通信でUIをブロックしない
      const shouldIncrementPlay = !playTrackingFlags.hasPlayed(puzzleId);
      const currentPuzzle: BasePuzzle = {
        ...data,
        playCount: shouldIncrementPlay ? data.playCount + 1 : data.playCount,
      };
      setPuzzle(currentPuzzle);

      const savedProgress = loadPlayProgress(puzzleId);
      const restoredMeta = isSudokuPuzzle(currentPuzzle)
        ? restoreSudoku(currentPuzzle.boardData, savedProgress)
        : restoreCrossword(currentPuzzle.boardData, savedProgress);

      elapsedSecondsRef.current = restoredMeta.elapsedSeconds;
      setElapsedSeconds(restoredMeta.elapsedSeconds);
      setIsCleared(restoredMeta.isCleared);
      setHasRestoredProgress(true);
      setIsLoading(false);

      if (shouldIncrementPlay) {
        playTrackingFlags.markPlayed(puzzleId);
        const targetType = data.type;
        void (async () => {
          try {
            const puzzleRepository = await loadPuzzleRepository();
            await puzzleRepository.incrementPlayCount(puzzleId, targetType);
          } catch (err) {
            console.error('Failed to increment play count:', err);
            playTrackingFlags.unmarkPlayed(puzzleId);
            if (mounted) {
              setPuzzle((prev) =>
                prev
                  ? { ...prev, playCount: Math.max(0, prev.playCount - 1) }
                  : prev
              );
            }
          }
        })();
      }
    }

    init();
    return () => {
      mounted = false;
    };
  }, [puzzleId, initialPuzzle, initialLoaded, restoreSudoku, restoreCrossword]);

  // プレイタイム計測タイマー（進捗復元後〜クリア前まで1秒ごと）
  useEffect(() => {
    if (isLoading || !hasRestoredProgress || !puzzle || isCleared) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isLoading, hasRestoredProgress, puzzle, isCleared]);

  const persistProgress = useCallback(() => {
    if (isLoading || !hasRestoredProgress || !puzzle || !puzzleId) return;
    savePlayProgress(puzzleId, {
      type: puzzle.type,
      sudokuBoard: isSudokuPuzzle(puzzle) ? sudoku.board : undefined,
      sudokuNotes: isSudokuPuzzle(puzzle) ? sudoku.notes : undefined,
      sudokuHintsUsed: isSudokuPuzzle(puzzle) ? sudoku.hintsUsed : undefined,
      sudokuHintedCells: isSudokuPuzzle(puzzle)
        ? sudoku.hintedCells
        : undefined,
      cwInputs: isCrosswordPuzzle(puzzle) ? crossword.inputs : undefined,
      elapsedSeconds: elapsedSecondsRef.current,
      isCleared,
    });
  }, [
    isLoading,
    hasRestoredProgress,
    puzzle,
    puzzleId,
    sudoku.board,
    sudoku.notes,
    sudoku.hintsUsed,
    sudoku.hintedCells,
    crossword.inputs,
    isCleared,
  ]);

  // 盤面・メモ・クリア状態の変化時は即時に自動セーブ
  useEffect(() => {
    persistProgress();
  }, [persistProgress]);

  // 経過秒数は5秒ごと＋ページ離脱時に保存し、毎秒の同期localStorage書き込み負荷を軽減
  useEffect(() => {
    if (isLoading || !hasRestoredProgress || !puzzle || !puzzleId) return;
    if (elapsedSeconds > 0 && elapsedSeconds % 5 === 0) {
      persistProgress();
    }
  }, [
    elapsedSeconds,
    isLoading,
    hasRestoredProgress,
    puzzle,
    puzzleId,
    persistProgress,
  ]);

  usePageLeaveEffect(
    persistProgress,
    !isLoading && hasRestoredProgress && Boolean(puzzle) && Boolean(puzzleId)
  );

  async function handleReportPuzzle() {
    if (!puzzle || hasReported) return;
    const confirmed = window.confirm(
      'このパズルに不適切な表現やルール違反が含まれていますか？運営へ問題を報告します。'
    );
    if (!confirmed) return;

    try {
      const puzzleRepository = await loadPuzzleRepository();
      const newReportCount = await puzzleRepository.incrementReportCount(
        puzzle.id,
        puzzle.type
      );
      playTrackingFlags.markReported(puzzle.id);
      setHasReported(true);

      if (newReportCount >= REPORT_HIDE_THRESHOLD) {
        void fetch('/api/puzzles/revalidate', {
          method: 'POST',
          keepalive: true,
        }).catch(() => {});
        setReportMessage(
          'ご報告ありがとうございます。通報数が基準値に達したため、このパズルは非公開となり確認用リストへ移動されました。'
        );
        setTimeout(() => {
          router.push('/');
        }, 2000);
      } else {
        setReportMessage('問題を報告しました。ご協力ありがとうございます。');
      }
    } catch (err) {
      console.error('Failed to report puzzle:', err);
      setReportMessage(
        '問題の報告に失敗しました。時間をおいて再度お試しください。'
      );
    }
  }

  function handleResetPuzzle() {
    if (!puzzle) return;
    if (isCleared) {
      elapsedSecondsRef.current = 0;
      setElapsedSeconds(0);
    }
    setIsCleared(false);
    if (isSudokuPuzzle(puzzle)) {
      resetSudoku(puzzle.boardData, { resetHints: isCleared });
    } else {
      resetCrossword(puzzle.boardData);
    }
  }

  function handleToggleFavorite() {
    if (!puzzleId) return;
    setIsFavorite(toggleFavoritePuzzle(puzzleId));
  }

  async function handleCopyShareUrl() {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // clipboard unavailable
    }
  }

  function handleShareOnX() {
    if (!puzzle || typeof window === 'undefined') return;
    const typeLabel = isSudokuPuzzle(puzzle) ? 'ナンプレ' : 'クロスワード';
    const text = isCleared
      ? `【${typeLabel}】「${puzzle.title}」（作：${puzzle.author}）をタイム ${formatElapsedTime(elapsedSeconds)} でクリアしました！ #ナンプレクロスワード広場`
      : `【${typeLabel}】「${puzzle.title}」（作：${puzzle.author}）に挑戦中！ #ナンプレクロスワード広場`;
    const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      text
    )}&url=${encodeURIComponent(window.location.href)}`;
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900" />
        <div className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900" />
      </div>
    );
  }

  if (loadError) {
    return (
      <PlayMessageCard
        title="パズルを読み込めませんでした"
        description={loadError}
        tone="error"
      />
    );
  }

  if (!puzzle) {
    return (
      <PlayMessageCard
        title="パズルが見つかりませんでした"
        description="削除されたか、URLが正しくない可能性があります。"
        tone="neutral"
      />
    );
  }

  return (
    <div className="space-y-5">
      <PlayActionBar
        isFavorite={isFavorite}
        copiedUrl={copiedUrl}
        hasReported={hasReported}
        onToggleFavorite={handleToggleFavorite}
        onCopyUrl={handleCopyShareUrl}
        onReset={handleResetPuzzle}
        onReport={handleReportPuzzle}
      />

      {reportMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{reportMessage}</span>
        </div>
      )}

      <PuzzleInfoHeader
        puzzle={puzzle}
        elapsedSeconds={elapsedSeconds}
        isCleared={isCleared}
      />

      {/* ナンプレ プレイ画面 */}
      {sudokuPuzzle && (
        <SudokuPlayPanel
          board={sudoku.board}
          initialBoard={sudoku.effectiveInitialBoard}
          notes={sudoku.notes}
          duplicates={sudoku.duplicates}
          selected={sudoku.selected}
          isNoteMode={sudoku.isNoteMode}
          canUndo={sudoku.canUndo}
          canHint={sudoku.canHint}
          hintsRemaining={sudoku.hintsRemaining}
          hintLimit={sudoku.hintLimit}
          onSelectCell={(r, c) => sudoku.setSelected({ r, c })}
          onToggleNoteMode={sudoku.setIsNoteMode}
          onInputNumber={sudoku.handleInput}
          onUndo={sudoku.handleUndo}
          onHint={sudoku.handleHint}
        />
      )}

      {/* クロスワード プレイ画面 */}
      {crosswordPuzzle && crossword.wordData && (
        <CrosswordPlayPanel
          boardData={crosswordPuzzle.boardData}
          wordData={crossword.wordData}
          inputs={crossword.inputs}
          selected={crossword.selected}
          direction={crossword.direction}
          draftText={crossword.draftText}
          activeWords={crossword.activeWords}
          canUndo={crossword.canUndo}
          inputRef={crossword.inputRef}
          onSelectCell={crossword.selectCell}
          onToggleDirection={crossword.toggleDirection}
          onSelectDirection={crossword.setDirection}
          onDraftTextChange={crossword.setDraftText}
          onCommitChars={crossword.handleCharInput}
          onClearCell={crossword.handleClearCell}
          onUndo={crossword.handleUndo}
        />
      )}

      {/* プレイ画面下部広告枠 */}
      <AdBanner slot="play-bottom" />

      {/* クリア演出モーダル */}
      {showClearModal && (
        <ClearModal
          title={puzzle.title}
          formattedTime={formatElapsedTime(elapsedSeconds)}
          playCount={puzzle.playCount}
          clearCount={puzzle.clearCount}
          copiedUrl={copiedUrl}
          onCopyUrl={handleCopyShareUrl}
          onShareOnX={handleShareOnX}
          onClose={() => setShowClearModal(false)}
        />
      )}
    </div>
  );
}
