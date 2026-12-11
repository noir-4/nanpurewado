export const SITE_NAME = 'ナンプレ＆クロスワード広場';
export const SITE_SHORT_NAME = 'ナンプレ広場';
export const SITE_TAGLINE = 'みんなで作って遊べるパズル共有サイト';
export const SITE_DEFAULT_TITLE = `${SITE_NAME} | ${SITE_TAGLINE}`;
export const SITE_DESCRIPTION =
  '「ナンプレ（数独）」と「クロスワード」を無料・登録不要で作成・公開し、友達や家族、全国のユーザーと皆で遊べるWebパズル共有サイト。URLシェアで出題し合えるほか、唯一解ソルバー・自動採番・途中セーブ機能も搭載。';

export const SITE_KEYWORDS = [
  'ナンプレ',
  '数独',
  'クロスワード',
  'みんなで遊べる',
  '皆で遊べる',
  '友達と遊べる',
  '無料パズル',
  'ブラウザゲーム',
  '脳トレ',
  'ナンプレ 作成',
  'クロスワード 作成',
  'パズル 出題',
  '唯一解',
  'パズル共有',
];

const FALLBACK_SITE_URL = 'https://nanpure-kurosuwado.com';

/**
 * サイトのベースURLを解決する。
 * NEXT_PUBLIC_SITE_URL が設定されている場合はそれを優先し、
 * Firebase App Hosting 等で未設定時は安全なフォールバックURLを返す。
 */
export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    FALLBACK_SITE_URL;

  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, '');
}

export function getAbsoluteUrl(path: string): string {
  const base = getSiteUrl();
  if (!path || path === '/') return base;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}
