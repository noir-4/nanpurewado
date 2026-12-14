'use client';

import { useCallback, useState } from 'react';

const DEFAULT_MAX_HISTORY = 100;

export function isUndoShortcut(e: KeyboardEvent): boolean {
  return (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z';
}

/**
 * 汎用的な「1手戻す（Undo）」履歴スタックフック。
 * 最大件数を超えた古い履歴は自動的に切り捨てる。
 */
export function useUndoHistory<T>(maxSize: number = DEFAULT_MAX_HISTORY) {
  const [history, setHistory] = useState<T[]>([]);

  const push = useCallback(
    (snapshot: T) => {
      setHistory((prev) => {
        const next = [...prev, snapshot];
        return next.length > maxSize ? next.slice(next.length - maxSize) : next;
      });
    },
    [maxSize]
  );

  const pop = useCallback((): T | undefined => {
    if (history.length === 0) return undefined;
    const latest = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    return latest;
  }, [history]);

  const replaceAll = useCallback(
    (updater: (prev: T[]) => T[]) => {
      setHistory((prev) => {
        const next = updater(prev);
        return next.length > maxSize ? next.slice(next.length - maxSize) : next;
      });
    },
    [maxSize]
  );

  const clear = useCallback(() => {
    setHistory([]);
  }, []);

  return {
    canUndo: history.length > 0,
    push,
    pop,
    replaceAll,
    clear,
  };
}
