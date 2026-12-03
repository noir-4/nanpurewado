import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0284c7 0%, #4338ca 100%)',
          borderRadius: 36,
          padding: 28,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            width: 124,
            height: 124,
            gap: 10,
          }}
        >
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
            <div
              key={idx}
              style={{
                width: 34,
                height: 34,
                borderRadius: 6,
                background: idx === 4 ? '#38bdf8' : 'rgba(255,255,255,0.95)',
              }}
            />
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
