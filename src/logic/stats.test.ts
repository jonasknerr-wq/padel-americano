import { describe, expect, it } from 'vitest';
import { resultText } from '../share';
import { computeStandings, rankChanges } from './standings';
import { bestPair, biggestWin, mostWins, tournamentStats } from './stats';
import { createTournament, DEFAULT_SETTINGS, setResult, type Settings, type Tournament } from './tournament';
import type { Player, Round } from './types';

const players = (n: number): Player[] => Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `Name${i + 1}` }));
const CLASSIC: Settings = { ...DEFAULT_SETTINGS, mode: 'classic', courts: 1, classicRounds: null };

/** Feste Runden, damit Erwartungen eindeutig sind (4 Spieler, 1 Platz). */
const fixed: Round[] = [
  { matches: [{ court: 0, teamA: ['p1', 'p2'], teamB: ['p3', 'p4'] }], sitting: [] },
  { matches: [{ court: 0, teamA: ['p1', 'p3'], teamB: ['p2', 'p4'] }], sitting: [] },
  { matches: [{ court: 0, teamA: ['p1', 'p4'], teamB: ['p2', 'p3'] }], sitting: [] },
];
function withResults(settings: Settings, scores: [number, number][]): Tournament {
  let t = { ...createTournament(players(4), settings, 1), rounds: fixed };
  scores.forEach(([a, b], r) => (t = setResult(t, r, 0, a, b, 0)));
  return t;
}

describe('Statistiken', () => {
  it('klassisch: bestes Duo, höchster Sieg, meiste Siege', () => {
    const t = withResults(CLASSIC, [
      [20, 4],
      [12, 12],
      [15, 9],
    ]);
    const rows = computeStandings(t.players, t.rounds);
    expect(bestPair(t.rounds)).toMatchObject({ ids: ['p1', 'p2'], avgPoints: 20, matches: 1, wins: 1 });
    expect(biggestWin(t.rounds)).toMatchObject({ round: 0, winners: ['p1', 'p2'], rawWin: 20, rawLose: 4, diff: 16 });
    expect(mostWins(rows)).toEqual({ ids: ['p1'], wins: 2 });
  });

  it('Zeit-Modus: Differenz in normierten Punkten, Ergebnis roh', () => {
    const t = withResults(DEFAULT_SETTINGS, [
      [10, 6],
      [3, 9],
      [8, 8],
    ]);
    const w = biggestWin(t.rounds)!;
    expect(w).toMatchObject({ round: 1, winners: ['p2', 'p4'], rawWin: 9, rawLose: 3, diff: 12 }); // 18 : 6
    expect(bestPair(t.rounds)!.avgPoints).toBe(18);
  });

  it('ohne Ergebnisse: keine Statistiken', () => {
    const t = createTournament(players(8), CLASSIC, 1);
    expect(tournamentStats(t.rounds, computeStandings(t.players, t.rounds))).toEqual({ bestPair: null, biggestWin: null, mostWins: null });
  });

  it('Unentschieden zählen nicht als höchster Sieg', () => {
    const t = withResults(CLASSIC, [[12, 12]]);
    expect(biggestWin(t.rounds)).toBeNull();
  });
});

describe('Positionsänderung ▲▼', () => {
  it('nach nur einer Runde: alles 0', () => {
    const t = withResults(CLASSIC, [[20, 4]]);
    expect([...rankChanges(t.players, t.rounds).values()]).toEqual([0, 0, 0, 0]);
  });

  it('vergleicht mit dem Stand vor der zuletzt eingetragenen Runde', () => {
    const t = withResults(CLASSIC, [
      [13, 11], // p1/p2 vorne
      [2, 22], // p2/p4 holen viel: p4 steigt auf, p1 fällt
    ]);
    const before = computeStandings(t.players, [t.rounds[0]]);
    const after = computeStandings(t.players, t.rounds);
    const ch = rankChanges(t.players, t.rounds);
    for (const p of t.players) {
      const b = before.find((r) => r.id === p.id)!.rank;
      const a = after.find((r) => r.id === p.id)!.rank;
      expect(ch.get(p.id)).toBe(b - a);
    }
    expect(ch.get('p4')!).toBeGreaterThan(0);
    expect(ch.get('p1')!).toBeLessThan(0);
  });
});

describe('Teilen-Text', () => {
  const date = new Date(2026, 11, 8);
  it('klassisch: Rangliste mit ganzen Punkten, Modus und Statistiken', () => {
    const t = withResults(CLASSIC, [
      [20, 4],
      [12, 12],
      [15, 9],
    ]);
    const rows = computeStandings(t.players, t.rounds);
    const text = resultText({ t, rows, stats: tournamentStats(t.rounds, rows), final: true, date });
    expect(text).toContain('Endstand 08.12.2026');
    expect(text).toContain('Klassisch · bis 24 Punkte');
    expect(text).toContain('🥇 Name1 – 47 Pkt');
    expect(text).not.toMatch(/\d,\d Pkt/); // keine Nachkommastellen bei den Punkten
    expect(text).toContain('Bestes Duo: Name1 & Name2');
    expect(text).toContain('Höchster Sieg: Name1 & Name2 20:4 (Runde 1)');
    expect(text).toContain('Meiste Siege: Name1 (2)');
  });

  it('Zeit-Modus: normierte Punkte mit einer Nachkommastelle, Zwischenstand', () => {
    const t = withResults(DEFAULT_SETTINGS, [[10, 6]]);
    const rows = computeStandings(t.players, t.rounds);
    const text = resultText({ t, rows, stats: tournamentStats(t.rounds, rows), final: false, date });
    expect(text).toContain('Zwischenstand');
    expect(text).toContain('Zeit-Modus · normiert auf 24');
    expect(text).toMatch(/Name1 – 15,0 Pkt \(Ø 15,0/);
  });
});
