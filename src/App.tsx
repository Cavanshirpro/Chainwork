import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, HelpCircle, Pause, Volume2, VolumeX } from 'lucide-react';
import {
  getDailyPuzzle,
  getLocalDateKey,
  getPuzzlesForLanguage,
  PuzzleDefinition,
} from './data/puzzles';
import {
  applyHintTier,
  BoardState,
  countTotalHintTiersUsed,
  createInitialBoard,
  Difficulty,
  isRungLocked,
  submitRungGuess,
} from './game/rules';
import {
  loadDailySession,
  loadDifficulty,
  loadMuted,
  loadStats,
  PlayerStats,
  recordDailyOutcome,
  saveDailySession,
  saveDifficulty,
  saveMuted,
} from './game/storage';
import { getTranslations, loadLanguage, saveLanguage } from './i18n/translations';
import { getLanguageMeta, normalizeChar, splitUnits, SupportedLanguage } from './i18n/types';
import { soundEngine } from './utils/sound';
import { haptics } from './utils/haptics';
import { TitleScreen } from './components/TitleScreen';
import { ChainBoard } from './components/ChainBoard';
import { LogicLedger } from './components/LogicLedger';
import { TileRack } from './components/TileRack';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { OutcomeModal, PauseModal, RulesModal, StatsModal } from './components/Modals';

type ScreenState = 'title' | 'playing' | 'paused' | 'gameover';

interface DailyStateSlice {
  lang: SupportedLanguage;
  difficulty: Difficulty;
  board: BoardState;
  recordedInStats: boolean;
}

function loadOrCreateDailySlice(
  dateKey: string,
  lang: SupportedLanguage,
  difficulty: Difficulty,
): DailyStateSlice {
  const puzzle = getDailyPuzzle(dateKey, lang).puzzle;
  const saved = loadDailySession(dateKey, lang, difficulty);
  if (saved && saved.puzzleId === puzzle.id) {
    return {
      lang,
      difficulty,
      board: saved.board,
      recordedInStats: saved.recordedInStats,
    };
  }
  return {
    lang,
    difficulty,
    board: createInitialBoard(puzzle, difficulty),
    recordedInStats: false,
  };
}

export default function App() {
  const dateKey = useMemo(() => getLocalDateKey(), []);
  const [lang, setLang] = useState<SupportedLanguage>(() => loadLanguage());
  const [difficulty, setDifficulty] = useState<Difficulty>(() => loadDifficulty());
  const t = useMemo(() => getTranslations(lang), [lang]);

  const langPuzzles = useMemo(() => getPuzzlesForLanguage(lang), [lang]);
  const daily = useMemo(() => getDailyPuzzle(dateKey, lang), [dateKey, lang]);

  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [muted, setMuted] = useState<boolean>(() => {
    const m = loadMuted();
    soundEngine.setMuted(m);
    return m;
  });

  const [mode, setMode] = useState<'daily' | 'practice'>('daily');
  const [practicePuzzleId, setPracticePuzzleId] = useState<string>(
    () => (langPuzzles[1] ?? langPuzzles[0]).id,
  );

  const [dailyState, setDailyState] = useState<DailyStateSlice>(() =>
    loadOrCreateDailySlice(dateKey, lang, difficulty),
  );
  const [practiceBoard, setPracticeBoard] = useState<BoardState>(() =>
    createInitialBoard(langPuzzles[1] ?? langPuzzles[0], 'normal'),
  );

  const [screen, setScreen] = useState<ScreenState>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'playing';
      }
    }
    return 'title';
  });

  const [outcomeModalOpen, setOutcomeModalOpen] = useState(false);
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);

  const [flipNonceByRung, setFlipNonceByRung] = useState<number[]>([0, 0, 0, 0]);
  const [shakeRungIndex, setShakeRungIndex] = useState<number | null>(null);
  const [lastPopKey, setLastPopKey] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    tone: 'neutral' | 'error' | 'success' | 'hint';
  } | null>(null);

  const activePuzzle: PuzzleDefinition = useMemo(() => {
    if (mode === 'daily') return daily.puzzle;
    return langPuzzles.find((p) => p.id === practicePuzzleId) ?? langPuzzles[0];
  }, [mode, daily.puzzle, langPuzzles, practicePuzzleId]);

  const dailyBoard = dailyState.board;
  const dailyRecorded = dailyState.recordedInStats;
  const activeBoard = mode === 'daily' ? dailyBoard : practiceBoard;

  const setActiveBoard = useCallback(
    (updater: (prev: BoardState) => BoardState) => {
      if (mode === 'daily') {
        setDailyState((prev) => ({ ...prev, board: updater(prev.board) }));
      } else {
        setPracticeBoard(updater);
      }
    },
    [mode],
  );

  // Sync HTML lang/dir attributes and persist selected language
  useEffect(() => {
    const meta = getLanguageMeta(lang);
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
    saveLanguage(lang);
  }, [lang]);

  // Sync body[data-state] for state machine clarity & automated checks
  useEffect(() => {
    const bodyState =
      screen === 'title'
        ? 'title'
        : screen === 'paused'
          ? 'paused'
          : activeBoard.outcome !== 'playing' && screen === 'gameover'
            ? 'gameover'
            : 'playing';
    document.body.dataset.state = bodyState;
  }, [screen, activeBoard.outcome]);

  // Persist daily board progress automatically for the matching language & difficulty
  useEffect(() => {
    if (dailyState.lang !== lang || dailyState.difficulty !== difficulty) return;
    saveDailySession(
      {
        dateKey,
        puzzleId: daily.puzzle.id,
        difficulty,
        board: dailyState.board,
        recordedInStats: dailyState.recordedInStats,
      },
      lang,
      difficulty,
    );
  }, [dateKey, daily.puzzle.id, dailyState, lang, difficulty]);

  // Record daily stats once when daily game completes
  useEffect(() => {
    if (
      mode === 'daily' &&
      dailyState.lang === lang &&
      dailyState.difficulty === difficulty &&
      dailyState.board.outcome !== 'playing' &&
      !dailyState.recordedInStats
    ) {
      const updated = recordDailyOutcome(
        stats,
        dateKey,
        dailyState.board.outcome === 'won',
        dailyState.board.checksUsed,
        countTotalHintTiersUsed(dailyState.board),
        dailyState.board.maxChecks,
      );
      setStats(updated);
      setDailyState((prev) =>
        prev.lang === lang && prev.difficulty === difficulty
          ? { ...prev, recordedInStats: true }
          : prev,
      );
    }
  }, [mode, dailyState, lang, difficulty, stats, dateKey]);

  const handleChangeLanguage = useCallback(
    (nextLang: SupportedLanguage) => {
      if (nextLang === lang) return;
      const nextPuzzles = getPuzzlesForLanguage(nextLang);
      const nextPractice = nextPuzzles[1] ?? nextPuzzles[0];
      const nextDailySlice = loadOrCreateDailySlice(dateKey, nextLang, difficulty);

      setLang(nextLang);
      setDailyState(nextDailySlice);
      setPracticePuzzleId(nextPractice.id);
      setPracticeBoard(createInitialBoard(nextPractice, 'normal'));
      setFlipNonceByRung([0, 0, 0, 0]);
      setStatusMessage(null);
      setOutcomeModalOpen(false);
      if (screen === 'gameover' && nextDailySlice.board.outcome === 'playing') {
        setScreen('playing');
      }
    },
    [lang, difficulty, dateKey, screen],
  );

  const handleChangeDifficulty = useCallback(
    (nextDifficulty: Difficulty) => {
      if (nextDifficulty === difficulty) return;
      saveDifficulty(nextDifficulty);
      const nextDailySlice = loadOrCreateDailySlice(dateKey, lang, nextDifficulty);
      setDifficulty(nextDifficulty);
      setDailyState(nextDailySlice);
      setFlipNonceByRung([0, 0, 0, 0]);
      setStatusMessage(null);
      setOutcomeModalOpen(false);
      if (mode === 'daily') {
        if (screen === 'gameover' && nextDailySlice.board.outcome === 'playing') {
          setScreen('playing');
        } else if (screen === 'paused') {
          setScreen(nextDailySlice.board.outcome !== 'playing' ? 'gameover' : 'playing');
        }
      }
    },
    [difficulty, dateKey, lang, mode, screen],
  );

  const triggerShake = useCallback((rungIdx: number) => {
    setShakeRungIndex(null);
    requestAnimationFrame(() => setShakeRungIndex(rungIdx));
    setTimeout(() => setShakeRungIndex((cur) => (cur === rungIdx ? null : cur)), 300);
  }, []);

  const triggerFlip = useCallback((rungIdx: number) => {
    setFlipNonceByRung((prev) => prev.map((n, idx) => (idx === rungIdx ? n + 1 : n)));
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      saveMuted(next);
      return next;
    });
  }, []);

  const handleStartDaily = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setMode('daily');
    setStatusMessage(null);
    if (dailyBoard.outcome !== 'playing') {
      setScreen('gameover');
      setOutcomeModalOpen(true);
    } else {
      setScreen('playing');
      setOutcomeModalOpen(false);
    }
  }, [dailyBoard.outcome]);

  const handleStartPractice = useCallback(
    (targetId?: string) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      const chosenId = targetId ?? practicePuzzleId;
      const chosen =
        langPuzzles.find((p) => p.id === chosenId) ?? langPuzzles[1] ?? langPuzzles[0];
      setMode('practice');
      setPracticePuzzleId(chosen.id);
      setPracticeBoard(createInitialBoard(chosen, 'normal'));
      setFlipNonceByRung([0, 0, 0, 0]);
      setStatusMessage({ text: t.messages.practiceStarted(chosen.title), tone: 'neutral' });
      setOutcomeModalOpen(false);
      setScreen('playing');
    },
    [practicePuzzleId, langPuzzles, t],
  );

  const handleSelectSlot = useCallback(
    (rungIdx: number, slotIdx: number) => {
      if (activeBoard.outcome !== 'playing') return;
      setActiveBoard((prev) => ({
        ...prev,
        activeRungIndex: rungIdx,
        activeSlotIndex: slotIdx,
      }));
      soundEngine.playTileTap();
    },
    [activeBoard.outcome, setActiveBoard],
  );

  const handlePlaceLetter = useCallback(
    (letter: string) => {
      const normalized = normalizeChar(letter, lang);
      if (!normalized || activeBoard.outcome !== 'playing') return;

      const rungIdx = activeBoard.activeRungIndex;
      const rung = activeBoard.rungs[rungIdx];
      if (isRungLocked(rung)) {
        setStatusMessage({ text: t.messages.rungLockedNotice(rungIdx + 1), tone: 'neutral' });
        return;
      }

      if (!activePuzzle.tileRack.includes(normalized)) {
        soundEngine.playErrorShake();
        haptics.vibrateError();
        triggerShake(rungIdx);
        setStatusMessage({ text: t.messages.letterNotInRack(normalized), tone: 'error' });
        return;
      }

      if (activeBoard.eliminatedRackLetters.includes(normalized)) {
        soundEngine.playErrorShake();
        haptics.vibrateError();
        setStatusMessage({ text: t.messages.letterEliminated(normalized), tone: 'error' });
        return;
      }

      let targetSlot = activeBoard.activeSlotIndex;
      if (rung.lockedIndices.includes(targetSlot)) {
        const openSlot = [0, 1, 2, 3].find((i) => !rung.lockedIndices.includes(i));
        if (openSlot === undefined) return;
        targetSlot = openSlot;
      }

      const nextLetters = [...rung.letters] as [string, string, string, string];
      nextLetters[targetSlot] = normalized;

      // Advance cursor to next unlocked slot (prefer empty slot, else next unlocked)
      let nextSlot = targetSlot;
      for (let step = 1; step <= 4; step++) {
        const cand = (targetSlot + step) % 4;
        if (!rung.lockedIndices.includes(cand) && nextLetters[cand] === '') {
          nextSlot = cand;
          break;
        }
        if (step === 1 && !rung.lockedIndices.includes(cand)) {
          nextSlot = cand;
        }
      }

      setActiveBoard((prev) => ({
        ...prev,
        rungs: prev.rungs.map((r, i) => (i === rungIdx ? { ...r, letters: nextLetters } : r)) as BoardState['rungs'],
        activeSlotIndex: nextSlot,
      }));

      setLastPopKey(`${rungIdx}-${targetSlot}`);
      soundEngine.playTileTap();
      haptics.vibrateTilePlace();
      setStatusMessage(null);
    },
    [activeBoard, activePuzzle.tileRack, lang, t, setActiveBoard, triggerShake],
  );

  const handleBackspace = useCallback(() => {
    if (activeBoard.outcome !== 'playing') return;
    const rungIdx = activeBoard.activeRungIndex;
    const rung = activeBoard.rungs[rungIdx];
    if (isRungLocked(rung)) return;

    const slot = activeBoard.activeSlotIndex;
    const nextLetters = [...rung.letters] as [string, string, string, string];

    let clearIdx = slot;
    if (nextLetters[clearIdx] === '' || rung.lockedIndices.includes(clearIdx)) {
      const prevUnlocked = [3, 2, 1, 0].find(
        (i) => i < slot && !rung.lockedIndices.includes(i) && nextLetters[i] !== '',
      ) ?? [3, 2, 1, 0].find((i) => !rung.lockedIndices.includes(i) && nextLetters[i] !== '');
      if (prevUnlocked === undefined) return;
      clearIdx = prevUnlocked;
    }

    if (rung.lockedIndices.includes(clearIdx)) return;
    nextLetters[clearIdx] = '';

    setActiveBoard((prev) => ({
      ...prev,
      rungs: prev.rungs.map((r, i) => (i === rungIdx ? { ...r, letters: nextLetters } : r)) as BoardState['rungs'],
      activeSlotIndex: clearIdx,
    }));
    soundEngine.playTileRemove();
  }, [activeBoard, setActiveBoard]);

  const handleClearRung = useCallback(() => {
    if (activeBoard.outcome !== 'playing') return;
    const rungIdx = activeBoard.activeRungIndex;
    const rung = activeBoard.rungs[rungIdx];
    if (isRungLocked(rung)) return;

    const nextLetters = rung.letters.map((ch, idx) =>
      rung.lockedIndices.includes(idx) ? ch : '',
    ) as [string, string, string, string];

    const firstOpen = [0, 1, 2, 3].find((i) => !rung.lockedIndices.includes(i)) ?? 0;

    setActiveBoard((prev) => ({
      ...prev,
      rungs: prev.rungs.map((r, i) => (i === rungIdx ? { ...r, letters: nextLetters } : r)) as BoardState['rungs'],
      activeSlotIndex: firstOpen,
    }));
    soundEngine.playTileRemove();
  }, [activeBoard, setActiveBoard]);

  const handleCarryAdjacent = useCallback(
    (rungIdx: number) => {
      if (activeBoard.outcome !== 'playing') return;
      const rung = activeBoard.rungs[rungIdx];
      if (isRungLocked(rung)) return;

      let source: string | null = null;
      if (rungIdx === 0) source = activePuzzle.words[0];
      else if (rungIdx === 3) source = activePuzzle.words[5];
      else source = activeBoard.rungs[rungIdx - 1].acceptedWord ?? activeBoard.rungs[rungIdx + 1].acceptedWord;

      if (!source) return;
      const nextLetters = splitUnits(source).map((ch, idx) =>
        rung.lockedIndices.includes(idx) ? rung.letters[idx] : ch,
      ) as [string, string, string, string];

      const preferredSlot =
        rung.shiftIndex !== null && !rung.lockedIndices.includes(rung.shiftIndex)
          ? rung.shiftIndex
          : [0, 1, 2, 3].find((i) => !rung.lockedIndices.includes(i)) ?? 0;

      setActiveBoard((prev) => ({
        ...prev,
        rungs: prev.rungs.map((r, i) => (i === rungIdx ? { ...r, letters: nextLetters } : r)) as BoardState['rungs'],
        activeRungIndex: rungIdx,
        activeSlotIndex: preferredSlot,
      }));
      soundEngine.playTileTap();
      haptics.vibrateTilePlace();
      setStatusMessage({ text: t.messages.carriedWord(source, rungIdx + 1), tone: 'neutral' });
    },
    [activeBoard, activePuzzle.words, t, setActiveBoard],
  );

  const handleCheckRung = useCallback(() => {
    if (activeBoard.outcome !== 'playing') return;
    const rungIdx = activeBoard.activeRungIndex;
    const result = submitRungGuess(activeBoard, activePuzzle, rungIdx, undefined, lang);

    if (!result.valid) {
      soundEngine.playErrorShake();
      haptics.vibrateError();
      triggerShake(rungIdx);
      setStatusMessage({ text: result.error ?? t.messages.invalidEntry, tone: 'error' });
      return;
    }

    setActiveBoard(() => result.board);
    triggerFlip(rungIdx);

    // Play staggered card flip chimes
    [0, 1, 2, 3].forEach((i) => soundEngine.playCardFlip(i));

    if (result.completedChain) {
      haptics.vibrateRungSolved();
      setTimeout(() => {
        soundEngine.playVictoryFanfare();
        setScreen('gameover');
        setOutcomeModalOpen(true);
      }, 480);
      setStatusMessage({ text: t.messages.chainComplete, tone: 'success' });
    } else if (result.board.outcome === 'lost') {
      haptics.vibrateError();
      setTimeout(() => {
        soundEngine.playErrorShake();
        setScreen('gameover');
        setOutcomeModalOpen(true);
      }, 480);
      setStatusMessage({ text: t.messages.noChecksRemaining, tone: 'error' });
    } else if (result.solvedRung) {
      haptics.vibrateRungSolved();
      setTimeout(() => soundEngine.playRungSolved(), 280);
      setStatusMessage({ text: t.messages.rungLockedSuccess(rungIdx + 1), tone: 'success' });
    } else {
      const exactCount = result.feedback?.filter((f) => f === 'exact').length ?? 0;
      setStatusMessage({
        text: t.messages.validBridge(exactCount, rungIdx + 1),
        tone: 'neutral',
      });
    }
  }, [activeBoard, activePuzzle, lang, t, setActiveBoard, triggerFlip, triggerShake]);

  const handleUseHint = useCallback(() => {
    if (activeBoard.outcome !== 'playing') return;
    const res = applyHintTier(activeBoard, activePuzzle, activeBoard.activeRungIndex, lang);
    if (!res.applied) {
      setStatusMessage({ text: res.message, tone: 'neutral' });
      return;
    }

    setActiveBoard(() => res.board);
    soundEngine.playHintReveal(res.tier);
    setStatusMessage({ text: res.message, tone: 'hint' });

    if (res.tier === 3) {
      haptics.vibrateRungSolved();
      triggerFlip(activeBoard.activeRungIndex);
      if (res.board.outcome === 'won') {
        setTimeout(() => {
          soundEngine.playVictoryFanfare();
          setScreen('gameover');
          setOutcomeModalOpen(true);
        }, 480);
      }
    }
  }, [activeBoard, activePuzzle, lang, setActiveBoard, triggerFlip]);

  const handleRestartCurrent = useCallback(() => {
    setActiveBoard(() => createInitialBoard(activePuzzle, mode === 'daily' ? difficulty : 'normal'));
    setFlipNonceByRung([0, 0, 0, 0]);
    setStatusMessage({ text: t.messages.puzzleReset, tone: 'neutral' });
    setScreen('playing');
    setOutcomeModalOpen(false);
  }, [activePuzzle, mode, difficulty, t, setActiveBoard]);

  const handlePlayPracticeNext = useCallback(() => {
    const currentIdx = langPuzzles.findIndex((p) => p.id === activePuzzle.id);
    const nextPuzzle = langPuzzles[(currentIdx + 1) % langPuzzles.length];
    handleStartPractice(nextPuzzle.id);
  }, [langPuzzles, activePuzzle.id, handleStartPractice]);

  // Global keyboard shortcuts (Unicode-aware for Latin diacritics, Cyrillic, Arabic, Hanzi)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;

      if (rulesModalOpen) {
        if (e.key === 'Escape') setRulesModalOpen(false);
        return;
      }
      if (statsModalOpen) {
        if (e.key === 'Escape') setStatsModalOpen(false);
        return;
      }

      if (screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartDaily();
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (outcomeModalOpen) {
          setOutcomeModalOpen(false);
        } else {
          setScreen((prev) => (prev === 'paused' ? 'playing' : 'paused'));
        }
        return;
      }

      if (screen !== 'playing' || outcomeModalOpen) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        handleCheckRung();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveBoard((prev) => ({
          ...prev,
          activeRungIndex: (prev.activeRungIndex + 3) % 4,
        }));
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveBoard((prev) => ({
          ...prev,
          activeRungIndex: (prev.activeRungIndex + 1) % 4,
        }));
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveBoard((prev) => ({
          ...prev,
          activeSlotIndex: (prev.activeSlotIndex + 3) % 4,
        }));
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveBoard((prev) => ({
          ...prev,
          activeSlotIndex: (prev.activeSlotIndex + 1) % 4,
        }));
        return;
      }

      const units = splitUnits(e.key);
      if (units.length === 1 && /^\p{L}$/u.test(units[0])) {
        e.preventDefault();
        handlePlaceLetter(units[0]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    rulesModalOpen,
    statsModalOpen,
    outcomeModalOpen,
    handleStartDaily,
    handleCheckRung,
    handleBackspace,
    handlePlaceLetter,
    setActiveBoard,
  ]);

  if (screen === 'title') {
    return (
      <>
        <TitleScreen
          lang={lang}
          difficulty={difficulty}
          puzzleNumber={daily.puzzleNumber}
          dailyPuzzle={daily.puzzle}
          dailyCompleted={dailyBoard.outcome !== 'playing'}
          dailyInProgress={dailyBoard.checksUsed > 0 && dailyBoard.outcome === 'playing'}
          currentStreak={stats.currentStreak}
          onChangeLanguage={handleChangeLanguage}
          onChangeDifficulty={handleChangeDifficulty}
          onStartDaily={handleStartDaily}
          onStartPractice={() => handleStartPractice()}
          onOpenRules={() => setRulesModalOpen(true)}
        />
        <RulesModal open={rulesModalOpen} lang={lang} onClose={() => setRulesModalOpen(false)} />
      </>
    );
  }

  const solvedCount = activeBoard.rungs.filter((r) => isRungLocked(r)).length;

  return (
    <div className="paper-grid-bg min-h-screen flex flex-col justify-between">
      {/* Slim World-Matched HUD Header */}
      <header className="w-full border-b border-[rgba(24,26,24,0.12)] bg-white/95 px-3 sm:px-8 h-14 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setScreen('title');
            }}
            aria-label={t.hud.returnTitleAria}
            className="font-display text-lg sm:text-xl font-bold text-[#181a18] hover:text-[#15803d] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Chainwork
          </button>
          <span className="hidden sm:inline text-xs font-mono text-[#5b5e58] truncate">
            {mode === 'daily'
              ? `${t.title.dailyLabel(daily.puzzleNumber)} · ${t.difficulty[difficulty]}`
              : t.hud.practiceTag(activePuzzle.title)}
          </span>
        </div>

        {/* Live Gameplay Counters (desktop/tablet inline; mobile uses compact strip above board) */}
        <div className="hidden sm:flex items-center gap-4 sm:gap-6 text-xs font-mono tabular-nums">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="text-[#5b5e58]">{t.hud.checks}</span>
            <span className="font-semibold text-[#181a18]">
              {activeBoard.checksUsed}/{activeBoard.maxChecks}
            </span>
          </div>
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="text-[#5b5e58]">{t.hud.rungs}</span>
            <span className="font-semibold text-[#15803d]">{solvedCount}/4</span>
          </div>
          <div className="hidden md:flex items-center gap-1.5 whitespace-nowrap">
            <span className="text-[#5b5e58]">{t.hud.streak}</span>
            <span className="font-semibold text-[#181a18]">{stats.currentStreak}</span>
          </div>
        </div>

        {/* Compact Utility Controls */}
        <div className="flex items-center gap-1 shrink-0">
          {activeBoard.outcome !== 'playing' && (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                setOutcomeModalOpen(true);
              }}
              className="hidden sm:inline-flex items-center px-2.5 h-10 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {t.hud.resultBtn}
            </button>
          )}
          <LanguageSwitcher
            lang={lang}
            label={t.languageLabel}
            compact
            onChange={handleChangeLanguage}
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setRulesModalOpen(true);
            }}
            aria-label={t.hud.howToPlayAria}
            className="w-8 h-9 sm:w-10 sm:h-10 rounded-lg hover:bg-[#eae8e1] text-[#181a18] flex items-center justify-center cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setStatsModalOpen(true);
            }}
            aria-label={t.hud.statsAria}
            className="w-8 h-9 sm:w-10 sm:h-10 rounded-lg hover:bg-[#eae8e1] text-[#181a18] flex items-center justify-center cursor-pointer"
          >
            <BarChart3 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              handleToggleMute();
            }}
            aria-label={muted ? t.hud.unmuteAria : t.hud.muteAria}
            className="w-8 h-9 sm:w-10 sm:h-10 rounded-lg hover:bg-[#eae8e1] text-[#181a18] flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setScreen('paused');
            }}
            aria-label={t.hud.pauseAria}
            className="w-8 h-9 sm:w-10 sm:h-10 rounded-lg hover:bg-[#eae8e1] text-[#181a18] flex items-center justify-center cursor-pointer"
          >
            <Pause className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main Play Workspace */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3.5 sm:px-6 py-3 sm:py-6 flex flex-col gap-3.5 sm:gap-4 justify-center">
        {/* Mobile-only compact status line (keeps header completely collision-free on 390px) */}
        <div className="flex sm:hidden items-center justify-between gap-2 px-1 text-xs font-mono tabular-nums text-[#5b5e58]">
          <span className="truncate">
            {mode === 'daily'
              ? `${t.title.dailyLabel(daily.puzzleNumber)} · ${t.difficulty[difficulty]}`
              : activePuzzle.title}
          </span>
          <div className="flex items-center gap-2.5 shrink-0">
            <span>
              {t.hud.checks} <strong className="text-[#181a18]">{activeBoard.checksUsed}/{activeBoard.maxChecks}</strong>
            </span>
            <span>
              {t.hud.rungs} <strong className="text-[#15803d]">{solvedCount}/4</strong>
            </span>
            {activeBoard.outcome !== 'playing' && (
              <button
                type="button"
                onClick={() => setOutcomeModalOpen(true)}
                className="px-2 py-1 rounded-md bg-[#15803d] text-white font-sans text-[11px] font-semibold cursor-pointer whitespace-nowrap"
              >
                {t.hud.resultBtn}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-3.5 sm:gap-5 items-start">
          <div className="order-1">
            <ChainBoard
              lang={lang}
              puzzle={activePuzzle}
              board={activeBoard}
              flipNonceByRung={flipNonceByRung}
              shakeRungIndex={shakeRungIndex}
              lastPopKey={lastPopKey}
              onSelectSlot={handleSelectSlot}
              onCarryAdjacent={handleCarryAdjacent}
            />
          </div>
          <div className="order-3 lg:order-2">
            <LogicLedger
              lang={lang}
              puzzle={activePuzzle}
              board={activeBoard}
              statusMessage={statusMessage}
              onUseHint={handleUseHint}
            />
          </div>
          <div className="order-2 lg:order-3 lg:col-span-2">
            <TileRack
              lang={lang}
              puzzle={activePuzzle}
              board={activeBoard}
              onPlaceLetter={handlePlaceLetter}
              onBackspace={handleBackspace}
              onClearRung={handleClearRung}
              onCheckRung={handleCheckRung}
            />
          </div>
        </div>
      </main>

      <OutcomeModal
        open={outcomeModalOpen}
        lang={lang}
        mode={mode}
        puzzleNumber={daily.puzzleNumber}
        puzzle={activePuzzle}
        board={activeBoard}
        stats={stats}
        onClose={() => setOutcomeModalOpen(false)}
        onOpenStats={() => {
          setOutcomeModalOpen(false);
          setStatsModalOpen(true);
        }}
        onPlayPracticeNext={handlePlayPracticeNext}
        onReturnTitle={() => {
          setOutcomeModalOpen(false);
          setScreen('title');
        }}
      />

      <PauseModal
        open={screen === 'paused'}
        lang={lang}
        mode={mode}
        difficulty={difficulty}
        currentPuzzleId={activePuzzle.id}
        onChangeDifficulty={handleChangeDifficulty}
        onResume={() => setScreen(activeBoard.outcome !== 'playing' ? 'gameover' : 'playing')}
        onRestart={handleRestartCurrent}
        onSelectPuzzle={(id) => handleStartPractice(id)}
        onReturnDaily={() => {
          setMode('daily');
          setScreen(dailyBoard.outcome !== 'playing' ? 'gameover' : 'playing');
        }}
        onReturnTitle={() => setScreen('title')}
      />

      <StatsModal
        open={statsModalOpen}
        lang={lang}
        stats={stats}
        dateKey={dateKey}
        celebrateStreak={dailyBoard.outcome === 'won'}
        onClose={() => setStatsModalOpen(false)}
      />
      <RulesModal open={rulesModalOpen} lang={lang} onClose={() => setRulesModalOpen(false)} />
    </div>
  );
}
