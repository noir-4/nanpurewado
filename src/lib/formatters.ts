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

export function getErrorCode(err: unknown): string {
  return typeof err === 'object' && err !== null && 'code' in err
    ? String((err as { code?: unknown }).code ?? '')
    : '';
}

export function getFirebaseFriendlyError(
  err: unknown,
  fallbackMessage: string
): string {
  const code = getErrorCode(err);

  if (code === 'daily-post-limit-exceeded' && err instanceof Error) {
    return err.message;
  }

  if (
    code === 'auth/operation-not-allowed' ||
    code === 'auth/admin-restricted-operation' ||
    code === 'auth/configuration-not-found'
  ) {
    return '匿名認証が有効になっていないため利用できません。Firebase コンソール（Authentication → Sign-in method）で匿名ログインを有効にしてください。';
  }

  if (code === 'auth/unauthorized-domain') {
    return 'このドメインは Firebase Authentication の承認済みドメインに登録されていません。Firebase コンソールでドメインを追加してください。';
  }

  if (code === 'permission-denied') {
    return '投稿が許可されませんでした。本日の投稿上限（1日10問まで）に達しているか、Firebaseルールの反映が必要です。';
  }

  if (err instanceof Error && err.message.includes('Firebase')) {
    return err.message;
  }
  return fallbackMessage;
}
