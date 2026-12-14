'use client';
import Image from 'next/image';
import { useState, type CSSProperties } from 'react';
import type { RoomImage } from '@/lib/rooms';

const featureSizes =
  '(max-width: 359px) calc(100vw - 32px), (max-width: 639px) calc(100vw - 40px), (max-width: 1199px) calc((100vw - 112px) / 2), (max-width: 1392px) calc((100vw - 164px) / 2), 630px';
const gallerySizes =
  '(max-width: 359px) calc(100vw - 32px), (max-width: 639px) calc(100vw - 40px), (max-width: 1199px) calc((100vw - 96px) * 0.535), (max-width: 1392px) calc((100vw - 136px) * 0.535), 672px';

export function RoomVisual({
  photo,
  priority = false,
  compact = false,
  gallery = false,
}: {
  photo?: RoomImage;
  priority?: boolean;
  compact?: boolean;
  gallery?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (photo && !failed) {
    const preload = priority && !gallery;
    return (
      <figure
        className={`room-photo${compact ? ' room-photo--card' : ''}${gallery ? ' room-photo--gallery' : ''}`}
        style={{ '--photo-ratio': `${photo.width} / ${photo.height}` } as CSSProperties}
      >
        <div className="room-photo-frame">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes={gallery ? gallerySizes : featureSizes}
            preload={preload}
            loading={preload ? undefined : 'lazy'}
            className="room-photo-image"
            style={{ objectPosition: photo.objectPosition || '50% 50%' }}
            onError={() => setFailed(true)}
          />
        </div>
        <figcaption>
          <span>{photo.caption}</span>
          {photo.note && <small>{photo.note}</small>}
        </figcaption>
      </figure>
    );
  }
  return (
    <div
      className={`room-visual ${compact ? 'compact' : ''}`}
      role="img"
      aria-label="Présentation typographique du cabinet. Photographies à venir."
    >
      <div className="visual-top">
        <span>LE CABINET</span>
        <span>LYON 01</span>
      </div>
      <div className="visual-arch" aria-hidden="true">
        <div className="arch-inner" />
        <div className="visual-monogram">
          O<span>.</span>
        </div>
      </div>
      <div className="visual-center">
        <span className="eyebrow">UN ESPACE POUR VOTRE PRATIQUE</span>
        <span className="visual-number">
          20 <em>m²</em>
        </span>
        <span className="visual-caption">Échographie · Location à la journée</span>
      </div>
      <div className="visual-bottom">
        <span>9 rue du Président Édouard Herriot</span>
        <span>Photographies à venir</span>
      </div>
    </div>
  );
}
