import React, { useEffect, useMemo, useState } from 'react';
import { ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts';
import { getLocalDateKey } from '../data/puzzles';
import {
  buildThirtyDayActivityHeatmap,
  loadDailyHistoryFromStorage,
  PlayerStats,
  ThirtyDayHeatmapCell,
} from '../game/storage';
import { getTranslations } from '../i18n/translations';
import { SupportedLanguage } from '../i18n/types';

interface StreakVisualizerProps {
  lang: SupportedLanguage;
  dateKey?: string;
  /** Optional trigger to re-read localStorage immediately after in-tab stat updates */
  refreshKey?: number;
}

const INTENSITY_COLORS: Record<ThirtyDayHeatmapCell['intensity'], string> = {
  0: '#eae8e1', // No puzzle played
  1: '#e5a93c', // Attempted / not solved
  2: '#86efac', // Solved (8+ checks)
  3: '#22c55e', // Solved (6-7 checks)
  4: '#15803d', // Solved (<=5 checks)
};

interface CustomShapeProps {
  cx?: number;
  cy?: number;
  payload?: ThirtyDayHeatmapCell;
}

const renderHeatmapCell = (props: unknown) => {
  const { cx, cy, payload } = (props ?? {}) as CustomShapeProps;
  if (typeof cx !== 'number' || typeof cy !== 'number' || !Number.isFinite(cx) || !Number.isFinite(cy) || !payload) {
    return <g />;
  }

  const width = 28;
  const height = 16;
  const fill = INTENSITY_COLORS[payload.intensity];
  const stroke = payload.isToday ? '#181a18' : 'rgba(24,26,24,0.12)';
  const strokeWidth = payload.isToday ? 1.5 : 1;

  return (
    <g
      data-testid="heatmap-cell"
      data-date={payload.dateKey}
      data-status={payload.status}
      data-intensity={payload.intensity}
    >
      <rect
        x={cx - width / 2}
        y={cy - height / 2}
        width={width}
        height={height}
        rx={4}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    </g>
  );
};

export const StreakVisualizer: React.FC<StreakVisualizerProps> = ({
  lang,
  dateKey,
  refreshKey = 0,
}) => {
  const t = getTranslations(lang);
  const resolvedDateKey = dateKey ?? getLocalDateKey();
  const [storedStats, setStoredStats] = useState<PlayerStats>(() => loadDailyHistoryFromStorage());

  useEffect(() => {
    setStoredStats(loadDailyHistoryFromStorage());
  }, [resolvedDateKey, refreshKey]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (!event.key || event.key === 'chainwork_stats_v1') {
        setStoredStats(loadDailyHistoryFromStorage());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const cells = useMemo(
    () => buildThirtyDayActivityHeatmap(storedStats, resolvedDateKey),
    [storedStats, resolvedDateKey],
  );

  const solvedCount = useMemo(
    () => cells.filter((c) => c.status === 'solved').length,
    [cells],
  );

  const maxWeekIndex = useMemo(
    () => cells.reduce((max, c) => Math.max(max, c.weekIndex), 4),
    [cells],
  );

  const weekTicks = useMemo(() => {
    const seen = new Map<number, string>();
    for (const cell of cells) {
      if (!seen.has(cell.weekIndex)) {
        seen.set(cell.weekIndex, cell.shortDate);
      }
    }
    return {
      ticks: Array.from(seen.keys()),
      labels: seen,
    };
  }, [cells]);

  return (
    <section
      aria-label={t.modals.heatmapTitle}
      data-testid="streak-visualizer"
      className="mb-5 rounded-xl bg-[#f8f7f3] border border-[rgba(24,26,24,0.08)] p-3.5"
    >
      <div className="flex items-center justify-between mb-2 gap-2">
        <h3 className="text-xs font-semibold text-[#181a18] truncate">
          {t.modals.heatmapTitle}
        </h3>
        <span
          data-testid="heatmap-active-summary"
          className="text-[11px] font-mono text-[#15803d] font-semibold tabular-nums whitespace-nowrap shrink-0"
        >
          {t.modals.heatmapActiveDays(solvedCount)}
        </span>
      </div>

      <div dir="ltr" className="w-full h-44" data-testid="thirty-day-heatmap-chart">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <ScatterChart margin={{ top: 6, right: 12, left: -16, bottom: 2 }}>
            <XAxis
              type="number"
              dataKey="weekIndex"
              domain={[-0.6, maxWeekIndex + 0.6]}
              ticks={weekTicks.ticks}
              axisLine={false}
              tickLine={false}
              interval={0}
              tickFormatter={(val: number) => weekTicks.labels.get(val) ?? ''}
              tick={{ fill: '#5b5e58', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            />
            <YAxis
              type="number"
              dataKey="dayOfWeek"
              domain={[-0.6, 6.6]}
              ticks={[0, 1, 2, 3, 4, 5, 6]}
              reversed
              axisLine={false}
              tickLine={false}
              interval={0}
              tickFormatter={(val: number) => (t.modals.weekdaysShort[val] ?? '').slice(0, 2)}
              tick={{ fill: '#5b5e58', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            />
            <ZAxis type="number" dataKey="intensity" range={[260, 260]} />
            <Tooltip
              cursor={false}
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const cell = payload[0].payload as ThirtyDayHeatmapCell;
                return (
                  <div className="rounded-lg bg-[#181a18] text-[#f4f3ef] px-2.5 py-1.5 text-[11px] font-mono shadow-md">
                    <div className="font-semibold">{cell.dateKey}</div>
                    <div>
                      {cell.status === 'solved'
                        ? t.modals.tooltipSolved(cell.checksUsed, cell.maxChecks)
                        : cell.status === 'attempted'
                          ? t.modals.tooltipAttempted
                          : t.modals.tooltipEmpty}
                    </div>
                  </div>
                );
              }}
            />
            <Scatter
              data={cells}
              isAnimationActive={false}
              shape={renderHeatmapCell}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Quiet color legend — no pills */}
      <div className="mt-2 flex items-center justify-between text-[11px] text-[#5b5e58] font-mono gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className="inline-block w-2.5 h-2.5 rounded-[2px] border border-[rgba(24,26,24,0.12)]"
            style={{ backgroundColor: INTENSITY_COLORS[1] }}
            aria-hidden="true"
          />
          <span>{t.modals.heatmapMissed}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span>{t.modals.heatmapLess}</span>
          {([0, 2, 3, 4] as const).map((level) => (
            <span
              key={level}
              className="inline-block w-2.5 h-2.5 rounded-[2px] border border-[rgba(24,26,24,0.12)]"
              style={{ backgroundColor: INTENSITY_COLORS[level] }}
              aria-hidden="true"
            />
          ))}
          <span>{t.modals.heatmapMore}</span>
        </div>
      </div>
    </section>
  );
};
