'use client';

import { useEffect, useRef } from 'react';

/**
 * ページ離脱（pagehide）やタブ非表示（visibilitychange: hidden）時に
 * コールバックを安全に実行する共通フック（途中セーブ・下書き保存用）。
 */
export function usePageLeaveEffect(
  onLeave: () => void,
  enabled: boolean = true
): void {
  const callbackRef = useRef(onLeave);

  useEffect(() => {
    callbackRef.current = onLeave;
  }, [onLeave]);

  useEffect(() => {
    if (!enabled) return;

    const handlePageHide = () => {
      callbackRef.current();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        callbackRef.current();
      }
    };

    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled]);
}
