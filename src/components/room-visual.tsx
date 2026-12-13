'use client';
import Image from 'next/image';
import { useState } from 'react';
import type { RoomImage } from '@/lib/rooms';
export function RoomVisual({
  photo,
  priority = false,
  compact = false,
}: {
  photo?: RoomImage;
  priority?: boolean;
  compact?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (photo && !failed)
    return (
      <figure className={`room-photo ${compact ? 'compact' : ''}`}>
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1200px) 60vw, 760px"
          preload={priority}
          className="object-cover"
          onError={() => setFailed(true)}
        />
        <figcaption>{photo.caption}</figcaption>
      </figure>
    );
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
