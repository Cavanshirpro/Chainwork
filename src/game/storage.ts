import { BoardState, Difficulty, isDifficulty } from './rules';

export interface DailyRecord {
  won: boolean;
  checksUsed: number;
  maxChecks?: number;
}

export interface PlayerStats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  lastCompletedDateKey: string | null;
  distribution: Record<number, number>; // checksUsed -> count
  totalHintsUsed: number;
  dailyHistory: Record<string, DailyRecord>;
}

export interface WeeklyCompletionPoint {
  dateKey: string;
  dayLabel: string;
  completed: number;
  won: boolean;
  checksUsed: number | null;
  maxChecks: number;
}

export type HeatmapActivityStatus = 'none' | 'attempted' | 'solved';

export interface ThirtyDayHeatmapCell {
  dateKey: string;
  shortDate: string;
  dayOfWeek: number; // 0 (Sun) .. 6 (Sat)
  weekIndex: number; // 0..5 column in 30-day calendar matrix
  status: HeatmapActivityStatus;
  /** 0 = empty, 1 = attempted/lost, 2 = solved (8+ checks), 3 = solved (6-7 checks), 4 = solved (<=5 checks) */
  intensity: 0 | 1 | 2 | 3 | 4;
  checksUsed: number | null;
  maxChecks: number;
  isToday: boolean;
}

export interface SavedDailySession {
  dateKey: string;
  puzzleId: string;
  difficulty?: Difficulty;
  board: BoardState;
  recordedInStats: boolean;
}

const STATS_KEY = 'chainwork_stats_v1';
const DAILY_SESSION_KEY = 'chainwork_daily_v1';
const DIFFICULTY_KEY = 'chainwork_difficulty_v1';
const MUTE_KEY = 'chainwork_muted_v1';

export const DEFAULT_STATS: PlayerStats = {
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  lastCompletedDateKey: null,
  distribution: {},
  totalHintsUsed: 0,
  dailyHistory: {},
};

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  const py = dt.getUTCFullYear();
  const pm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const pd = String(dt.getUTCDate()).padStart(2, '0');
  return `${py}-${pm}-${pd}`;
}

function previousDateKey(dateKey: string): string {
  return shiftDateKey(dateKey, -1);
}

const SHORT_WEEKDAYS: [string, string, string, string, string, string, string] = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
];

export function buildWeeklyCompletionSeries(
  stats: PlayerStats,
  endDateKey: string,
  weekdaysShort: readonly string[] = SHORT_WEEKDAYS,
): WeeklyCompletionPoint[] {
  const points: WeeklyCompletionPoint[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const dk = shiftDateKey(endDateKey, offset);
    const [y, m, d] = dk.split('-').map(Number);
    const utcDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const record = stats.dailyHistory[dk];
    const isLegacyToday =
      !record && stats.lastCompletedDateKey === dk && stats.won > 0;
    const completed = record ? (record.won ? 1 : 0) : isLegacyToday ? 1 : 0;

    points.push({
      dateKey: dk,
      dayLabel: weekdaysShort[utcDay] ?? SHORT_WEEKDAYS[utcDay],
      completed,
      won: completed === 1,
      checksUsed: record ? record.checksUsed : null,
      maxChecks: record?.maxChecks ?? 10,
    });
  }
  return points;
}

export function buildThirtyDayActivityHeatmap(
  stats: PlayerStats,
  endDateKey: string,
): ThirtyDayHeatmapCell[] {
  const firstDateKey = shiftDateKey(endDateKey, -29);
  const [fy, fm, fd] = firstDateKey.split('-').map(Number);
  const firstWeekday = new Date(Date.UTC(fy, fm - 1, fd)).getUTCDay();
  const cells: ThirtyDayHeatmapCell[] = [];

  for (let i = 0; i < 30; i++) {
    const dk = shiftDateKey(firstDateKey, i);
    const [y, m, d] = dk.split('-').map(Number);
    const dayOfWeek = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const weekIndex = Math.floor((firstWeekday + i) / 7);
    const record = stats.dailyHistory[dk];
    const isLegacyWin =
      !record && stats.lastCompletedDateKey === dk && stats.won > 0;

    let status: HeatmapActivityStatus = 'none';
    let intensity: 0 | 1 | 2 | 3 | 4 = 0;

    if (record) {
      if (record.won) {
        status = 'solved';
        if (record.checksUsed <= 5) {
          intensity = 4;
        } else if (record.checksUsed <= 7) {
          intensity = 3;
        } else {
          intensity = 2;
        }
      } else {
        status = 'attempted';
        intensity = 1;
      }
    } else if (isLegacyWin) {
      status = 'solved';
      intensity = 3;
    }

    cells.push({
      dateKey: dk,
      shortDate: `${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`,
      dayOfWeek,
      weekIndex,
      status,
      intensity,
      checksUsed: record ? record.checksUsed : null,
      maxChecks: record?.maxChecks ?? 10,
      isToday: dk === endDateKey,
    });
  }

  return cells;
}

export function loadDailyHistoryFromStorage(): PlayerStats {
  return loadStats();
}

export function loadStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS, distribution: {}, dailyHistory: {} };
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      played: parsed.played ?? 0,
      won: parsed.won ?? 0,
      currentStreak: parsed.currentStreak ?? 0,
      maxStreak: parsed.maxStreak ?? 0,
      lastCompletedDateKey: parsed.lastCompletedDateKey ?? null,
      distribution: parsed.distribution ?? {},
      totalHintsUsed: parsed.totalHintsUsed ?? 0,
      dailyHistory: parsed.dailyHistory ?? {},
    };
  } catch {
    return { ...DEFAULT_STATS, distribution: {}, dailyHistory: {} };
  }
}

export function saveStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordDailyOutcome(
  stats: PlayerStats,
  dateKey: string,
  won: boolean,
  checksUsed: number,
  hintsUsed: number,
  maxChecks = 10,
): PlayerStats {
  if (stats.lastCompletedDateKey === dateKey) {
    return stats;
  }

  const prevDay = previousDateKey(dateKey);
  const nextStreak = won
    ? stats.lastCompletedDateKey === prevDay
      ? stats.currentStreak + 1
      : 1
    : 0;

  const nextDist = { ...stats.distribution };
  if (won) {
    nextDist[checksUsed] = (nextDist[checksUsed] ?? 0) + 1;
  }

  const nextHistory: Record<string, DailyRecord> = {
    ...stats.dailyHistory,
    [dateKey]: { won, checksUsed, maxChecks },
  };

  const updated: PlayerStats = {
    played: stats.played + 1,
    won: stats.won + (won ? 1 : 0),
    currentStreak: nextStreak,
    maxStreak: Math.max(stats.maxStreak, nextStreak),
    lastCompletedDateKey: dateKey,
    distribution: nextDist,
    totalHintsUsed: stats.totalHintsUsed + hintsUsed,
    dailyHistory: nextHistory,
  };

  saveStats(updated);
  return updated;
}

function dailySessionStorageKey(lang: string, difficulty: Difficulty): string {
  return `${DAILY_SESSION_KEY}:${lang}:${difficulty}`;
}

export function loadDailySession(
  dateKey: string,
  lang = 'en',
  difficulty: Difficulty = 'normal',
): SavedDailySession | null {
  try {
    const raw =
      localStorage.getItem(dailySessionStorageKey(lang, difficulty)) ??
      (difficulty === 'normal' ? localStorage.getItem(`${DAILY_SESSION_KEY}:${lang}`) : null) ??
      (lang === 'en' && difficulty === 'normal' ? localStorage.getItem(DAILY_SESSION_KEY) : null);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedDailySession;
    if (parsed.dateKey !== dateKey) return null;
    if (parsed.difficulty && parsed.difficulty !== difficulty) return null;
    return {
      ...parsed,
      difficulty,
      board: {
        ...parsed.board,
        difficulty: parsed.board.difficulty ?? difficulty,
      },
    };
  } catch {
    return null;
  }
}

export function saveDailySession(
  session: SavedDailySession,
  lang = 'en',
  difficulty: Difficulty = 'normal',
): void {
  try {
    localStorage.setItem(
      dailySessionStorageKey(lang, difficulty),
      JSON.stringify({ ...session, difficulty }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDifficulty(): Difficulty {
  try {
    const raw = localStorage.getItem(DIFFICULTY_KEY);
    return isDifficulty(raw) ? raw : 'normal';
  } catch {
    return 'normal';
  }
}

export function saveDifficulty(difficulty: Difficulty): void {
  try {
    localStorage.setItem(DIFFICULTY_KEY, difficulty);
  } catch {
    // Ignore
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Ignore
  }
}
