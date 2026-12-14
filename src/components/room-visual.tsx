'use client';
import Image from 'next/image';
import { useState, type CSSProperties, type ReactNode } from 'react';
import type { RoomImage } from '@/lib/rooms';

const featureSizes = '(max-width: 639px) calc(100vw - 40px), (max-width: 1199px) 48vw, 630px';
const heroSizes =
  '(max-width: 359px) calc(100vw - 32px), (max-width: 639px) calc(100vw - 40px), (max-width: 1199px) calc((100vw - 100px) * 0.52), (max-width: 1392px) calc((100vw - 176px) * 0.52), 633px';
const gallerySizes = '(max-width: 639px) calc(100vw - 40px), (max-width: 1392px) 48vw, 628px';
const smallGallerySizes = '(max-width: 639px) calc(100vw - 40px), (max-width: 1392px) 24vw, 302px';

export function RoomVisual({
  photo,
  priority = false,
  compact = false,
  gallery = false,
  small = false,
  overlay,
}: {
  photo?: RoomImage;
  priority?: boolean;
  compact?: boolean;
  gallery?: boolean;
  small?: boolean;
  overlay?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (photo && !failed) {
    const preload = priority && !gallery;
    return (
      <figure
        data-reveal={priority ? undefined : 'photo'}
        className={`room-photo${compact ? ' room-photo--card' : ''}${gallery ? ' room-photo--gallery' : ''}`}
        style={{ '--photo-ratio': `${photo.width} / ${photo.height}` } as CSSProperties}
      >
        <div className="room-photo-frame">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes={
              gallery
                ? small
                  ? smallGallerySizes
                  : gallerySizes
                : priority
                  ? heroSizes
                  : featureSizes
            }
            preload={preload}
            fetchPriority={preload ? 'high' : undefined}
            loading={preload ? undefined : 'lazy'}
            className="room-photo-image"
            style={{ objectPosition: photo.objectPosition || '50% 50%' }}
            onError={() => setFailed(true)}
          />
          {overlay}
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
      aria-label="La photographie du cabinet n’a pas pu être affichée."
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
        <span>Photographie indisponible</span>
      </div>
    </div>
  );
}
