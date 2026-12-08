import { useMemo, useState } from 'react';
import { fmt1 } from '../format';
import { rankChanges, type StandingRow } from '../logic/standings';
import { tournamentStats } from '../logic/stats';
import { isClassic, playerName, type Tournament } from '../logic/tournament';
import { resultText, shareMessage, shareResult } from '../share';
import { IconShare } from './Icons';
import { Layout } from './Layout';
import { ShareTextSheet } from './ShareTextSheet';
import { StandingsLegend, StandingsTable } from './Standings';

interface Props {
  t: Tournament;
  rows: StandingRow[];
  inactive: Set<string>;
  onBack: () => void;
  onNew: () => void;
}

export function Final({ t, rows, inactive, onBack, onNew }: Props) {
  const classic = isClassic(t);
  const ranked = rows.filter((r) => r.matches > 0);
  const podium = [1, 2, 3].map((place) => ranked.filter((r) => r.rank === place));
  // Bei geteiltem Platz rutschen die folgenden Plätze nach (1, 1, 3 …)
  const order = [1, 0, 2]; // Platz 2 links, 1 Mitte, 3 rechts
  const stats = useMemo(() => tournamentStats(t.rounds, rows), [t.rounds, rows]);
  const changes = useMemo(() => rankChanges(t.players, t.rounds), [t.players, t.rounds]);
  const [note, setNote] = useState<string | null>(null);
  const name = (id: string) => playerName(t, id);

  const [shareText, setShareText] = useState<string | null>(null);
  const share = async () => {
    setNote(null);
    const input = { t, rows, stats, final: true };
    const outcome = await shareResult(input);
    if (outcome === 'failed') return setShareText(resultText(input));
    setNote(shareMessage(outcome));
  };

  return (
    <Layout
      className="final"
      header={
        <div className="app-header">
          <h1>Endstand</h1>
        </div>
      }
      footer={
        <div className="footer-actions">
          <button className="btn" onClick={onBack}>
            Zurück
          </button>
          <button className="btn btn-primary" onClick={share}>
            <IconShare size={20} /> Teilen
          </button>
          <button className="btn" onClick={onNew}>
            Neu starten
          </button>
        </div>
      }
    >
      <section className="podium" aria-label="Siegerpodest">
        {order.map((i) => (
          <div key={i} className={`podium-col place-${i + 1}`}>
            <div className="podium-names">
              {podium[i].length ? (
                podium[i].map((r) => (
                  <div key={r.id}>
                    <div className="podium-name">{r.name}</div>
                    <div className="podium-score">Ø {fmt1(r.avgPoints)}</div>
                  </div>
                ))
              ) : (
                <div className="muted">–</div>
              )}
            </div>
            <div className="podium-block">{i + 1}</div>
          </div>
        ))}
      </section>

      {(stats.bestPair || stats.biggestWin || stats.mostWins) && (
        <section className="stat-tiles" aria-label="Statistiken">
          {stats.bestPair && (
            <div className="stat-tile">
              <div className="stat-label">Bestes Duo</div>
              <div className="stat-value">
                {name(stats.bestPair.ids[0])} & {name(stats.bestPair.ids[1])}
              </div>
              <div className="stat-sub">
                Ø {fmt1(stats.bestPair.avgPoints)} in {stats.bestPair.matches} {stats.bestPair.matches === 1 ? 'Match' : 'Matches'}
              </div>
            </div>
          )}
          {stats.biggestWin && (
            <div className="stat-tile">
              <div className="stat-label">Höchster Sieg</div>
              <div className="stat-value">
                {stats.biggestWin.rawWin} : {stats.biggestWin.rawLose}
              </div>
              <div className="stat-sub">
                {name(stats.biggestWin.winners[0])} & {name(stats.biggestWin.winners[1])} · Runde {stats.biggestWin.round + 1}
              </div>
            </div>
          )}
          {stats.mostWins && (
            <div className="stat-tile">
              <div className="stat-label">Meiste Siege</div>
              <div className="stat-value">{stats.mostWins.ids.map(name).join(', ')}</div>
              <div className="stat-sub">
                {stats.mostWins.wins} {stats.mostWins.wins === 1 ? 'Sieg' : 'Siege'}
              </div>
            </div>
          )}
        </section>
      )}
      {note && (
        <p className="share-note" role="status">
          {note}
        </p>
      )}

      <section className="card">
        <StandingsTable rows={rows} inactive={inactive} classic={classic} changes={changes} />
        <StandingsLegend classic={classic} />
      </section>
      {shareText !== null && <ShareTextSheet text={shareText} onClose={() => setShareText(null)} />}
    </Layout>
  );
}
