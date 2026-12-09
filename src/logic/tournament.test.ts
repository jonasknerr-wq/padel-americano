import { describe, expect, it } from 'vitest';
import { scheduleStats } from './schedule';
import { initialTimer, pause, skip, start, tick } from './timer';
import {
  addPlayer,
  createTournament,
  DEFAULT_SETTINGS,
  dropPlayer,
  dropPlayerAndFinish,
  finishTournament,
  reopenTournament,
  replanFrom,
  setResult,
  timerConfig,
  undo,
  parseNameList,
  validateNames,
} from './tournament';
import type { Player } from './types';

const players = (n: number): Player[] => Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `Name${i + 1}` }));

describe('Timer', () => {
  const cfg = { rounds: 2, warmupSec: 300, roundSec: 600, changeSec: 120 };
  it('läuft Einspielen → Runde → Wechsel → Runde → fertig und holt verpasste Zeit nach', () => {
    let t = start(initialTimer(cfg), 0);
    expect(t.phase).toBe('warmup');
    let r = tick(t, cfg, 300_000);
    expect(r.state.phase).toBe('round');
    expect(r.events).toEqual(['phaseEnd']);
    // Display war gesperrt: Sprung direkt in den Wechsel
    r = tick(r.state, cfg, 300_000 + 600_000 + 10_000);
    expect(r.state.phase).toBe('change');
    expect(r.state.round).toBe(1);
    expect(r.events).toContain('roundEnd');
    r = tick(r.state, cfg, 300_000 + 600_000 + 120_000 + 600_000);
    expect(r.state.phase).toBe('done');
  });
  it('warnt einmal 1 Minute vor Rundenende', () => {
    let t = start(skip(initialTimer(cfg), cfg, 0), 0);
    expect(t.phase).toBe('round');
    let r = tick(t, cfg, 539_000); // noch 61 s
    expect(r.events).toEqual([]);
    r = tick(r.state, cfg, 541_000); // noch 59 s
    expect(r.events).toEqual(['warn']);
    r = tick(r.state, cfg, 545_000);
    expect(r.events).toEqual([]);
  });
  it('Pause hält die Restzeit fest', () => {
    const t = pause(start(initialTimer(cfg), 0), 100_000);
    expect(t.remainingSec).toBe(200);
    expect(tick(t, cfg, 10_000_000).state.phase).toBe('warmup');
  });
});

describe('Turnier', () => {
  it('Ergebnis speichern, normieren und rückgängig machen', () => {
    let t = createTournament(players(8), DEFAULT_SETTINGS, 1);
    t = setResult(t, 0, 0, 10, 6);
    expect(t.rounds[0].matches[0].result).toEqual({ rawA: 10, rawB: 6, normA: 15, normB: 9 });
    t = undo(t);
    expect(t.rounds[0].matches[0].result).toBeUndefined();
  });

  it('Ausfall: Neuplanung ab nächster Runde, Spieler bleibt in der Liste', () => {
    let t = createTournament(players(8), DEFAULT_SETTINGS, 1);
    const cfg = timerConfig(t);
    t = { ...t, timer: start(skip(t.timer, cfg, 0), 0) }; // Runde 1 läuft
    t = setResult(t, 0, 0, 10, 6);
    expect(replanFrom(t)).toBe(1);
    const before = t.rounds[0];
    t = dropPlayer(t, 'p3');
    expect(t.rounds[0]).toEqual(before);
    expect(t.players).toHaveLength(8);
    expect(t.activeIds).not.toContain('p3');
    for (const r of t.rounds.slice(1)) {
      expect(r.matches).toHaveLength(1);
      expect([...r.sitting, ...r.matches.flatMap((m) => [...m.teamA, ...m.teamB])]).not.toContain('p3');
    }
    const st = scheduleStats(t.rounds.slice(1), t.activeIds);
    const m = Object.values(st.matches);
    expect(Math.max(...m) - Math.min(...m)).toBeLessThanOrEqual(1);
    // Rückgängig stellt den alten Plan wieder her
    expect(undo(t).activeIds).toContain('p3');
  });

  it('weniger als 4 Spieler ist nicht erlaubt', () => {
    const t = createTournament(players(4), DEFAULT_SETTINGS, 1);
    expect(() => dropPlayer(t, 'p1')).toThrow();
  });

  it('Nachzügler bekommt neue ID und wird eingeplant', () => {
    let t = createTournament(players(7), DEFAULT_SETTINGS, 1);
    t = addPlayer(t, 'Neu');
    expect(t.activeIds).toHaveLength(8);
    expect(t.rounds[0].matches).toHaveLength(2); // noch nicht begonnen → ab Runde 1
    expect(() => addPlayer(t, 'neu')).toThrow();
  });

  it('Nachzügler bis 12 Spieler, der 13. wird abgelehnt; mit 3 Plätzen wird der 3. Platz genutzt', () => {
    const settings = { ...DEFAULT_SETTINGS, courts: 3, totalMinutes: 240 };
    let t = createTournament(players(11), settings, 1);
    expect(t.rounds[0].matches).toHaveLength(2); // 11 Spieler → nur 2 Plätze
    t = addPlayer(t, 'Zwölf');
    expect(t.activeIds).toHaveLength(12);
    for (const r of t.rounds) expect(r.matches).toHaveLength(3);
    expect(() => addPlayer(t, 'Dreizehn')).toThrow(/12/);
  });

  it('Turnier vorzeitig beenden schneidet leere Runden ab', () => {
    let t = createTournament(players(8), DEFAULT_SETTINGS, 1);
    t = setResult(t, 0, 0, 3, 2);
    t = finishTournament(t);
    expect(t.finished).toBe(true);
    expect(t.rounds).toHaveLength(1);
  });

  it('Namensprüfung', () => {
    expect(validateNames(['A', 'B', 'C'])).toMatch(/mindestens 4/);
    expect(validateNames(['A', 'B', 'C', 'a'])).toMatch(/einmal/);
    expect(validateNames(['A', 'B', 'C', ' '])).toMatch(/Leere/);
    expect(validateNames(['A', 'B', 'C', 'D'])).toBeNull();
    const twelve = Array.from({ length: 12 }, (_, i) => `S${i}`);
    expect(validateNames(twelve)).toBeNull();
    expect(validateNames([...twelve, 'X'])).toMatch(/Höchstens 12/);
  });
});

describe('Namen als Liste einfügen', () => {
  it('WhatsApp-Liste mit Nummern, Aufzählungszeichen und Emojis', () => {
    const text = '1. Anna 🎾\n2) Ben\n- Carla\n• Dirk 💪🏼\n\n  3.Eva  \n😀 Fritz';
    expect(parseNameList(text, [])).toEqual({ added: ['Anna', 'Ben', 'Carla', 'Dirk', 'Eva', 'Fritz'], skipped: [] });
  });

  it('Komma- und Semikolon-Liste', () => {
    expect(parseNameList('Anna, Ben;Carla ,  Dirk', []).added).toEqual(['Anna', 'Ben', 'Carla', 'Dirk']);
  });

  it('Duplikate (Groß/klein egal, auch gegenüber vorhandenen Namen) werden übersprungen', () => {
    const r = parseNameList('anna\nBen\nBEN\nCarla', ['Anna']);
    expect(r.added).toEqual(['Ben', 'Carla']);
    expect(r.skipped).toEqual([
      { name: 'anna', reason: 'doppelt' },
      { name: 'BEN', reason: 'doppelt' },
    ]);
  });

  it('höchstens 12 Spieler insgesamt', () => {
    const existing = Array.from({ length: 10 }, (_, i) => `S${i}`);
    const r = parseNameList('A\nB\nC\nD', existing);
    expect(r.added).toEqual(['A', 'B']);
    expect(r.skipped).toEqual([
      { name: 'C', reason: 'voll' },
      { name: 'D', reason: 'voll' },
    ]);
  });

  it('leere Zeilen und reine Emojis werden ignoriert, lange Namen gekürzt', () => {
    const r = parseNameList('\n\n🎾🎾\n,,;\nMaximilian-Alexander von Hohenberg', []);
    expect(r.added).toEqual(['Maximilian-Alexander von']);
    expect(r.skipped).toEqual([]);
  });
});

describe('Ausfall unter 4 Spieler', () => {
  it('beendet das Turnier; „Zurück“ holt den Spieler samt Restplan zurück', () => {
    let t = createTournament(players(4), { ...DEFAULT_SETTINGS, courts: 1 }, 1);
    t = setResult(t, 0, 0, 10, 6);
    const before = t;
    t = dropPlayerAndFinish(t, 'p2');
    expect(t.finished).toBe(true);
    expect(t.activeIds).not.toContain('p2');
    expect(t.rounds).toHaveLength(1);
    t = reopenTournament(t);
    expect(t.finished).toBe(false);
    expect(t.activeIds).toEqual(before.activeIds);
    expect(t.rounds).toEqual(before.rounds);
    expect(t.undo).toEqual(before.undo);
  });
});
