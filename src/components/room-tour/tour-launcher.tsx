'use client';

import { useCallback, useRef, useState, useSyncExternalStore, type ComponentType } from 'react';
import type { TourViewerProps } from './tour-viewer';
import styles from './tour-cover.module.css';

const subscribe = () => () => {};

export function TourLauncher({ roomId }: { roomId: string }) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [Viewer, setViewer] = useState<ComponentType<TourViewerProps> | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const loadingRef = useRef(false);
  const close = useCallback(() => setOpen(false), []);

  async function launch() {
    if (loadingRef.current) return;
    if (Viewer) {
      setOpen(true);
      return;
    }
    loadingRef.current = true;
    setLoading(true);
    setError(false);
    try {
      // No hover/viewport preload: the viewer, its CSS and scene data load only on activation.
      const viewerModule = await import('./tour-viewer');
      setViewer(() => viewerModule.default);
      setOpen(true);
    } catch {
      setError(true);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <>
      <div className={styles.cover}>
        <span className={styles.eyebrow}>LE CABINET, EN QUATRE VUES</span>
        <h3>
          Visitez votre
          <br />
          <em>futur cabinet</em>
        </h3>
        <button
          ref={trigger}
          type="button"
          className={styles.open}
          disabled={!hydrated}
          aria-disabled={loading || undefined}
          aria-haspopup="dialog"
          onClick={launch}
        >
          <span>{loading ? 'Ouverture de la visite…' : 'Ouvrir la visite photographique'}</span>
          <span aria-hidden="true">↗</span>
        </button>
        <span className={styles.notice} role="status">
          {error
            ? 'La visite n’a pas pu s’ouvrir. Réessayez ou parcourez la galerie.'
            : loading
              ? 'Chargement de la visite.'
              : ''}
        </span>
        {!hydrated && (
          <p className={styles.noScript}>
            Parcourez les quatre photographies de la galerie ci-dessous.
          </p>
        )}
      </div>
      {open && Viewer && <Viewer roomId={roomId} onDismiss={close} returnFocusRef={trigger} />}
    </>
  );
}
