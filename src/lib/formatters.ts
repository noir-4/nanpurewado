export function formatJapaneseDate(
  iso: string,
  monthStyle: 'numeric' | 'short' = 'short'
): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat('ja-JP', {
      year: 'numeric',
      month: monthStyle,
      day: 'numeric',
      timeZone: 'Asia/Tokyo',
    }).format(d);
  } catch {
    return iso;
  }
}

export function formatElapsedTime(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatClearRate(playCount: number, clearCount: number): string {
  if (playCount <= 0) return '0%';
  const rate = Math.min(100, Math.round((clearCount / playCount) * 100));
  return `${rate}%`;
}

export function getFirebaseFriendlyError(
  err: unknown,
  fallbackMessage: string
): string {
  if (err instanceof Error && err.message.includes('Firebase')) {
    return err.message;
  }
  return fallbackMessage;
}
