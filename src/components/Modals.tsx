import React, { useEffect, useRef, useState } from 'react';
import { BarChart3, Check, Copy, Flame, Home, Play, RotateCcw, Share2, X } from 'lucide-react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getLocalDateKey, getPuzzlesForLanguage, PuzzleDefinition } from '../data/puzzles';
import {
  BoardState,
  countTotalHintTiersUsed,
  Difficulty,
  DIFFICULTY_PRESETS,
  generateShareText,
  tileFeedbackToEmoji,
} from '../game/rules';
import { buildWeeklyCompletionSeries, PlayerStats, WeeklyCompletionPoint } from '../game/storage';
import { getTranslations } from '../i18n/translations';
import { SupportedLanguage } from '../i18n/types';
import { haptics } from '../utils/haptics';
import { StreakVisualizer } from './StreakVisualizer';

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      const ok = document.execCommand('copy');
      return ok;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }
  return false;
}

interface OutcomeModalProps {
  open: boolean;
  lang: SupportedLanguage;
  mode: 'daily' | 'practice';
  puzzleNumber: number;
  puzzle: PuzzleDefinition;
  board: BoardState;
  stats: PlayerStats;
  onClose: () => void;
  onOpenStats: () => void;
  onPlayPracticeNext: () => void;
  onReturnTitle: () => void;
}

export const OutcomeModal: React.FC<OutcomeModalProps> = ({
  open,
  lang,
  mode,
  puzzleNumber,
  puzzle,
  board,
  stats,
  onClose,
  onOpenStats,
  onPlayPracticeNext,
  onReturnTitle,
}) => {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!open) return null;

  const t = getTranslations(lang);
  const langPuzzles = getPuzzlesForLanguage(lang);
  const won = board.outcome === 'won';
  const hintsUsed = countTotalHintTiersUsed(board);
  const winPct = stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;
  const activeDifficulty = board.difficulty ?? 'normal';

  const shareText = generateShareText({
    puzzleNumber: mode === 'daily' ? puzzleNumber : langPuzzles.findIndex((p) => p.id === puzzle.id) + 1,
    startWord: puzzle.words[0],
    goalWord: puzzle.words[5],
    won,
    checksUsed: board.checksUsed,
    maxChecks: board.maxChecks,
    streak: stats.currentStreak,
    hintsUsed,
    shareRows: board.shareRows,
    lang,
    difficulty: mode === 'daily' ? activeDifficulty : undefined,
  });

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(shareText);
    if (ok) {
      haptics.vibrateTilePlace();
    }
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="outcome-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[rgba(24,26,24,0.16)] rounded-2xl max-w-md w-full p-6 shadow-xl my-auto">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="text-xs font-mono text-[#5b5e58] tabular-nums mb-1">
              {mode === 'daily'
                ? `${t.title.dailyLabel(puzzleNumber)} · ${t.difficulty[activeDifficulty]}`
                : t.hud.practiceTag(puzzle.title)}
            </div>
            <h2 id="outcome-modal-title" className="font-display text-2xl font-bold text-[#181a18]">
              {won ? t.modals.outcomeWon : t.modals.outcomeLost}
            </h2>
            <p className="text-xs text-[#5b5e58] mt-1">
              {won
                ? board.winMode === 'alternate'
                  ? t.modals.outcomeAlternate
                  : t.modals.outcomeCanonical(puzzle.words[0], puzzle.words[5], board.checksUsed)
                : t.modals.outcomeCanonicalReveal(puzzle.words.join(' → '))}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.closeAria}
            className="w-10 h-10 rounded-lg hover:bg-[#eae8e1] flex items-center justify-center text-[#5b5e58] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Streak & Stats Row */}
        <div className="grid grid-cols-4 gap-2 mb-5">
          {[
            { label: t.modals.played, value: stats.played },
            { label: t.modals.winPct, value: `${winPct}%` },
            { label: t.modals.streak, value: stats.currentStreak },
            { label: t.modals.best, value: stats.maxStreak },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-[#f8f7f3] border border-[rgba(24,26,24,0.08)] py-2.5 px-2 text-center"
            >
              <div className="text-xl font-bold font-mono text-[#181a18] tabular-nums">
                {stat.value}
              </div>
              <div className="text-[11px] text-[#5b5e58] truncate">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Spoiler-Free Result Grid Preview */}
        <div className="rounded-xl bg-[#f8f7f3] border border-[rgba(24,26,24,0.1)] p-4 mb-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#181a18] mb-2 gap-2">
            <span>{t.modals.spoilerFreeGrid}</span>
            <span className="font-mono text-[#5b5e58] tabular-nums whitespace-nowrap">
              {won ? `${board.checksUsed}/${board.maxChecks}` : `X/${board.maxChecks}`} ·{' '}
              {t.modals.hintsCount(hintsUsed)}
            </span>
          </div>

          <div
            dir="ltr"
            data-testid="share-emoji-grid"
            className="flex flex-col items-center gap-1 py-2 font-mono text-base leading-none select-all"
          >
            {board.shareRows.length === 0 ? (
              <span className="text-xs text-[#5b5e58]">{t.modals.noChecksRecorded}</span>
            ) : (
              board.shareRows.map((row, idx) => (
                <div key={idx} className="tracking-widest">
                  {row.tiles.map(tileFeedbackToEmoji).join('')}
                </div>
              ))
            )}
          </div>

          <button
            type="button"
            data-testid="share-result-btn"
            onClick={handleCopy}
            className="mt-3 w-full inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-[#181a18] hover:bg-[#2d302d] text-white font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#86efac]" aria-hidden="true" />
                <span>{t.modals.copied}</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" aria-hidden="true" />
                <Copy className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                <span>{t.modals.copyResult}</span>
              </>
            )}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? t.modals.copied : ''}
          </span>
        </div>

        {/* Next Actions */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <button
            type="button"
            data-start="true"
            onClick={onPlayPracticeNext}
            className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            {t.modals.practiceNext}
          </button>
          <button
            type="button"
            data-testid="outcome-view-stats-btn"
            onClick={onOpenStats}
            className="inline-flex items-center justify-center gap-1.5 h-11 px-3.5 rounded-lg bg-[#f8f7f3] hover:bg-[#eae8e1] border border-[rgba(24,26,24,0.12)] text-[#181a18] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <BarChart3 className="w-4 h-4 text-[#15803d]" aria-hidden="true" />
            {t.modals.viewStatsBtn}
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="inline-flex items-center justify-center gap-1.5 h-11 px-3.5 rounded-lg bg-[#eae8e1] hover:bg-[#dcd8ce] text-[#181a18] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            {t.modals.titleBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

interface PauseModalProps {
  open: boolean;
  lang: SupportedLanguage;
  mode: 'daily' | 'practice';
  difficulty: Difficulty;
  currentPuzzleId: string;
  onChangeDifficulty: (difficulty: Difficulty) => void;
  onResume: () => void;
  onRestart: () => void;
  onSelectPuzzle: (puzzleId: string) => void;
  onReturnDaily: () => void;
  onReturnTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  open,
  lang,
  mode,
  difficulty,
  currentPuzzleId,
  onChangeDifficulty,
  onResume,
  onRestart,
  onSelectPuzzle,
  onReturnDaily,
  onReturnTitle,
}) => {
  if (!open) return null;

  const t = getTranslations(lang);
  const puzzles = getPuzzlesForLanguage(lang);
  const activePreset = DIFFICULTY_PRESETS[difficulty];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[rgba(24,26,24,0.16)] rounded-2xl max-w-md w-full p-6 shadow-xl my-auto max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 id="pause-modal-title" className="font-display text-2xl font-bold text-[#181a18]">
            {t.modals.pauseTitle}
          </h2>
          <button
            type="button"
            onClick={onResume}
            aria-label={t.modals.resumeAria}
            className="w-10 h-10 rounded-lg hover:bg-[#eae8e1] flex items-center justify-center text-[#5b5e58] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-2.5 mb-5">
          <button
            type="button"
            onClick={onResume}
            className="w-full h-11 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white font-semibold text-sm cursor-pointer whitespace-nowrap"
          >
            {t.modals.resumeBtn}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-lg bg-[#eae8e1] hover:bg-[#dcd8ce] text-[#181a18] font-semibold text-sm cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            {t.modals.restartBtn}
          </button>
          {mode === 'practice' && (
            <button
              type="button"
              onClick={onReturnDaily}
              className="w-full h-11 rounded-lg bg-[#f8f7f3] hover:bg-[#eae8e1] border border-[rgba(24,26,24,0.12)] text-[#181a18] font-semibold text-sm cursor-pointer whitespace-nowrap"
            >
              {t.modals.switchDailyBtn}
            </button>
          )}
          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full h-11 rounded-lg bg-white hover:bg-[#f8f7f3] border border-[rgba(24,26,24,0.12)] text-[#5b5e58] font-semibold text-sm cursor-pointer whitespace-nowrap"
          >
            {t.modals.returnTitleBtn}
          </button>
        </div>

        {/* Daily Difficulty Selector */}
        <div className="py-4 border-t border-[rgba(24,26,24,0.1)]">
          <div className="flex items-center justify-between text-xs mb-2 gap-2">
            <span className="font-semibold text-[#181a18]">{t.difficulty.label}</span>
            <span className="font-mono text-[#5b5e58] tabular-nums">
              {t.difficulty.summary(activePreset.maxChecks, activePreset.startingRevealedCount)}
            </span>
          </div>
          <div
            role="group"
            aria-label={t.difficulty.label}
            className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#eae8e1] border border-[rgba(24,26,24,0.08)]"
          >
            {(['easy', 'normal', 'hard'] as Difficulty[]).map((level) => {
              const selected = difficulty === level;
              return (
                <button
                  key={level}
                  type="button"
                  data-pause-difficulty={level}
                  aria-pressed={selected}
                  onClick={() => onChangeDifficulty(level)}
                  className={`h-9 px-2.5 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-white text-[#181a18] shadow-xs'
                      : 'text-[#5b5e58] hover:text-[#181a18]'
                  }`}
                >
                  {t.difficulty[level]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-[rgba(24,26,24,0.1)]">
          <h3 className="text-xs font-semibold text-[#181a18] mb-2">
            {t.modals.archiveTitle(puzzles.length)}
          </h3>
          <div className="grid grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pe-1">
            {puzzles.map((p, idx) => {
              const active = mode === 'practice' && p.id === currentPuzzleId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPuzzle(p.id)}
                  className={`text-start px-2.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#f0fdf4] border-[#15803d] text-[#14532d] font-semibold'
                      : 'bg-[#f8f7f3] hover:bg-[#eae8e1] border-[rgba(24,26,24,0.08)] text-[#181a18]'
                  }`}
                >
                  <div className="font-mono text-[11px] text-[#5b5e58]" dir="ltr">
                    #{idx + 1} · {p.words[0]} → {p.words[5]}
                  </div>
                  <div className="truncate">{p.title}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

interface StatsModalProps {
  open: boolean;
  lang: SupportedLanguage;
  stats: PlayerStats;
  dateKey?: string;
  celebrateStreak?: boolean;
  onClose: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  open,
  lang,
  stats,
  dateKey,
  celebrateStreak = false,
  onClose,
}) => {
  if (!open) return null;
  const t = getTranslations(lang);
  const winPct = stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;
  const distBuckets = [4, 5, 6, 7, 8, 9, 10];
  if ((stats.distribution[11] ?? 0) > 0 || (stats.distribution[12] ?? 0) > 0) {
    distBuckets.push(11, 12);
  }
  const maxBucket = Math.max(1, ...distBuckets.map((k) => stats.distribution[k] ?? 0));
  const resolvedDateKey = dateKey ?? getLocalDateKey();
  const weeklyData = buildWeeklyCompletionSeries(stats, resolvedDateKey, t.modals.weekdaysShort);
  const weeklyTotal = weeklyData.reduce((sum, pt) => sum + pt.completed, 0);

  const statItems = [
    { key: 'played', label: t.modals.played, value: stats.played, isStreak: false },
    { key: 'winPct', label: t.modals.winPct, value: `${winPct}%`, isStreak: false },
    { key: 'streak', label: t.modals.streak, value: stats.currentStreak, isStreak: true },
    { key: 'best', label: t.modals.best, value: stats.maxStreak, isStreak: false },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[rgba(24,26,24,0.16)] rounded-2xl max-w-md w-full p-6 shadow-xl my-auto max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 id="stats-modal-title" className="font-display text-2xl font-bold text-[#181a18]">
              {t.modals.statsTitle}
            </h2>
            {celebrateStreak && stats.currentStreak > 0 && (
              <p className="text-xs font-medium text-[#15803d] mt-0.5 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                {t.modals.streakCelebration}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.closeAria}
            className="w-10 h-10 rounded-lg hover:bg-[#eae8e1] flex items-center justify-center text-[#5b5e58] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-5">
          {statItems.map((stat) => {
            const shouldAnimate = stat.isStreak && celebrateStreak;
            return (
              <div
                key={stat.key}
                data-testid={stat.isStreak ? 'streak-card' : undefined}
                data-celebrate={shouldAnimate ? 'true' : undefined}
                className={`relative rounded-xl border py-2.5 px-2 text-center transition-colors ${
                  shouldAnimate
                    ? 'bg-[#f0fdf4] border-[#15803d]/45'
                    : 'bg-[#f8f7f3] border-[rgba(24,26,24,0.08)]'
                }`}
              >
                {shouldAnimate && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#15803d]/60 animate-streak-ring"
                  />
                )}
                <div
                  data-testid={stat.isStreak ? 'streak-value' : undefined}
                  className={`text-xl font-bold font-mono tabular-nums inline-flex items-center justify-center gap-1 ${
                    shouldAnimate
                      ? 'text-[#15803d] animate-streak-celebrate'
                      : 'text-[#181a18]'
                  }`}
                >
                  {shouldAnimate && <Flame className="w-4 h-4 text-[#15803d] shrink-0" aria-hidden="true" />}
                  <span>{stat.value}</span>
                </div>
                <div className="text-[11px] text-[#5b5e58] truncate">{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* 7-Day Weekly Performance Streak Trend (Recharts) */}
        <div className="mb-5 rounded-xl bg-[#f8f7f3] border border-[rgba(24,26,24,0.08)] p-3.5">
          <div className="flex items-center justify-between mb-2 gap-2">
            <h3 className="text-xs font-semibold text-[#181a18]">
              {t.modals.weeklyTrendTitle}
            </h3>
            <span className="text-[11px] font-mono text-[#15803d] font-semibold tabular-nums whitespace-nowrap">
              {t.modals.weeklyCompleted(weeklyTotal)}
            </span>
          </div>
          <div dir="ltr" className="w-full h-28" data-testid="weekly-streak-chart">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={weeklyData} margin={{ top: 8, right: 6, left: -26, bottom: 0 }}>
                <XAxis
                  dataKey="dayLabel"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#5b5e58', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                />
                <YAxis
                  domain={[0, 1]}
                  ticks={[0, 1]}
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#5b5e58', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(24, 26, 24, 0.05)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const pt = payload[0].payload as WeeklyCompletionPoint;
                    return (
                      <div className="rounded-lg bg-[#181a18] text-[#f4f3ef] px-2.5 py-1.5 text-[11px] font-mono shadow-md">
                        <div className="font-semibold">{pt.dateKey}</div>
                        <div>
                          {pt.won
                            ? t.modals.tooltipSolved(pt.checksUsed, pt.maxChecks)
                            : pt.checksUsed !== null
                              ? t.modals.tooltipAttempted
                              : t.modals.tooltipEmpty}
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="completed" radius={[5, 5, 0, 0]} maxBarSize={28} isAnimationActive={false}>
                  {weeklyData.map((entry) => (
                    <Cell
                      key={entry.dateKey}
                      fill={entry.won ? '#15803d' : '#d6d3cb'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 30-Day Activity Heatmap (Recharts) fetching daily history from localStorage */}
        <StreakVisualizer
          lang={lang}
          dateKey={resolvedDateKey}
          refreshKey={stats.played + stats.won + stats.totalHintsUsed}
        />

        <h3 className="text-xs font-semibold text-[#181a18] mb-2">{t.modals.checkDistribution}</h3>
        <div className="flex flex-col gap-1.5">
          {distBuckets.map((checks) => {
            const count = stats.distribution[checks] ?? 0;
            const widthPct = Math.max(8, Math.round((count / maxBucket) * 100));
            return (
              <div key={checks} className="flex items-center gap-2 text-xs font-mono">
                <span className="w-5 text-end text-[#5b5e58] tabular-nums">{checks}</span>
                <div className="flex-1 bg-[#f4f3ef] rounded h-5 overflow-hidden">
                  <div
                    className={`h-full rounded flex items-center justify-end px-2 text-[11px] font-semibold tabular-nums ${
                      count > 0 ? 'bg-[#15803d] text-white' : 'bg-[#eae8e1] text-[#5b5e58]'
                    }`}
                    style={{ width: `${count > 0 ? widthPct : 8}%` }}
                  >
                    {count}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface RulesModalProps {
  open: boolean;
  lang: SupportedLanguage;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, lang, onClose }) => {
  if (!open) return null;
  const t = getTranslations(lang);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[rgba(24,26,24,0.16)] rounded-2xl max-w-md w-full p-6 shadow-xl my-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 id="rules-modal-title" className="font-display text-2xl font-bold text-[#181a18]">
            {t.modals.rulesTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.closeAria}
            className="w-10 h-10 rounded-lg hover:bg-[#eae8e1] flex items-center justify-center text-[#5b5e58] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3 text-sm text-[#181a18] leading-relaxed">
          <p>{t.modals.rulesIntro1}</p>
          <p>{t.modals.rulesIntro2}</p>
          <div className="rounded-xl bg-[#f8f7f3] border border-[rgba(24,26,24,0.08)] p-3.5 space-y-2 text-xs">
            <div className="font-semibold text-[#181a18]">{t.modals.tileColorsTitle}</div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-[#15803d] text-white font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <span>{t.modals.colorExactDesc}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-[#b45309] text-white font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <span>{t.modals.colorPresentDesc}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-[#52554e] text-white font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <span>{t.modals.colorAbsentDesc}</span>
            </div>
          </div>
          <div className="rounded-xl bg-[#eff6ff] border border-[#bfdbfe] p-3.5 space-y-1 text-xs text-[#1e3a8a]">
            <div className="font-semibold">{t.modals.hintSystemTitle}</div>
            <p>{t.modals.hintTier1Desc}</p>
            <p>{t.modals.hintTier2Desc}</p>
            <p>{t.modals.hintTier3Desc}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full h-11 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white font-semibold text-sm cursor-pointer"
        >
          {t.modals.gotIt}
        </button>
      </div>
    </div>
  );
};
