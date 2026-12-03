/**
 * next/og の ImageResponse 用に Google Fonts から Noto Sans JP のサブセットフォントを取得する。
 * 描画に必要な文字列だけを指定することで数KBに軽量化し、オフライン/タイムアウト時は安全に null を返す。
 */
export async function loadJapaneseOgFont(
  text: string,
  weight: 400 | 700 = 700
): Promise<ArrayBuffer | null> {
  try {
    const uniqueChars = Array.from(new Set(text)).join('');
    if (!uniqueChars) return null;

    const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@${weight}&text=${encodeURIComponent(
      uniqueChars
    )}`;

    const cssRes = await fetch(cssUrl, {
      headers: {
        // TrueType/OpenType (.ttf) を返す User-Agent を指定（Satori は woff2 非対応のため）
        'User-Agent':
          'Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1',
      },
      signal: AbortSignal.timeout(4000),
    });

    if (!cssRes.ok) return null;
    const css = await cssRes.text();
    const match = css.match(
      /src:\s*url\((https:\/\/[^)]+)\)\s*format\(['"]?(?:opentype|truetype)['"]?\)/
    );
    if (!match?.[1]) return null;

    const fontRes = await fetch(match[1], {
      signal: AbortSignal.timeout(4000),
    });
    if (!fontRes.ok) return null;
    return await fontRes.arrayBuffer();
  } catch {
    return null;
  }
}
