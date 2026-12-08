/**
 * Kleine Statistiken für den Endstand. Gerechnet mit den Punkten, die auch die
 * Tabelle nutzt (normA/normB: im Zeit-Modus normiert, klassisch = echte Punkte).
 */
import type { StandingRow } from './standings';
import type { PlayerId, Round } from './types';

export interface PairStat {
  ids: [PlayerId, PlayerId];
  matches: number;
  wins: number;
  /** Ø Punkte des Duos pro gemeinsamem Match */
  avgPoints: number;
}

export interface WinStat {
  round: number;
  court: number;
  winners: [PlayerId, PlayerId];
  losers: [PlayerId, PlayerId];
  /** Rohergebnis aus Sicht der Sieger */
  rawWin: number;
  rawLose: number;
  /** Differenz in Tabellenpunkten (normiert bzw. klassisch echt) */
  diff: number;
}

export interface TournamentStats {
  bestPair: PairStat | null;
  biggestWin: WinStat | null;
  mostWins: { ids: PlayerId[]; wins: number } | null;
}

const key = (a: PlayerId, b: PlayerId) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** Duo mit dem höchsten Ø pro gemeinsamem Match; bei Gleichstand mehr Matches, dann mehr Siege. */
export function bestPair(rounds: Round[]): PairStat | null {
  const pairs = new Map<string, PairStat & { sum: number }>();
  const add = (team: [PlayerId, PlayerId], own: number, other: number) => {
    const k = key(team[0], team[1]);
    const p = pairs.get(k) ?? { ids: (team[0] < team[1] ? [team[0], team[1]] : [team[1], team[0]]) as [PlayerId, PlayerId], matches: 0, wins: 0, avgPoints: 0, sum: 0 };
    p.matches++;
    p.sum += own;
    if (own > other) p.wins++;
    pairs.set(k, p);
  };
  for (const r of rounds)
    for (const m of r.matches) {
      if (!m.result) continue;
      add(m.teamA, m.result.normA, m.result.normB);
      add(m.teamB, m.result.normB, m.result.normA);
    }
  let best: PairStat | null = null;
  for (const p of pairs.values()) {
    const cand: PairStat = { ids: p.ids, matches: p.matches, wins: p.wins, avgPoints: Math.round((p.sum / p.matches) * 10) / 10 };
    if (
      !best ||
      cand.avgPoints > best.avgPoints ||
      (cand.avgPoints === best.avgPoints && (cand.matches > best.matches || (cand.matches === best.matches && cand.wins > best.wins)))
    )
      best = cand;
  }
  return best;
}

/** Match mit der größten Punktdifferenz (Unentschieden zählen nicht). Bei Gleichstand das frühere. */
export function biggestWin(rounds: Round[]): WinStat | null {
  let best: WinStat | null = null;
  rounds.forEach((r, ri) => {
    for (const m of r.matches) {
      const res = m.result;
      if (!res || res.normA === res.normB) continue;
      const aWins = res.normA > res.normB;
      const diff = Math.round(Math.abs(res.normA - res.normB) * 10) / 10;
      if (best && diff <= best.diff) continue;
      best = {
        round: ri,
        court: m.court,
        winners: aWins ? m.teamA : m.teamB,
        losers: aWins ? m.teamB : m.teamA,
        rawWin: aWins ? res.rawA : res.rawB,
        rawLose: aWins ? res.rawB : res.rawA,
        diff,
      };
    }
  });
  return best;
}

/** Spieler mit den meisten Siegen (alle bei Gleichstand). */
export function mostWins(rows: StandingRow[]): { ids: PlayerId[]; wins: number } | null {
  const max = Math.max(0, ...rows.map((r) => r.wins));
  if (max === 0) return null;
  return { ids: rows.filter((r) => r.wins === max).map((r) => r.id), wins: max };
}

export function tournamentStats(rounds: Round[], rows: StandingRow[]): TournamentStats {
  return { bestPair: bestPair(rounds), biggestWin: biggestWin(rounds), mostWins: mostWins(rows) };
}
