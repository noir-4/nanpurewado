import { ImageResponse } from 'next/og';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';
import { loadJapaneseOgFont } from '@/lib/ogFont';

export const alt = `${SITE_NAME} - ${SITE_TAGLINE}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  const badgeText = '無料・登録不要｜作って皆で遊べるWebパズル';
  const titleText = SITE_NAME;
  const subText = '唯一解ナンプレ（数独）＆ 本格クロスワードをみんなで楽しもう';
  const features = ['唯一解ソルバー搭載', 'クロスワード自動採番', 'URLシェアで皆で遊べる'];

  const allText = `${badgeText}${titleText}${subText}${features.join('')}`;
  const fontData = await loadJapaneseOgFont(allText, 700);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #0369a1 0%, #3730a3 100%)',
          color: '#ffffff',
          fontFamily: fontData ? '"Noto Sans JP", sans-serif' : 'sans-serif',
        }}
      >
        {/* 上部バッジ + パズルアイコン */}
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
              background: 'rgba(255, 255, 255, 0.16)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: 999,
              padding: '10px 24px',
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            {badgeText}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              width: 76,
              height: 76,
              gap: 6,
              padding: 10,
              borderRadius: 18,
              background: 'rgba(255, 255, 255, 0.14)',
            }}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
              <div
                key={idx}
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  background: idx === 4 ? '#38bdf8' : 'rgba(255,255,255,0.9)',
                }}
              />
            ))}
          </div>
        </div>

        {/* 中央タイトル */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              lineHeight: 1.2,
            }}
          >
            {titleText}
          </div>
          <div
            style={{
              fontSize: 30,
              color: '#e0f2fe',
              lineHeight: 1.4,
            }}
          >
            {subText}
          </div>
        </div>

        {/* 下部特徴タグ */}
        <div style={{ display: 'flex', gap: 16 }}>
          {features.map((feat) => (
            <div
              key={feat}
              style={{
                display: 'flex',
                alignItems: 'center',
                background: 'rgba(15, 23, 42, 0.35)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: 14,
                padding: '12px 22px',
                fontSize: 22,
                color: '#f8fafc',
              }}
            >
              {feat}
            </div>
          ))}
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
