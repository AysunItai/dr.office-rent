import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
const size = { width: 1200, height: 630 };
export const dynamic = 'force-static';
export async function GET() {
  const photo = await readFile(join(process.cwd(), 'public/images/img1.jpeg'));
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        background: '#FAF7F0',
        color: '#0B1F3A',
        width: '100%',
        height: '100%',
        padding: 42,
        gap: 40,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          justifyContent: 'space-between',
          padding: '14px 0',
        }}
      >
        <div style={{ display: 'flex', fontSize: 24, letterSpacing: 4 }}>OPÉRA · CABINETS</div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            fontSize: 50,
            lineHeight: 1.14,
            letterSpacing: -2,
          }}
        >
          <span>Votre cabinet</span>
          <span>d’échographie équipé,</span>
          <span style={{ color: '#796244' }}>au cœur de Lyon.</span>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            borderTop: '1px solid #C9A24A',
            paddingTop: 24,
            gap: 12,
          }}
        >
          <span style={{ fontSize: 22 }}>20 m² · Samsung V8 · 2026</span>
          <span style={{ fontSize: 34 }}>150 € HT / jour</span>
          <span style={{ fontSize: 17, color: '#60666C' }}>Ménage et consommables inclus</span>
        </div>
      </div>
      {/* ImageResponse renders this image into a static social PNG. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`data:image/jpeg;base64,${photo.toString('base64')}`}
        alt="Salle d’échographie OPÉRA"
        width={450}
        height={546}
        style={{ objectFit: 'cover', objectPosition: '50% 60%' }}
      />
    </div>,
    size,
  );
}
