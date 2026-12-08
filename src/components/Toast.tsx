import { useEffect, useRef, useState } from 'react';

export interface ToastMessage {
  /** Zählt hoch, damit dieselbe Meldung zweimal hintereinander neu erscheint */
  id: number;
  text: string;
  /** Knopf „Rückgängig“ anzeigen */
  undo?: boolean;
}

/**
 * Kurze Meldung direkt über der unteren Leiste, z. B. „✓ Ergebnis Runde 1 gespeichert · Rückgängig“.
 * Sitzt absolut im Footer des App-Rahmens (kein position: fixed), damit sie auf dem
 * iPhone sicher im gezeichneten Bereich liegt. Verschwindet nach `ms`.
 */
export function Toast({ message, onUndo, ms = 6000 }: { message: ToastMessage | null; onUndo: () => void; ms?: number }) {
  const [visible, setVisible] = useState<ToastMessage | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    setVisible(message);
    if (message) timer.current = setTimeout(() => setVisible(null), ms);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [message, ms]);

  if (!visible) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      <span className="toast-text">{visible.text}</span>
      {visible.undo && (
        <button
          className="toast-btn"
          onClick={() => {
            setVisible(null);
            onUndo();
          }}
        >
          Rückgängig
        </button>
      )}
      <button className="toast-close" aria-label="Meldung schließen" onClick={() => setVisible(null)}>
        ✕
      </button>
    </div>
  );
}
