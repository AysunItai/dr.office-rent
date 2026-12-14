'use client';

import Image from 'next/image';
import {
  useEffect,
  useRef,
  useState,
  type RefObject,
  type KeyboardEvent,
  type TouchEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { rooms, inquiryHref } from '@/lib/rooms';
import { tourRoomId, tourScenes } from '@/lib/room-tour';
import styles from './tour-viewer.module.css';

export type TourViewerProps = {
  roomId: string;
  onDismiss: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
};

export default function TourViewer({ roomId, onDismiss, returnFocusRef }: TourViewerProps) {
  const room = rooms.find((item) => item.id === roomId && item.id === tourRoomId)!;
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState('');
  const [failedSrc, setFailedSrc] = useState('');
  const [attempt, setAttempt] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const photoArea = useRef<HTMLDivElement>(null);
  const objectInfo = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const scene = tourScenes[index];
  const photo = room.images.find((item) => item.src === scene.src)!;
  const activeHotspot = scene.hotspots.find((item) => item.id === selected);
  const activeEquipment = room.equipment.find((item) => item.id === activeHotspot?.equipmentId);
  const loaded = loadedSrc === scene.src;
  const failed = failedSrc === scene.src;

  useEffect(() => {
    const element = dialog.current!;
    const opener = returnFocusRef.current;
    const body = document.body;
    const originalStyle = body.style.cssText;
    const scroll = { x: window.scrollX, y: window.scrollY };
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    const padding = parseFloat(getComputedStyle(body).paddingRight) || 0;
    Object.assign(body.style, {
      position: 'fixed',
      top: `-${scroll.y}px`,
      left: `-${scroll.x}px`,
      width: '100%',
      overflow: 'hidden',
      paddingRight: `${padding + scrollbar}px`,
    });
    element.showModal();
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      element.close();
      body.style.cssText = originalStyle;
      window.scrollTo({ left: scroll.x, top: scroll.y, behavior: 'instant' });
      opener?.focus({ preventScroll: true });
    };
  }, [returnFocusRef]);

  // Size the actual photo plane, not an object-fit letterbox. Markers share these exact bounds.
  useEffect(() => {
    const area = photoArea.current!;
    function fit() {
      const width = Math.min(area.clientWidth, (area.clientHeight * photo.width) / photo.height);
      area.style.setProperty('--scene-width', `${width}px`);
      area.style.setProperty('--scene-height', `${(width * photo.height) / photo.width}px`);
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(area);
    return () => observer.disconnect();
  }, [photo.width, photo.height]);

  function navigate(next: number) {
    const target = Math.max(0, Math.min(tourScenes.length - 1, next));
    if (target === index) return;
    // If arrow/swipe navigation removes a focused marker, move focus to a persistent control.
    if (
      document.activeElement?.hasAttribute('data-tour-hotspot') &&
      photoArea.current?.contains(document.activeElement)
    )
      closeButton.current?.focus({ preventScroll: true });
    setSelected(null);
    setIndex(target);
  }

  function selectHotspot(id: string) {
    setSelected(selected === id ? null : id);
    if (selected !== id && window.matchMedia('(max-width: 899px)').matches) {
      requestAnimationFrame(() =>
        objectInfo.current?.scrollIntoView({
          block: 'nearest',
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
        }),
      );
    }
  }

  function handleKey(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'Tab') {
      const controls = Array.from(
        dialog.current!.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'),
      ).filter((element) => element.getClientRects().length > 0);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      navigate(index + 1);
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      navigate(index - 1);
    }
  }
  function touchStart(event: TouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1 || (event.target as HTMLElement).closest('button')) {
      touch.current = null;
      return;
    }
    touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }
  function touchEnd(event: TouchEvent<HTMLDivElement>) {
    if (!touch.current || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - touch.current.x;
    const dy = event.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) navigate(index + (dx < 0 ? 1 : -1));
  }

  return createPortal(
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-modal="true"
      aria-labelledby="tour-title"
      aria-describedby="tour-description"
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onKeyDown={handleKey}
    >
      <header className={styles.header}>
        <div className={styles.identity}>
          <span>
            OPÉRA<span aria-hidden="true">.</span>
          </span>
          <small>VISITE PHOTOGRAPHIQUE</small>
        </div>
        <h2 id="tour-title">Visitez votre futur cabinet</h2>
        <button
          ref={closeButton}
          type="button"
          className={styles.close}
          onClick={onDismiss}
          aria-label="Fermer la visite"
        >
          <span>Fermer</span>
          <span aria-hidden="true">×</span>
        </button>
      </header>
      <p id="tour-description" className="sr-only">
        Quatre photographies réelles du cabinet. Utilisez les boutons de navigation ou les flèches
        gauche et droite. Les repères ouvrent des informations sur les objets visibles. Échap ferme
        la visite.
      </p>
      <div className={styles.body}>
        <section className={styles.stage} aria-label="Photographie du cabinet">
          <div className={styles.sceneTop}>
            <span>LYON 1ER · LE CABINET</span>
            <span aria-live="polite" aria-atomic="true">
              Vue {index + 1} sur {tourScenes.length} — {scene.title}
            </span>
          </div>
          <div
            ref={photoArea}
            className={styles.photoArea}
            onTouchStart={touchStart}
            onTouchEnd={touchEnd}
            onTouchCancel={() => {
              touch.current = null;
            }}
            onTouchMove={(event) => {
              if (event.touches.length > 1) touch.current = null;
            }}
          >
            <div className={styles.photoPlane} key={`${scene.src}-${attempt}`} data-tour-plane>
              {!failed && (
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="eager"
                  sizes={`(max-width: 899px) min(calc(100vw - 24px), calc(clamp(260px, 52dvh, 560px) * ${photo.width / photo.height})), min(calc(100vw - 400px), calc((100dvh - 280px) * ${photo.width / photo.height}))`}
                  className={`${styles.photo} ${loaded ? styles.loaded : ''}`}
                  onLoad={() => setLoadedSrc(scene.src)}
                  onError={() => {
                    setFailedSrc(scene.src);
                    setLoadedSrc('');
                  }}
                  draggable={false}
                />
              )}
              {loaded &&
                !failed &&
                scene.hotspots.map((hotspot, markerIndex) => (
                  <button
                    key={hotspot.id}
                    type="button"
                    className={styles.hotspot}
                    data-tour-hotspot={hotspot.id}
                    style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                    aria-label={`Repère ${markerIndex + 1} : ${hotspot.label}`}
                    aria-expanded={selected === hotspot.id}
                    aria-controls="tour-object-info"
                    onClick={() => selectHotspot(hotspot.id)}
                  >
                    <span aria-hidden="true">{String(markerIndex + 1).padStart(2, '0')}</span>
                  </button>
                ))}
            </div>
            {!loaded && !failed && (
              <p className={styles.imageStatus} role="status">
                Chargement de la photographie…
              </p>
            )}
            {failed && (
              <div className={styles.imageStatus} role="status">
                <p>La photographie n’a pas pu être chargée.</p>
                <button
                  type="button"
                  onClick={() => {
                    setFailedSrc('');
                    setAttempt(attempt + 1);
                  }}
                >
                  Réessayer
                </button>
                <p>Vous pouvez poursuivre avec les autres vues.</p>
              </div>
            )}
          </div>
          <div className={styles.photoBottom}>
            <span>{photo.caption}</span>
            <span>Photographie {String(index + 1).padStart(2, '0')} / 04</span>
          </div>
          <nav className={styles.navigation} aria-label="Navigation des photographies">
            <button
              type="button"
              className={styles.step}
              aria-label="Photographie précédente"
              aria-disabled={index === 0}
              onClick={() => navigate(index - 1)}
            >
              <span aria-hidden="true">←</span>
              <span>Précédente</span>
            </button>
            <div className={styles.sceneButtons}>
              {tourScenes.map((item, itemIndex) => (
                <button
                  key={item.src}
                  type="button"
                  aria-label={`Vue ${itemIndex + 1} : ${item.title}`}
                  aria-current={itemIndex === index ? 'step' : undefined}
                  onClick={() => navigate(itemIndex)}
                >
                  {String(itemIndex + 1).padStart(2, '0')}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={styles.step}
              aria-label="Photographie suivante"
              aria-disabled={index === tourScenes.length - 1}
              onClick={() => navigate(index + 1)}
            >
              <span>Suivante</span>
              <span aria-hidden="true">→</span>
            </button>
          </nav>
        </section>
        <aside className={styles.panel} aria-label="Informations sur le cabinet">
          <div className={styles.sceneIntro}>
            <span className={styles.eyebrow}>DÉCOUVRIR LES LIEUX</span>
            <h3>{scene.title}</h3>
            <p>{scene.description}</p>
          </div>
          <div
            ref={objectInfo}
            id="tour-object-info"
            className={styles.objectInfo}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {activeHotspot && activeEquipment ? (
              <>
                <span className={styles.eyebrow}>LE REPÈRE SÉLECTIONNÉ</span>
                <h4>{activeHotspot.label}</h4>
                <p>
                  {activeHotspot.equipmentId === 'ultrasound'
                    ? 'Échographe Samsung V8, modèle 2026, mis à disposition dans le cabinet.'
                    : activeEquipment.description}
                </p>
              </>
            ) : (
              <>
                <span className={styles.eyebrow}>DANS LA PHOTOGRAPHIE</span>
                <p>
                  Sélectionnez le repère pour découvrir{' '}
                  {index === 0
                    ? 'l’échographe'
                    : index === 2
                      ? 'le poste informatique'
                      : 'le mobilier'}
                  .
                </p>
              </>
            )}
          </div>
          <div className={styles.inclusions}>
            <span className={styles.eyebrow}>ÉGALEMENT À VOTRE DISPOSITION</span>
            <p className={styles.panelNote}>
              Informations sur la location, indépendantes des repères photographiques.
            </p>
            <dl>
              <div>
                <dt>Deux sondes</dt>
                <dd>Une sonde endovaginale / endocavitaire et une sonde volumique.</dd>
              </div>
              <div>
                <dt>Imonecho & Medifile</dt>
                <dd>Logiciel Imonecho mis à disposition. Connexion à la plateforme Medifile.</dd>
              </div>
              <div>
                <dt>Ménage & consommables</dt>
                <dd>Inclus dans la location à la journée.</dd>
              </div>
            </dl>
          </div>
          <div className={styles.inquiry}>
            <h4>Vous vous projetez ici ?</h4>
            <p>Échangeons sur votre pratique et les journées souhaitées.</p>
            <a href={inquiryHref(room)} className={styles.cta}>
              Demander une disponibilité<span aria-hidden="true">↗</span>
            </a>
            <small>Disponibilités et conditions détaillées sur demande.</small>
          </div>
        </aside>
      </div>
    </dialog>,
    document.body,
  );
}
