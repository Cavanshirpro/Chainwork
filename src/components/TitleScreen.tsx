import React, { useState } from 'react';
import { BookOpen, Layers, Play } from 'lucide-react';
import { PuzzleDefinition } from '../data/puzzles';
import { Difficulty, DIFFICULTY_PRESETS, TileFeedback } from '../game/rules';
import { getTranslations } from '../i18n/translations';
import { splitUnits, SupportedLanguage } from '../i18n/types';
import { LanguageSwitcher } from './LanguageSwitcher';

interface TitleScreenProps {
  lang: SupportedLanguage;
  difficulty: Difficulty;
  puzzleNumber: number;
  dailyPuzzle: PuzzleDefinition;
  dailyCompleted: boolean;
  dailyInProgress: boolean;
  currentStreak: number;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  onChangeDifficulty: (difficulty: Difficulty) => void;
  onStartDaily: () => void;
  onStartPractice: () => void;
  onOpenRules: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  lang,
  difficulty,
  puzzleNumber,
  dailyPuzzle,
  dailyCompleted,
  dailyInProgress,
  currentStreak,
  onChangeLanguage,
  onChangeDifficulty,
  onStartDaily,
  onStartPractice,
  onOpenRules,
}) => {
  const [flippedTile, setFlippedTile] = useState<string | null>(null);
  const t = getTranslations(lang);
  const specimenRows = t.title.specimenRows;
  const activePreset = DIFFICULTY_PRESETS[difficulty];

  const handleSpecimenClick = (rIdx: number, cIdx: number) => {
    const key = `${rIdx}-${cIdx}`;
    setFlippedTile(null);
    requestAnimationFrame(() => setFlippedTile(key));
  };

  const getTileClasses = (fb: TileFeedback) => {
    switch (fb) {
      case 'anchor':
        return 'bg-[#181a18] text-[#f4f3ef] border-[#181a18] border-b-[3px] border-b-black';
      case 'exact':
        return 'bg-[#15803d] text-white border-[#14532d] border-b-[3px] border-b-[#052e16]';
      case 'present':
        return 'bg-[#b45309] text-white border-[#92400e] border-b-[3px] border-b-[#451a03]';
      case 'hint':
        return 'bg-[#1d4ed8] text-white border-[#1e40af] border-b-[3px] border-b-[#172554]';
      default:
        return 'bg-white text-[#181a18] border-[#d6d3cb] border-b-[3px] border-b-[#bab6ac]';
    }
  };

  const ctaLabel = dailyCompleted
    ? t.title.viewResult
    : dailyInProgress
      ? t.title.resumeDaily
      : t.title.playDaily;

  return (
    <main className="paper-grid-bg min-h-screen w-full flex flex-col justify-between px-6 py-6 md:px-12 lg:px-20">
      <div className="w-full max-w-5xl mx-auto flex justify-end mb-4">
        <LanguageSwitcher lang={lang} label={t.languageLabel} onChange={onChangeLanguage} />
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-16 items-center">
          {/* Left Column: Bespoke SVG Emblem, Metadata & Primary CTA over calm negative space */}
          <section className="flex flex-col items-start text-start max-w-xl">
            <div className="mb-6" dir="ltr">
              <svg
                viewBox="0 0 320 68"
                className="w-64 sm:w-72 h-auto"
                role="img"
                aria-label="Chainwork emblem"
              >
                {/* Interlocking letterpress tile motif */}
                <rect x="2" y="8" width="44" height="48" rx="7" fill="#181a18" />
                <rect x="2" y="8" width="44" height="44" rx="7" fill="#ffffff" stroke="#181a18" strokeWidth="2.5" />
                <text
                  x="24"
                  y="38"
                  textAnchor="middle"
                  fill="#181a18"
                  fontFamily="Fraunces, Georgia, serif"
                  fontWeight="700"
                  fontSize="24"
                >
                  C
                </text>

                <path
                  d="M48 30 H62"
                  stroke="#15803d"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="55" cy="30" r="3.5" fill="#15803d" />

                <rect x="64" y="8" width="44" height="48" rx="7" fill="#052e16" />
                <rect x="64" y="8" width="44" height="44" rx="7" fill="#15803d" stroke="#14532d" strokeWidth="2" />
                <text
                  x="86"
                  y="38"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontFamily="Fraunces, Georgia, serif"
                  fontWeight="700"
                  fontSize="24"
                >
                  W
                </text>

                <text
                  x="126"
                  y="40"
                  fill="#181a18"
                  fontFamily="Fraunces, Georgia, serif"
                  fontWeight="700"
                  fontSize="32"
                  letterSpacing="-0.5"
                >
                  Chainwork
                </text>
              </svg>
            </div>

            <h1
              className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#181a18] leading-[1.15] mb-4"
              style={{ textWrap: 'balance' }}
            >
              {t.title.headline}
            </h1>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#5b5e58] font-medium mb-6 tabular-nums">
              <span>{t.title.dailyLabel(puzzleNumber)}</span>
              <span aria-hidden="true">·</span>
              <span>{dailyPuzzle.title}</span>
              <span aria-hidden="true">·</span>
              <span dir="ltr">
                {dailyPuzzle.words[0]} → {dailyPuzzle.words[5]}
              </span>
              {currentStreak > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#15803d] font-semibold">{t.title.streakLabel(currentStreak)}</span>
                </>
              )}
            </div>

            {/* Daily Difficulty Selector */}
            <div className="mb-7 w-full max-w-sm">
              <div className="flex items-center justify-between text-xs mb-2 gap-3">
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
                      data-difficulty={level}
                      aria-pressed={selected}
                      onClick={() => onChangeDifficulty(level)}
                      className={`h-9 px-3 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#15803d] ${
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

            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                data-start="true"
                onClick={onStartDaily}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#15803d] hover:bg-[#166534] active:translate-y-px text-white font-semibold text-base shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                {ctaLabel}
              </button>

              <button
                type="button"
                onClick={onStartPractice}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-white hover:bg-[#eae8e1] text-[#181a18] border border-[rgba(24,26,24,0.16)] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181a18]"
              >
                <Layers className="w-4 h-4" aria-hidden="true" />
                {t.title.practiceArchive}
              </button>

              <button
                type="button"
                onClick={onOpenRules}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-3.5 text-sm font-medium text-[#5b5e58] hover:text-[#181a18] underline-offset-4 hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                {t.title.howToPlay}
              </button>
            </div>
          </section>

          {/* Right Column: Interactive Letterpress Specimen Showcase */}
          <aside
            aria-label={t.title.specimenTitle}
            className="bg-white border border-[rgba(24,26,24,0.12)] rounded-2xl p-6 sm:p-7 shadow-[0_12px_32px_rgba(24,26,24,0.06)] max-w-md w-full mx-auto"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#5b5e58] mb-5">
              <span>{t.title.specimenTitle}</span>
              <span>{t.title.specimenHint}</span>
            </div>

            <div className="flex flex-col items-center gap-2">
              {specimenRows.map((row, rIdx) => (
                <React.Fragment key={`${lang}-${row.word}-${rIdx}`}>
                  <div className="flex items-center gap-3 w-full justify-between" dir="ltr">
                    <span className="w-14 text-right font-mono text-[11px] uppercase tracking-wider text-[#5b5e58] truncate">
                      {row.label}
                    </span>
                    <div className="flex items-center gap-2">
                      {splitUnits(row.word).map((ch, cIdx) => {
                        const isFlipped = flippedTile === `${rIdx}-${cIdx}`;
                        return (
                          <button
                            key={cIdx}
                            type="button"
                            onClick={() => handleSpecimenClick(rIdx, cIdx)}
                            aria-label={ch}
                            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-lg border font-bold text-lg sm:text-xl flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer select-none ${getTileClasses(row.feedback[cIdx])} ${isFlipped ? 'animate-tile-flip' : ''}`}
                          >
                            {ch}
                          </button>
                        );
                      })}
                    </div>
                    <span className="w-14" aria-hidden="true" />
                  </div>
                  {rIdx < specimenRows.length - 1 && (
                    <div className="h-3 w-px bg-[rgba(24,26,24,0.18)]" aria-hidden="true" />
                  )}
                </React.Fragment>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-[rgba(24,26,24,0.08)] flex items-center justify-between text-xs text-[#5b5e58]">
              <span>{t.title.specimenFootLeft}</span>
              <span>{t.title.specimenFootRight}</span>
            </div>
          </aside>
        </div>
      </div>

      {/* Single flat control hint line in bottom safe margin */}
      <footer className="pt-6 text-center text-xs text-[#5b5e58] tracking-wide">
        {t.title.footerShortcuts}
      </footer>
    </main>
  );
};
