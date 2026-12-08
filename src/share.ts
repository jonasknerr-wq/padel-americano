/**
 * Endstand teilen: als Text (immer) und als Bild (wo möglich), über das Teilen-Menü
 * des Handys (z. B. WhatsApp). Fallback: Text in die Zwischenablage.
 */
import { fmt1 } from './format';
import type { StandingRow } from './logic/standings';
import type { TournamentStats } from './logic/stats';
import { modeLabel, playerName, type Tournament } from './logic/tournament';

export interface ShareInput {
  t: Pick<Tournament, 'players' | 'settings'>;
  rows: StandingRow[];
  stats: TournamentStats;
  /** true = Endstand, false = Zwischenstand */
  final: boolean;
  date?: Date;
}

const medal = (rank: number) => (rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}.`);

/** Punkte wie in der Tabelle: klassisch ganze Zahlen, Zeit-Modus mit einer Nachkommastelle. */
function pts(points: number, classic: boolean): string {
  return classic ? `${Math.round(points)}` : fmt1(points);
}

export function resultText({ t, rows, stats, final, date = new Date() }: ShareInput): string {
  const classic = t.settings.mode === 'classic';
  const name = (id: string) => playerName(t, id);
  const d = date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const lines: string[] = [];
  lines.push(`🎾 Padel Americano – ${final ? 'Endstand' : 'Zwischenstand'} ${d}`);
  lines.push(modeLabel(t.settings));
  lines.push('');
  for (const r of rows.filter((x) => x.matches > 0)) {
    lines.push(`${medal(r.rank)} ${r.name} – ${pts(r.points, classic)} Pkt (Ø ${fmt1(r.avgPoints)}, ${r.wins}/${r.draws}/${r.losses})`);
  }
  const extra: string[] = [];
  if (stats.bestPair) {
    extra.push(`Bestes Duo: ${name(stats.bestPair.ids[0])} & ${name(stats.bestPair.ids[1])} (Ø ${fmt1(stats.bestPair.avgPoints)})`);
  }
  if (stats.biggestWin) {
    const w = stats.biggestWin;
    extra.push(`Höchster Sieg: ${name(w.winners[0])} & ${name(w.winners[1])} ${w.rawWin}:${w.rawLose} (Runde ${w.round + 1})`);
  }
  if (stats.mostWins) {
    extra.push(`Meiste Siege: ${stats.mostWins.ids.map(name).join(', ')} (${stats.mostWins.wins})`);
  }
  if (extra.length) lines.push('', ...extra);
  return lines.join('\n');
}

/** Bild des Stands (PNG) per Canvas. Gibt null zurück, wenn der Browser kein Canvas kann. */
export async function resultImage(input: ShareInput): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;
  const { t, rows, final } = input;
  const classic = t.settings.mode === 'classic';
  const list = rows.filter((r) => r.matches > 0).slice(0, 12);
  const W = 1080;
  const rowH = 78;
  const top = 250;
  const H = top + list.length * rowH + 90;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const font = (w: number, s: number) => `${w} ${s}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

  ctx.fillStyle = '#07110d';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#d7f04a';
  ctx.fillRect(0, 0, W, 14);
  ctx.fillStyle = '#f3f8f5';
  ctx.font = font(800, 64);
  ctx.fillText(final ? 'Endstand' : 'Zwischenstand', 60, 120);
  ctx.fillStyle = '#a7bab1';
  ctx.font = font(600, 34);
  ctx.fillText(`Padel Americano · ${modeLabel(t.settings)}`, 60, 175);
  ctx.font = font(700, 28);
  ctx.textAlign = 'right';
  ctx.fillText('Punkte', W - 260, 225);
  ctx.fillText('Ø', W - 60, 225);
  ctx.textAlign = 'left';

  list.forEach((r, i) => {
    const y = top + i * rowH;
    if (r.rank <= 3) {
      ctx.fillStyle = ['#d7f04a', '#c9d3cf', '#e0b48a'][r.rank - 1];
      ctx.fillRect(40, y + 6, W - 80, rowH - 12);
      ctx.fillStyle = '#07110d';
    } else {
      ctx.fillStyle = i % 2 ? '#10201a' : '#0b1813';
      ctx.fillRect(40, y + 6, W - 80, rowH - 12);
      ctx.fillStyle = '#f3f8f5';
    }
    ctx.font = font(800, 38);
    ctx.fillText(`${r.rank}.`, 64, y + 52);
    ctx.font = font(700, 38);
    ctx.fillText(r.name.length > 18 ? `${r.name.slice(0, 17)}…` : r.name, 150, y + 52);
    ctx.textAlign = 'right';
    ctx.font = font(600, 36);
    ctx.fillText(pts(r.points, classic), W - 260, y + 52);
    ctx.font = font(800, 38);
    ctx.fillText(fmt1(r.avgPoints), W - 64, y + 52);
    ctx.textAlign = 'left';
  });

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

/**
 * Teilen-Menü mit Bild + Text, wenn das Gerät Dateien teilen kann; sonst nur Text;
 * sonst Text in die Zwischenablage.
 */
export async function shareResult(input: ShareInput): Promise<ShareOutcome> {
  const text = resultText(input);
  const title = input.final ? 'Padel Americano – Endstand' : 'Padel Americano – Zwischenstand';
  try {
    if (navigator.share) {
      const blob = await resultImage(input).catch(() => null);
      const file = blob ? new File([blob], 'padel-americano.png', { type: 'image/png' }) : null;
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ title, text, files: [file] });
      else await navigator.share({ title, text });
      return 'shared';
    }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return 'cancelled';
    // weiter zur Zwischenablage
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}

/** Kurztext für die Rückmeldung nach dem Teilen */
export function shareMessage(o: ShareOutcome): string | null {
  if (o === 'copied') return 'Stand kopiert – zum Einfügen z. B. in WhatsApp';
  if (o === 'failed') return 'Teilen war nicht möglich';
  return null;
}
