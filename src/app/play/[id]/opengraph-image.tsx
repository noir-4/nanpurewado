import { ImageResponse } from 'next/og';
import { getServerPuzzleById } from '@/lib/puzzleServer';
import { getPuzzleSummaryStats } from '@/lib/seo';
import { SITE_NAME } from '@/lib/site';
import { loadJapaneseOgFont } from '@/lib/ogFont';

export const alt = `${SITE_NAME} パズルプレイカード`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

interface OgProps {
  params: Promise<{ id: string }>;
}

export default async function PuzzleOpenGraphImage({ params }: OgProps) {
  const { id } = await params;
  const { puzzle } = await getServerPuzzleById(id);

  const isCrossword = puzzle?.type === 'crossword';
  const stats = puzzle ? getPuzzleSummaryStats(puzzle) : null;

  const badgeText = stats ? stats.typeLabel : 'Webパズル';
  const titleText = puzzle ? puzzle.title : 'オリジナルパズルに挑戦！';
  const authorText = puzzle ? `作：${puzzle.author}` : SITE_NAME;
  const specText = stats
    ? `${stats.shortSpec} ・ プレイ人数 ${puzzle!.playCount}人`
    : '無料・登録不要ですぐに遊べます';
  const footerText = `${SITE_NAME} で無料プレイ`;

  const allText = `${badgeText}${titleText}${authorText}${specText}${footerText}`;
  const fontData = await loadJapaneseOgFont(allText, 700);

  const bgGradient = isCrossword
    ? 'linear-gradient(135deg, #312e81 0%, #4f46e5 100%)'
    : 'linear-gradient(135deg, #0369a1 0%, #1d4ed8 100%)';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px 72px',
          background: bgGradient,
          color: '#ffffff',
          fontFamily: fontData ? '"Noto Sans JP", sans-serif' : 'sans-serif',
        }}
      >
        {/* 上部：種別バッジ & グリッド装飾 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: 'rgba(255, 255, 255, 0.18)',
              border: '1px solid rgba(255, 255, 255, 0.35)',
              borderRadius: 999,
              padding: '10px 26px',
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            {badgeText}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              width: 72,
              height: 72,
              gap: 6,
              padding: 10,
              borderRadius: 16,
              background: 'rgba(255, 255, 255, 0.14)',
            }}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
              <div
                key={idx}
                style={{
                  width: 13,
                  height: 13,
                  borderRadius: 3,
                  background:
                    isCrossword && (idx === 1 || idx === 7)
                      ? 'rgba(15, 23, 42, 0.7)'
                      : 'rgba(255, 255, 255, 0.92)',
                }}
              />
            ))}
          </div>
        </div>

        {/* 中央：パズルタイトル & 製作者 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            style={{
              fontSize: titleText.length > 22 ? 48 : 58,
              fontWeight: 700,
              lineHeight: 1.25,
              letterSpacing: '-0.02em',
            }}
          >
            {titleText}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              fontSize: 28,
              color: '#e0f2fe',
            }}
          >
            <span>{authorText}</span>
          </div>
        </div>

        {/* 下部：スペック & サイト名 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255, 255, 255, 0.22)',
            paddingTop: 24,
          }}
        >
          <div
            style={{
              fontSize: 24,
              color: '#bae6fd',
            }}
          >
            {specText}
          </div>
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: '#ffffff',
            }}
          >
            {footerText}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      ...(fontData
        ? {
            fonts: [
              {
                name: 'Noto Sans JP',
                data: fontData,
                style: 'normal',
                weight: 700,
              },
            ],
          }
        : {}),
    }
  );
}
