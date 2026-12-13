import { ImageResponse } from 'next/og';
const size = { width: 1200, height: 630 };
export const dynamic = 'force-static';
export function GET() {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        background: '#FAF7F0',
        color: '#0B1F3A',
        width: '100%',
        height: '100%',
        padding: '64px 76px',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', fontSize: 24, letterSpacing: 5 }}>OPÉRA · CABINETS</div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          fontSize: 70,
          letterSpacing: -3,
          lineHeight: 1.12,
        }}
      >
        <span>Un cabinet d’échographie.</span>
        <span>Votre pratique. À Lyon.</span>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          borderTop: '1px solid #C9A24A',
          paddingTop: 28,
          fontSize: 26,
        }}
      >
        <span>20 m² · Samsung V8 (2026)</span>
        <span>150 € HT / jour</span>
      </div>
    </div>,
    size,
  );
}
