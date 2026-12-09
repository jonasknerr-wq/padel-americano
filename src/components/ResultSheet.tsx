import { useState } from 'react';
import { fmt1 } from '../format';
import { classicScore } from '../logic/classic';
import { normalize } from '../logic/scoring';
import { isClassic, playerName, type Tournament } from '../logic/tournament';
import { Sheet } from './Dialog';

interface Props {
  t: Tournament;
  round: number;
  court: number;
  onSave: (a: number, b: number) => void;
  onClear: () => void;
  onClose: () => void;
}

type Side = 'a' | 'b';

export function ResultSheet({ t, round, court, onSave, onClear, onClose }: Props) {
  const match = t.rounds[round].matches.find((m) => m.court === court)!;
  const classic = isClassic(t);
  const S = t.settings.pointSum;
  // Klassisch: Start bei einem gültigen Ergebnis (Hälfte/Hälfte), beide Werte gekoppelt
  const half = classicScore(Math.ceil(S / 2), S);
  const initial = match.result ?? (classic ? { rawA: half.a, rawB: half.b } : { rawA: 0, rawB: 0 });
  const [a, setAraw] = useState(initial.rawA);
  const [b, setBraw] = useState(initial.rawB);
  // Zeit-Modus: eigene Ziffernleiste (ohne iOS-Tastatur)
  const [keypad, setKeypad] = useState(false);
  const [active, setActive] = useState<Side>('a');
  const [fresh, setFresh] = useState(true);

  const set = (side: Side, v: number) => {
    if (classic) {
      const s = classicScore(v, S);
      if (side === 'a') {
        setAraw(s.a);
        setBraw(s.b);
      } else {
        setBraw(s.a);
        setAraw(s.b);
      }
      return;
    }
    if (side === 'a') setAraw(v);
    else setBraw(v);
  };

  const typeDigit = (d: number) => {
    const cur = active === 'a' ? a : b;
    const next = fresh ? d : Math.min(999, cur * 10 + d);
    set(active, next);
    setFresh(false);
  };
  const backspace = () => {
    const cur = active === 'a' ? a : b;
    set(active, Math.floor(cur / 10));
    setFresh(false);
  };
  const pick = (side: Side) => {
    setActive(side);
    setFresh(true);
  };

  const n = normalize(a, b, S);
  // Zeit-Modus: 0:0 würde als 12:12-Unentschieden gewertet – fast immer ein Versehen
  const empty = !classic && a + b === 0;
  const name = (id: string) => playerName(t, id);
  const teamA = `${name(match.teamA[0])} & ${name(match.teamA[1])}`;
  const teamB = `${name(match.teamB[0])} & ${name(match.teamB[1])}`;

  return (
    <Sheet onClose={onClose} label="Ergebnis eintragen">
      <div className="sheet-head">
        <span>
          Runde {round + 1}
          {t.rounds[round].matches.length > 1 && ` · Platz ${court + 1}`}
        </span>
        <button className="icon-btn" aria-label="Schließen" onClick={onClose}>
          ✕
        </button>
      </div>

      {classic ? (
        <>
          <p className="grid-help">
            Ergebnis antippen: <strong>{teamA}</strong> zuerst
          </p>
          <div className="score-grid" role="radiogroup" aria-label={`Punkte ${teamA} : ${teamB}`}>
            {Array.from({ length: S + 1 }, (_, x) => S - x).map((x) => (
              <button
                key={x}
                role="radio"
                aria-checked={a === x}
                className={`score-tile ${a === x ? 'active' : ''} ${x > S - x ? 'win' : x < S - x ? 'loss' : ''}`}
                onClick={() => set('a', x)}
              >
                {x} : {S - x}
              </button>
            ))}
          </div>
          <ScoreRow team={teamA} value={a} max={S} onChange={(v) => set('a', v)} compact />
          <ScoreRow team={teamB} value={b} max={S} onChange={(v) => set('b', v)} compact />
          <p className="norm-preview">
            Gespielt bis {S}: Summe immer <strong>{S}</strong>.
          </p>
        </>
      ) : (
        <>
          <ScoreRow
            team={teamA}
            value={a}
            max={999}
            onChange={(v) => set('a', v)}
            keypad={keypad}
            selected={keypad && active === 'a'}
            onSelect={() => pick('a')}
          />
          <ScoreRow
            team={teamB}
            value={b}
            max={999}
            onChange={(v) => set('b', v)}
            keypad={keypad}
            selected={keypad && active === 'b'}
            onSelect={() => pick('b')}
          />
          {keypad ? (
            <div className="keypad" aria-label="Ziffernleiste">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <button key={d} className="key" onClick={() => typeDigit(d)}>
                  {d}
                </button>
              ))}
              <button
                className="key key-switch"
                onClick={() => pick(active === 'a' ? 'b' : 'a')}
                aria-label="Zum anderen Team wechseln"
              >
                ⇅
              </button>
              <button className="key" onClick={() => typeDigit(0)}>
                0
              </button>
              <button className="key" onClick={backspace} aria-label="Letzte Ziffer löschen">
                ⌫
              </button>
            </div>
          ) : (
            <button
              className="btn btn-small btn-block"
              onClick={() => {
                setKeypad(true);
                pick('a');
              }}
            >
              Zahl tippen
            </button>
          )}
          {empty ? (
            <p className="norm-preview">Bitte die gezählten Ballwechsel eintragen.</p>
          ) : (
            <p className="norm-preview">
              Normiert auf {S}: <strong>{fmt1(n.normA)}</strong> : <strong>{fmt1(n.normB)}</strong>
            </p>
          )}
        </>
      )}

      <div className="sheet-actions">
        {match.result && (
          <button className="btn btn-danger-outline" onClick={onClear}>
            Löschen
          </button>
        )}
        <button className="btn btn-primary btn-xl grow" disabled={empty} onClick={() => onSave(a, b)}>
          Speichern
        </button>
      </div>
    </Sheet>
  );
}

function ScoreRow({
  team,
  value,
  max,
  onChange,
  compact = false,
  keypad = false,
  selected = false,
  onSelect,
}: {
  team: string;
  value: number;
  max: number;
  onChange: (v: number) => void;
  compact?: boolean;
  /** Ziffernleiste aktiv: Zahlenfeld wird zur Auswahl, welches Team getippt wird */
  keypad?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}) {
  return (
    <div className={`score-row ${compact ? 'compact' : ''} ${selected ? 'selected' : ''}`}>
      <div className="score-team">{team}</div>
      <div className="score-ctrl">
        <button className="score-btn" aria-label={`${team}: Punkt abziehen`} disabled={value <= 0} onClick={() => onChange(Math.max(0, value - 1))}>
          −
        </button>
        {keypad ? (
          <button className="score-input score-select" aria-label={`Punkte ${team} eingeben`} aria-pressed={selected} onClick={onSelect}>
            {value}
          </button>
        ) : (
          <input
            className="score-input"
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            min={0}
            max={max}
            value={value}
            aria-label={`Punkte ${team}`}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10);
              onChange(Number.isNaN(v) ? 0 : Math.max(0, Math.min(max, v)));
            }}
          />
        )}
        <button className="score-btn plus" aria-label={`${team}: Punkt dazu`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
          +
        </button>
      </div>
    </div>
  );
}
