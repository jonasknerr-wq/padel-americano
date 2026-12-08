import { useEffect, useRef } from 'react';
import { Sheet } from './Dialog';

/**
 * Letzter Ausweg beim Teilen: Gibt es weder Teilen-Menü noch Zwischenablage,
 * steht der Text markiert in einem Feld – zum Kopieren per Hand.
 */
export function ShareTextSheet({ text, onClose }: { text: string; onClose: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  return (
    <Sheet onClose={onClose} label="Stand kopieren">
      <div className="sheet-head">
        <span>Stand kopieren</span>
        <button className="icon-btn" aria-label="Schließen" onClick={onClose}>
          ✕
        </button>
      </div>
      <p className="muted small">Teilen ist hier nicht möglich. Text markieren, kopieren und z. B. in WhatsApp einfügen.</p>
      <textarea ref={ref} className="name-textarea share-textarea" readOnly value={text} rows={10} aria-label="Stand als Text" />
      <button className="btn btn-primary btn-xl" onClick={onClose}>
        Fertig
      </button>
    </Sheet>
  );
}
