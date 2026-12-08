import { Sheet } from './Dialog';

/** Kurze Erklärung für Leute, die Americano nicht kennen. */
export function Help({ onClose }: { onClose: () => void }) {
  return (
    <Sheet onClose={onClose} label="Wie funktioniert Americano?">
      <div className="sheet-head">
        <span>Wie funktioniert Americano?</span>
        <button className="icon-btn" aria-label="Schließen" onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="help">
        <h3>Die Idee</h3>
        <p>
          Gespielt wird Doppel, aber mit wechselnden Partnern. Jede Runde stellt die App neue Teams zusammen, sodass möglichst jeder einmal mit
          jedem spielt. Gewertet wird jeder für sich: Du bekommst die Punkte deines Teams.
        </p>

        <h3>Zeit-Modus</h3>
        <p>
          Ihr legt die Gesamtdauer fest, jede Runde läuft mit Countdown. Gezählt wird jeder gewonnene Ballwechsel. Damit lange und kurze Matches
          vergleichbar sind, rechnet die App jedes Ergebnis auf dieselbe Punktsumme um (z. B. 10:6 → 15:9 bei 24).
        </p>

        <h3>Klassischer Americano</h3>
        <p>
          Jedes Match geht bis zu einer festen Punktzahl, z. B. 24: Ihr spielt, bis zusammen 24 Punkte gespielt sind (etwa 15:9 oder 12:12). Eine
          Runde ist vorbei, wenn alle Plätze ihr Ergebnis eingetragen haben. Die Uhr zeigt nur, wie lange die Runde schon läuft.
        </p>

        <h3>Punkte zählen und Aufschlag</h3>
        <p>
          Jeder Ballwechsel ist ein Punkt, egal wer aufschlägt – kein 15/30/40. Beim klassischen Modus zeigt die App, nach wie vielen Punkten der
          Aufschlag wechselt, damit jeder gleich oft dran ist.
        </p>

        <h3>Pausen</h3>
        <p>
          Sind es mehr Spieler, als auf die Plätze passen, setzen pro Runde einige aus. Die App verteilt die Pausen gleichmäßig über den Abend und
          vermeidet zwei Pausen hintereinander.
        </p>

        <h3>Tabelle</h3>
        <p>
          Platziert wird nach Ø Punkten pro Match. Haben alle gleich viele Matches gespielt, ist das dasselbe wie nach Gesamtpunkten. Wer später
          kommt oder früher geht, wird so trotzdem fair gewertet. Bei Gleichstand zählen Siege, dann die Punktdifferenz, dann der direkte
          Vergleich.
        </p>

        <h3>Wenn jemand ausfällt oder dazukommt</h3>
        <p>Im Tab „Spieler“ eintragen: Die App plant ab der nächsten Runde neu, gespielte Runden bleiben unverändert.</p>
      </div>
      <button className="btn btn-primary btn-xl" onClick={onClose}>
        Alles klar
      </button>
    </Sheet>
  );
}
