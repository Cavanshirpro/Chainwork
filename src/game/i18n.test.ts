import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidDictionaryWord, LOCALIZED_DICTIONARIES } from '../data/dictionary';
import { getDailyPuzzle, getPuzzlesForLanguage, LOCALIZED_PUZZLES } from '../data/puzzles';
import { getTranslations } from '../i18n/translations';
import {
  getLanguageMeta,
  normalizeChar,
  normalizeWord,
  splitUnits,
  SUPPORTED_LANGUAGES,
  SupportedLanguage,
} from '../i18n/types';
import {
  applyHintTier,
  changedLetterIndex,
  createInitialBoard,
  generateShareText,
  hammingDistance,
  submitRungGuess,
} from './rules';
import { buildWeeklyCompletionSeries, DEFAULT_STATS } from './storage';

const ALL_LANGS: SupportedLanguage[] = ['en', 'es', 'tr', 'az', 'fr', 'ru', 'de', 'ar', 'pt', 'zh'];

test('all 10 languages have complete translations, dictionaries, and verified 1-step puzzles', () => {
  assert.equal(SUPPORTED_LANGUAGES.length, 10);

  for (const lang of ALL_LANGS) {
    const t = getTranslations(lang);
    assert.ok(t.title.headline.length > 0, `${lang} missing headline`);
    assert.equal(t.modals.weekdaysShort.length, 7, `${lang} must have 7 weekday labels`);
    assert.equal(t.title.specimenRows.length, 5, `${lang} must have 5 specimen rows`);

    for (const row of t.title.specimenRows) {
      assert.equal(splitUnits(row.word).length, 4, `${lang} specimen word ${row.word} must be 4 units`);
    }

    assert.ok(LOCALIZED_DICTIONARIES[lang].size >= 6, `${lang} dictionary missing`);
    const puzzles = getPuzzlesForLanguage(lang);
    assert.ok(puzzles.length >= 8, `${lang} must have at least 8 puzzles`);

    const daily = getDailyPuzzle('2026-11-26', lang);
    assert.equal(daily.puzzleNumber, 330);
    assert.equal(daily.puzzle.id, puzzles[0].id);

    for (const puzzle of puzzles) {
      assert.equal(puzzle.words.length, 6, `${lang}/${puzzle.id} must have 6 words`);
      assert.equal(puzzle.clues.length, 4, `${lang}/${puzzle.id} must have 4 clues`);
      assert.equal(puzzle.tileRack.length, 12, `${lang}/${puzzle.id} must have 12 tiles in rack`);
      assert.equal(new Set(puzzle.tileRack).size, 12, `${lang}/${puzzle.id} rack tiles must be unique`);

      for (let i = 0; i < puzzle.words.length; i++) {
        const w = puzzle.words[i];
        const units = splitUnits(w);
        assert.equal(units.length, 4, `${lang}/${puzzle.id} word ${w} must be 4 units`);
        assert.equal(
          isValidDictionaryWord(w, lang),
          true,
          `${lang}/${puzzle.id} word ${w} must exist in ${lang} dictionary`,
        );

        for (const ch of units) {
          assert.equal(
            puzzle.tileRack.includes(ch),
            true,
            `${lang}/${puzzle.id} rack missing unit ${ch} from ${w}`,
          );
        }

        if (i > 0) {
          const dist = hammingDistance(puzzle.words[i - 1], w);
          assert.equal(
            dist,
            1,
            `${lang}/${puzzle.id} step ${puzzle.words[i - 1]} -> ${w} must differ by 1 unit (got ${dist})`,
          );
          assert.notEqual(changedLetterIndex(puzzle.words[i - 1], w), null);
        }
      }

      for (const clue of puzzle.clues) {
        assert.ok(clue.trim().length > 2, `${lang}/${puzzle.id} has empty clue`);
      }
    }
  }
});

test('Turkish and Azerbaijani dotted/dotless i casing preserves İ and I accurately', () => {
  assert.equal(normalizeWord('biri', 'tr'), 'BİRİ');
  assert.equal(normalizeChar('i', 'tr'), 'İ');
  assert.equal(normalizeChar('ı', 'tr'), 'I');

  assert.equal(normalizeWord('dirİ', 'az'), 'DİRİ');
  assert.equal(normalizeChar('i', 'az'), 'İ');
  assert.equal(normalizeChar('ə', 'az'), 'Ə');
});

test('Arabic uses RTL chrome metadata and solves canonical chains cleanly without spoilers', () => {
  const arMeta = getLanguageMeta('ar');
  assert.equal(arMeta.dir, 'rtl');
  assert.equal(getLanguageMeta('en').dir, 'ltr');

  const puzzle = LOCALIZED_PUZZLES.ar[0]; // جديد -> حديد -> حدود -> سدود -> سعود -> وعود
  let board = createInitialBoard(puzzle);

  const hintRes = applyHintTier(board, puzzle, 0, 'ar');
  assert.equal(hintRes.applied, true);
  board = hintRes.board;

  for (let i = 0; i < 4; i++) {
    const res = submitRungGuess(board, puzzle, i, puzzle.words[i + 1], 'ar');
    assert.equal(res.valid, true, `Arabic rung ${i + 1} failed: ${res.error}`);
    assert.equal(res.solvedRung, true);
    board = res.board;
  }

  assert.equal(board.outcome, 'won');
  assert.equal(board.winMode, 'canonical');

  const shareText = generateShareText({
    puzzleNumber: 330,
    startWord: puzzle.words[0],
    goalWord: puzzle.words[5],
    won: true,
    checksUsed: board.checksUsed,
    maxChecks: board.maxChecks,
    streak: 2,
    hintsUsed: 1,
    shareRows: board.shareRows,
    lang: 'ar',
  });

  for (let i = 1; i <= 4; i++) {
    assert.equal(shareText.includes(puzzle.words[i]), false, `Arabic share leaked ${puzzle.words[i]}`);
  }
  assert.ok(shareText.includes('🟩🟩🟩🟩'));
  assert.ok(shareText.includes(puzzle.words[0]));
  assert.ok(shareText.includes(puzzle.words[5]));
});

test('Chinese and Russian 4-unit word chains validate, apply hints, and complete', () => {
  for (const lang of ['zh', 'ru'] as const) {
    const puzzle = LOCALIZED_PUZZLES[lang][0];
    let board = createInitialBoard(puzzle);

    const t1 = applyHintTier(board, puzzle, 0, lang);
    assert.equal(t1.applied, true);
    const t2 = applyHintTier(t1.board, puzzle, 0, lang);
    assert.equal(t2.applied, true);
    assert.equal(t2.board.rungs[0].lockedIndices.length, 1);
    board = t2.board;

    for (let i = 0; i < 4; i++) {
      const res = submitRungGuess(board, puzzle, i, puzzle.words[i + 1], lang);
      assert.equal(res.valid, true, `${lang} rung ${i + 1} failed: ${res.error}`);
      board = res.board;
    }

    assert.equal(board.outcome, 'won');
    assert.equal(board.winMode, 'canonical');
  }
});

test('buildWeeklyCompletionSeries uses localized weekday abbreviations when provided', () => {
  const arWeekdays = getTranslations('ar').modals.weekdaysShort;
  const zhWeekdays = getTranslations('zh').modals.weekdaysShort;

  const arSeries = buildWeeklyCompletionSeries(DEFAULT_STATS, '2026-11-26', arWeekdays);
  const zhSeries = buildWeeklyCompletionSeries(DEFAULT_STATS, '2026-11-26', zhWeekdays);

  assert.equal(arSeries.length, 7);
  assert.equal(zhSeries.length, 7);
  assert.ok(arWeekdays.includes(arSeries[6].dayLabel));
  assert.ok(zhWeekdays.includes(zhSeries[6].dayLabel));
});
