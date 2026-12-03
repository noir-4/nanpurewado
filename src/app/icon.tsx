import { ImageResponse } from 'next/og';

export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

export default function Icon() {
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
          borderRadius: 8,
          padding: 5,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            width: 22,
            height: 22,
            gap: 2,
          }}
        >
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
            <div
              key={idx}
              style={{
                width: 6,
                height: 6,
                borderRadius: 1,
                background: idx === 4 ? '#38bdf8' : '#ffffff',
              }}
            />
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
