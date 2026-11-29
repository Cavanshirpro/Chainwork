import { isValidDictionaryWord } from '../data/dictionary';
import { PuzzleDefinition } from '../data/puzzles';
import { getTranslations } from '../i18n/translations';
import { normalizeWord, splitUnits, SupportedLanguage } from '../i18n/types';

export type TileFeedback = 'empty' | 'draft' | 'exact' | 'present' | 'absent' | 'hint' | 'anchor';

export type RungStatus = 'unsolved' | 'bridged' | 'solved' | 'hint-solved';

export type HintTier = 0 | 1 | 2 | 3;

export interface RungGuess {
  word: string;
  feedback: TileFeedback[];
  isExact: boolean;
}

export interface RungState {
  /** 4-character draft array (empty string '' for unfilled slots) */
  letters: [string, string, string, string];
  /** Indices locked by Tier 2 hint (0..3) */
  lockedIndices: number[];
  status: RungStatus;
  hintTier: HintTier;
  /** Index 0..3 of the letter that shifts from the previous canonical word (revealed at Tier 1) */
  shiftIndex: number | null;
  guesses: RungGuess[];
  /** Last submitted valid candidate word (preserved when bridged on alternate paths) */
  acceptedWord: string | null;
}

export type Difficulty = 'easy' | 'normal' | 'hard';

export interface DifficultyPreset {
  id: Difficulty;
  maxChecks: number;
  startingRevealedCount: number;
}

export const DIFFICULTY_PRESETS: Record<Difficulty, DifficultyPreset> = {
  easy: { id: 'easy', maxChecks: 12, startingRevealedCount: 2 },
  normal: { id: 'normal', maxChecks: 10, startingRevealedCount: 1 },
  hard: { id: 'hard', maxChecks: 7, startingRevealedCount: 0 },
};

export function isDifficulty(value: string | null | undefined): value is Difficulty {
  return value === 'easy' || value === 'normal' || value === 'hard';
}

export interface BoardState {
  rungs: [RungState, RungState, RungState, RungState];
  activeRungIndex: number; // 0..3
  activeSlotIndex: number; // 0..3
  checksUsed: number;
  maxChecks: number;
  difficulty: Difficulty;
  eliminatedRackLetters: string[];
  confirmedRackLetters: string[];
  outcome: 'playing' | 'won' | 'lost';
  winMode: 'canonical' | 'alternate' | null;
  /** Each check produces a row in the spoiler-free share log */
  shareRows: Array<{
    rungIndex: number;
    tiles: TileFeedback[];
    hintNote?: string;
  }>;
}

export const MAX_CHECKS = DIFFICULTY_PRESETS.normal.maxChecks;

export function hammingDistance(a: string, b: string): number {
  const ua = splitUnits(a);
  const ub = splitUnits(b);
  if (ua.length !== ub.length) return Math.max(ua.length, ub.length);
  let diff = 0;
  for (let i = 0; i < ua.length; i++) {
    if (ua[i] !== ub[i]) diff++;
  }
  return diff;
}

export function changedLetterIndex(a: string, b: string): number | null {
  const ua = splitUnits(a);
  const ub = splitUnits(b);
  if (ua.length !== ub.length) return null;
  let found: number | null = null;
  for (let i = 0; i < ua.length; i++) {
    if (ua[i] !== ub[i]) {
      if (found !== null) return null;
      found = i;
    }
  }
  return found;
}

export function evaluateTiles(
  guess: string,
  target: string,
  lang: SupportedLanguage = 'en',
): TileFeedback[] {
  const g = splitUnits(normalizeWord(guess, lang));
  const t = splitUnits(normalizeWord(target, lang));
  const result: TileFeedback[] = ['absent', 'absent', 'absent', 'absent'];
  const remainingTarget: Record<string, number> = {};

  // Pass 1: exact matches
  for (let i = 0; i < 4; i++) {
    if (g[i] === t[i]) {
      result[i] = 'exact';
    } else if (t[i] !== undefined) {
      remainingTarget[t[i]] = (remainingTarget[t[i]] || 0) + 1;
    }
  }

  // Pass 2: present in wrong position
  for (let i = 0; i < 4; i++) {
    if (result[i] === 'exact') continue;
    const ch = g[i];
    if (ch !== undefined && remainingTarget[ch] && remainingTarget[ch] > 0) {
      result[i] = 'present';
      remainingTarget[ch]--;
    }
  }

  return result;
}

export function createInitialBoard(
  puzzle: PuzzleDefinition,
  difficulty: Difficulty = 'normal',
): BoardState {
  const preset = DIFFICULTY_PRESETS[difficulty] ?? DIFFICULTY_PRESETS.normal;
  const emptyRung = (): RungState => ({
    letters: ['', '', '', ''],
    lockedIndices: [],
    status: 'unsolved',
    hintTier: 0,
    shiftIndex: null,
    guesses: [],
    acceptedWord: null,
  });

  const rungs: [RungState, RungState, RungState, RungState] = [
    emptyRung(),
    emptyRung(),
    emptyRung(),
    emptyRung(),
  ];
  const confirmedSet = new Set<string>();

  const revealStartingLetter = (rungIdx: number) => {
    const canonical = puzzle.words[rungIdx + 1];
    const prevWord = puzzle.words[rungIdx];
    const units = splitUnits(canonical);
    const slotIdx = changedLetterIndex(prevWord, canonical) ?? 0;
    const ch = units[slotIdx];
    if (!ch) return;
    rungs[rungIdx].letters[slotIdx] = ch;
    rungs[rungIdx].lockedIndices = [slotIdx];
    confirmedSet.add(ch);
  };

  if (preset.startingRevealedCount === 1) {
    revealStartingLetter(1);
  } else if (preset.startingRevealedCount >= 2) {
    revealStartingLetter(0);
    revealStartingLetter(2);
  }

  const firstOpenSlot = [0, 1, 2, 3].find((i) => !rungs[0].lockedIndices.includes(i)) ?? 0;

  return {
    rungs,
    activeRungIndex: 0,
    activeSlotIndex: firstOpenSlot,
    checksUsed: 0,
    maxChecks: preset.maxChecks,
    difficulty: preset.id,
    eliminatedRackLetters: [],
    confirmedRackLetters: Array.from(confirmedSet),
    outcome: 'playing',
    winMode: null,
    shareRows: [],
  };
}

export function isRungLocked(rung: RungState): boolean {
  return rung.status === 'solved' || rung.status === 'hint-solved';
}

export function getResolvedChainWord(board: BoardState, puzzle: PuzzleDefinition, fullIndex: number): string | null {
  if (fullIndex === 0) return puzzle.words[0];
  if (fullIndex === 5) return puzzle.words[5];
  const rung = board.rungs[fullIndex - 1];
  return rung.acceptedWord;
}

export function isChainComplete(
  board: BoardState,
  puzzle: PuzzleDefinition,
  lang: SupportedLanguage = 'en',
): {
  complete: boolean;
  mode: 'canonical' | 'alternate' | null;
} {
  const chain: string[] = [puzzle.words[0]];
  for (let i = 0; i < 4; i++) {
    const w = board.rungs[i].acceptedWord;
    if (!w || splitUnits(w).length !== 4 || !isValidDictionaryWord(w, lang)) {
      return { complete: false, mode: null };
    }
    chain.push(w);
  }
  chain.push(puzzle.words[5]);

  for (let i = 0; i < 5; i++) {
    if (hammingDistance(chain[i], chain[i + 1]) !== 1) {
      return { complete: false, mode: null };
    }
  }

  const matchesCanonical = chain.every((w, idx) => w === puzzle.words[idx]);
  return {
    complete: true,
    mode: matchesCanonical ? 'canonical' : 'alternate',
  };
}

export function findNextUnsolvedRung(board: BoardState, fromIndex: number): number {
  for (let offset = 1; offset <= 4; offset++) {
    const idx = (fromIndex + offset) % 4;
    if (!isRungLocked(board.rungs[idx])) return idx;
  }
  return fromIndex;
}

export interface SubmissionResult {
  valid: boolean;
  error?: string;
  board: BoardState;
  solvedRung: boolean;
  completedChain: boolean;
  feedback?: TileFeedback[];
}

export function submitRungGuess(
  board: BoardState,
  puzzle: PuzzleDefinition,
  rungIndex: number,
  rawWord?: string,
  lang: SupportedLanguage = 'en',
): SubmissionResult {
  const t = getTranslations(lang);

  if (board.outcome !== 'playing') {
    return { valid: false, error: t.messages.puzzleFinished, board, solvedRung: false, completedChain: false };
  }

  const rung = board.rungs[rungIndex];
  if (isRungLocked(rung)) {
    return { valid: false, error: t.messages.rungAlreadyLocked, board, solvedRung: false, completedChain: false };
  }

  const word = normalizeWord(rawWord ?? rung.letters.join(''), lang);
  const wordUnits = splitUnits(word);
  if (wordUnits.length !== 4 || wordUnits.some((u) => /\s/.test(u))) {
    return { valid: false, error: t.messages.fillFourTiles, board, solvedRung: false, completedChain: false };
  }

  for (const ch of wordUnits) {
    if (!puzzle.tileRack.includes(ch)) {
      return {
        valid: false,
        error: t.messages.letterNotInRack(ch),
        board,
        solvedRung: false,
        completedChain: false,
      };
    }
  }

  if (!isValidDictionaryWord(word, lang)) {
    return {
      valid: false,
      error: t.messages.notInWordList(word),
      board,
      solvedRung: false,
      completedChain: false,
    };
  }

  // Enforce 1-letter link rule against immediately adjacent locked anchors (Start, Goal, or solved rungs)
  const fullIdx = rungIndex + 1;
  const prevWord =
    fullIdx - 1 === 0
      ? puzzle.words[0]
      : isRungLocked(board.rungs[rungIndex - 1])
        ? board.rungs[rungIndex - 1].acceptedWord
        : null;
  const nextWord =
    fullIdx + 1 === 5
      ? puzzle.words[5]
      : isRungLocked(board.rungs[rungIndex + 1])
        ? board.rungs[rungIndex + 1].acceptedWord
        : null;

  if (prevWord && hammingDistance(word, prevWord) !== 1) {
    return {
      valid: false,
      error: t.messages.mustDifferByOne(prevWord),
      board,
      solvedRung: false,
      completedChain: false,
    };
  }

  if (nextWord && hammingDistance(word, nextWord) !== 1) {
    return {
      valid: false,
      error: t.messages.mustDifferByOne(nextWord),
      board,
      solvedRung: false,
      completedChain: false,
    };
  }

  const canonicalTarget = puzzle.words[fullIdx];
  const isCanonicalMatch = word === canonicalTarget;
  const feedback = evaluateTiles(word, canonicalTarget, lang);

  const nextRungs = board.rungs.map((r, idx) => {
    if (idx !== rungIndex) return r;
    const guessEntry: RungGuess = {
      word,
      feedback,
      isExact: isCanonicalMatch,
    };
    return {
      ...r,
      letters: wordUnits as [string, string, string, string],
      status: isCanonicalMatch ? ('solved' as const) : ('bridged' as const),
      acceptedWord: word,
      guesses: [...r.guesses, guessEntry],
    };
  }) as [RungState, RungState, RungState, RungState];

  const confirmedSet = new Set(board.confirmedRackLetters);
  for (let i = 0; i < 4; i++) {
    if (feedback[i] === 'exact' || feedback[i] === 'present') {
      confirmedSet.add(wordUnits[i]);
    }
  }

  const checksUsed = board.checksUsed + 1;
  const updatedBoard: BoardState = {
    ...board,
    rungs: nextRungs,
    checksUsed,
    confirmedRackLetters: Array.from(confirmedSet),
    shareRows: [
      ...board.shareRows,
      {
        rungIndex,
        tiles: feedback,
      },
    ],
  };

  const chainCheck = isChainComplete(updatedBoard, puzzle, lang);
  if (chainCheck.complete) {
    // Lock all rungs cleanly on alternate completion too
    const finalizedRungs = updatedBoard.rungs.map((r) => ({
      ...r,
      status: r.status === 'hint-solved' ? ('hint-solved' as const) : ('solved' as const),
    })) as [RungState, RungState, RungState, RungState];

    return {
      valid: true,
      board: {
        ...updatedBoard,
        rungs: finalizedRungs,
        outcome: 'won',
        winMode: chainCheck.mode,
      },
      solvedRung: true,
      completedChain: true,
      feedback,
    };
  }

  if (checksUsed >= board.maxChecks) {
    return {
      valid: true,
      board: {
        ...updatedBoard,
        outcome: 'lost',
      },
      solvedRung: isCanonicalMatch,
      completedChain: false,
      feedback,
    };
  }

  const nextActiveRung = isCanonicalMatch
    ? findNextUnsolvedRung(updatedBoard, rungIndex)
    : rungIndex;

  return {
    valid: true,
    board: {
      ...updatedBoard,
      activeRungIndex: nextActiveRung,
      activeSlotIndex: nextActiveRung !== rungIndex ? 0 : updatedBoard.activeSlotIndex,
    },
    solvedRung: isCanonicalMatch,
    completedChain: false,
    feedback,
  };
}

export interface HintResult {
  applied: boolean;
  tier: HintTier;
  board: BoardState;
  message: string;
}

export function applyHintTier(
  board: BoardState,
  puzzle: PuzzleDefinition,
  targetRungIndex: number,
  lang: SupportedLanguage = 'en',
): HintResult {
  const t = getTranslations(lang);

  if (board.outcome !== 'playing') {
    return { applied: false, tier: 0, board, message: t.messages.puzzleFinished };
  }

  let rungIndex = targetRungIndex;
  if (isRungLocked(board.rungs[rungIndex])) {
    rungIndex = findNextUnsolvedRung(board, rungIndex);
    if (isRungLocked(board.rungs[rungIndex])) {
      return { applied: false, tier: 0, board, message: t.messages.allRungsSolved };
    }
  }

  const rung = board.rungs[rungIndex];
  const nextTier = Math.min(3, rung.hintTier + 1) as HintTier;
  if (nextTier === rung.hintTier) {
    return { applied: false, tier: rung.hintTier, board, message: t.messages.allHintsUsedOnRung };
  }

  const canonicalWord = puzzle.words[rungIndex + 1];
  const canonicalUnits = splitUnits(canonicalWord);
  const prevCanonical = puzzle.words[rungIndex];
  const shiftIdx = changedLetterIndex(prevCanonical, canonicalWord) ?? 0;

  // All letters genuinely used in the canonical puzzle
  const allCanonicalLetters = new Set(splitUnits(puzzle.words.join('')));
  const decoyLetters = puzzle.tileRack.filter(
    (ch) => !allCanonicalLetters.has(ch) && !board.eliminatedRackLetters.includes(ch),
  );

  if (nextTier === 1) {
    const nextRungs = board.rungs.map((r, idx) =>
      idx === rungIndex ? { ...r, hintTier: 1 as HintTier, shiftIndex: shiftIdx } : r,
    ) as [RungState, RungState, RungState, RungState];

    return {
      applied: true,
      tier: 1,
      board: { ...board, rungs: nextRungs, activeRungIndex: rungIndex },
      message: t.messages.clueUnlocked(rungIndex + 1),
    };
  }

  if (nextTier === 2) {
    // Reveal the changed letter slot first if not already locked, else first unrevealed slot
    let revealIdx = shiftIdx;
    if (rung.lockedIndices.includes(revealIdx) || rung.letters[revealIdx] === canonicalUnits[revealIdx]) {
      const candidateIdx = [0, 1, 2, 3].find(
        (i) => !rung.lockedIndices.includes(i) && rung.letters[i] !== canonicalUnits[i],
      );
      revealIdx = candidateIdx ?? shiftIdx;
    }

    const updatedLetters = [...rung.letters] as [string, string, string, string];
    updatedLetters[revealIdx] = canonicalUnits[revealIdx];
    const updatedLocked = Array.from(new Set([...rung.lockedIndices, revealIdx]));
    const newlyEliminated = decoyLetters.slice(0, 2);

    const nextRungs = board.rungs.map((r, idx) =>
      idx === rungIndex
        ? {
            ...r,
            hintTier: 2 as HintTier,
            shiftIndex: shiftIdx,
            letters: updatedLetters,
            lockedIndices: updatedLocked,
          }
        : r,
    ) as [RungState, RungState, RungState, RungState];

    const firstUnlocked = [0, 1, 2, 3].find((i) => !updatedLocked.includes(i)) ?? 0;

    return {
      applied: true,
      tier: 2,
      board: {
        ...board,
        rungs: nextRungs,
        activeRungIndex: rungIndex,
        activeSlotIndex: firstUnlocked,
        eliminatedRackLetters: [...board.eliminatedRackLetters, ...newlyEliminated],
        confirmedRackLetters: Array.from(new Set([...board.confirmedRackLetters, canonicalUnits[revealIdx]])),
      },
      message: t.messages.lockedHintTile(canonicalUnits[revealIdx], revealIdx + 1),
    };
  }

  // Tier 3: Reveal full rung word
  const nextRungs = board.rungs.map((r, idx) =>
    idx === rungIndex
      ? {
          ...r,
          hintTier: 3 as HintTier,
          shiftIndex: shiftIdx,
          letters: canonicalUnits as [string, string, string, string],
          lockedIndices: [0, 1, 2, 3],
          status: 'hint-solved' as const,
          acceptedWord: canonicalWord,
        }
      : r,
  ) as [RungState, RungState, RungState, RungState];

  const updatedBoard: BoardState = {
    ...board,
    rungs: nextRungs,
    shareRows: [
      ...board.shareRows,
      {
        rungIndex,
        tiles: ['hint', 'hint', 'hint', 'hint'],
        hintNote: `R${rungIndex + 1} Revealed`,
      },
    ],
  };

  const chainCheck = isChainComplete(updatedBoard, puzzle, lang);
  if (chainCheck.complete) {
    return {
      applied: true,
      tier: 3,
      board: {
        ...updatedBoard,
        outcome: 'won',
        winMode: chainCheck.mode,
      },
      message: t.messages.revealedRungComplete(rungIndex + 1),
    };
  }

  const nextActive = findNextUnsolvedRung(updatedBoard, rungIndex);
  return {
    applied: true,
    tier: 3,
    board: {
      ...updatedBoard,
      activeRungIndex: nextActive,
      activeSlotIndex: 0,
    },
    message: t.messages.revealedRung(rungIndex + 1),
  };
}

export function countTotalHintTiersUsed(board: BoardState): number {
  return board.rungs.reduce((sum, r) => sum + r.hintTier, 0);
}

export function tileFeedbackToEmoji(fb: TileFeedback): string {
  switch (fb) {
    case 'exact':
      return '🟩';
    case 'present':
      return '🟨';
    case 'hint':
      return '🟦';
    default:
      return '⬛';
  }
}

export function generateShareText(params: {
  puzzleNumber: number;
  startWord: string;
  goalWord: string;
  won: boolean;
  checksUsed: number;
  maxChecks: number;
  streak: number;
  hintsUsed: number;
  shareRows: BoardState['shareRows'];
  lang?: SupportedLanguage;
  difficulty?: Difficulty;
}): string {
  const t = getTranslations(params.lang ?? 'en');
  const scoreLabel = params.won ? `${params.checksUsed}/${params.maxChecks}` : `X/${params.maxChecks}`;
  const diffSuffix = params.difficulty ? ` · ${t.difficulty[params.difficulty]}` : '';
  const header = `${t.messages.shareTitle(params.puzzleNumber, scoreLabel)}${diffSuffix}`;
  const sub = t.messages.shareSub(params.startWord, params.goalWord, params.streak);
  const grid = params.shareRows.map((row) => row.tiles.map(tileFeedbackToEmoji).join('')).join('\n');
  const footer = params.hintsUsed === 0 ? t.messages.shareHintsNone : t.messages.shareHintsUsed(params.hintsUsed);

  return [header, sub, '', grid, '', footer].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === '')).join('\n');
}
