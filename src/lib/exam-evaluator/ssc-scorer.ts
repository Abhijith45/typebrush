import {
  alignWordSequences,
  countIndentationMistakes,
  normalizeText,
  stripPunctuation,
  tokenizeWords
} from "./aligner";
import {
  getExamPreset,
  getMaxErrorPercent,
  getTargetKeyDepressions,
  type DeoVariant,
  type ExamCategory,
  type ExamLanguage,
  type ExamPresetId
} from "./presets";

export type DiffBadge = "correct" | "full" | "half" | "omitted" | "extra" | "ignored";

export type MistakeReason =
  | "none"
  | "omission"
  | "extra"
  | "substitution"
  | "spelling"
  | "repetition"
  | "spacing"
  | "capitalization"
  | "punctuation"
  | "transposition"
  | "indentation"
  | "incomplete_at_expiry";

export interface DiffToken {
  badge: DiffBadge;
  reason: MistakeReason;
  penalty: number;
  refWord?: string;
  typedWord?: string;
}

export interface ExamEvaluationInput {
  presetId: ExamPresetId;
  category: ExamCategory;
  language?: ExamLanguage;
  deoVariant?: DeoVariant;
  referenceText: string;
  typedText: string;
  /** Elapsed time in seconds; defaults to the preset duration. */
  elapsedSeconds?: number;
  /** True when the exam auto-submitted at 00:00 (ignores the single in-progress final word). */
  submittedByTimer?: boolean;
  backspaceCount?: number;
  backspaceLocked?: boolean;
}

export interface MistakeCountsByReason {
  omission: number;
  extra: number;
  substitution: number;
  spelling: number;
  repetition: number;
  spacing: number;
  capitalization: number;
  punctuation: number;
  transposition: number;
  indentation: number;
}

export interface ExamEvaluationResult {
  presetId: ExamPresetId;
  presetName: string;
  language: ExamLanguage;
  category: ExamCategory;
  durationSeconds: number;
  durationMinutes: number;
  totalWordsInPassage: number;
  totalTypedWords: number;
  ignoredFinalWord: string | null;
  totalKeyDepressions: number;
  grossWPM: number;
  netWPM: number;
  fullMistakes: number;
  halfMistakes: number;
  totalMistakes: number;
  /** Primary PASS/FAIL denominator: total words in the master passage. */
  errorPercentage: number;
  /** Informational alternative: totalMistakes / max(1, totalTypedWords) * 100. */
  typedWordErrorPercentage: number;
  /** Informational alternative: totalMistakes / max(1, totalKeyDepressions / 5) * 100. */
  keyDepressionErrorPercentage: number;
  maxAllowedErrorPercent: number;
  minRequiredSpeedWpm: number | null;
  minRequiredKeyDepressions: number;
  passedSpeed: boolean;
  passedAccuracy: boolean;
  verdict: "PASS" | "FAIL";
  backspaceCount: number;
  backspaceLocked: boolean;
  showRrbDisclaimer: boolean;
  rrbDisclaimerText?: string;
  countsByReason: MistakeCountsByReason;
  tokens: DiffToken[];
}

function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Simple Levenshtein distance used to separate close spelling typos from unrelated substitutions.
 */
function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = new Int32Array(b.length + 1);
  const curr = new Int32Array(b.length + 1);

  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    prev.set(curr);
  }
  return prev[b.length];
}

function isLikelySpellingError(refWord: string, typedWord: string): boolean {
  const a = stripPunctuation(refWord).toLowerCase();
  const b = stripPunctuation(typedWord).toLowerCase();
  if (!a || !b) return false;
  const maxLen = Math.max(a.length, b.length);
  const dist = editDistance(a, b);
  return dist <= Math.max(2, Math.floor(maxLen * 0.4));
}

function classifyMismatch(
  refWord: string,
  typedWord: string
): { badge: DiffBadge; reason: MistakeReason; penalty: number; fullDelta: number; halfDelta: number } {
  const refNoPunct = stripPunctuation(refWord);
  const typedNoPunct = stripPunctuation(typedWord);

  const sameWithoutPunct = refNoPunct === typedNoPunct && refNoPunct.length > 0;
  const sameWithoutCase = refWord.toLowerCase() === typedWord.toLowerCase();

  if (sameWithoutPunct) {
    return {
      badge: "half",
      reason: "punctuation",
      penalty: 0.5,
      fullDelta: 0,
      halfDelta: 1
    };
  }

  if (sameWithoutCase) {
    return {
      badge: "half",
      reason: "capitalization",
      penalty: 0.5,
      fullDelta: 0,
      halfDelta: 1
    };
  }

  // Both capitalization and punctuation differ while spelling is identical -> 0.5 + 0.5 = 1.0 Full
  if (refNoPunct.toLowerCase() === typedNoPunct.toLowerCase() && refNoPunct.length > 0) {
    return {
      badge: "full",
      reason: "spelling",
      penalty: 1.0,
      fullDelta: 1,
      halfDelta: 0
    };
  }

  return {
    badge: "full",
    reason: isLikelySpellingError(refWord, typedWord) ? "spelling" : "substitution",
    penalty: 1.0,
    fullDelta: 1,
    halfDelta: 0
  };
}

/**
 * Check if an aligned segment represents a merged word ("in the" -> "inthe")
 * or split word ("typing" -> "ty ping").
 */
function matchesMergedWord(refA: string, refB: string, typedMerged: string): boolean {
  const left = stripPunctuation(refA).toLowerCase() + stripPunctuation(refB).toLowerCase();
  const right = stripPunctuation(typedMerged).toLowerCase();
  return left.length > 0 && left === right;
}

function matchesSplitWord(refSingle: string, typedA: string, typedB: string): boolean {
  const left = stripPunctuation(refSingle).toLowerCase();
  const right = stripPunctuation(typedA).toLowerCase() + stripPunctuation(typedB).toLowerCase();
  return left.length > 0 && left === right;
}

/**
 * Pure, deterministic SSC/RRB Full vs Half mistake evaluation engine.
 */
export function evaluateExamAttempt(input: ExamEvaluationInput): ExamEvaluationResult {
  const preset = getExamPreset(input.presetId);
  const language: ExamLanguage = input.language ?? preset.supportedLanguages[0];
  const category = input.category;
  const submittedByTimer = Boolean(input.submittedByTimer);
  const backspaceCount = Math.max(0, input.backspaceCount ?? 0);
  const backspaceLocked = input.backspaceLocked ?? preset.backspaceLockedDefault;

  const durationSeconds =
    input.elapsedSeconds && input.elapsedSeconds > 0
      ? input.elapsedSeconds
      : preset.durationSeconds;
  const durationMinutes = durationSeconds / 60;

  const normalizedRef = normalizeText(input.referenceText);
  const normalizedTyped = normalizeText(input.typedText);
  const totalKeyDepressions = normalizedTyped.length;

  const refWords = tokenizeWords(normalizedRef);
  const rawTypedWords = tokenizeWords(normalizedTyped);

  // Per locked product decision: when timer hits 00:00, ignore ONLY the single
  // partially-typed word currently in progress (no trailing whitespace).
  let ignoredFinalWord: string | null = null;
  let typedWords = rawTypedWords;
  const hasTrailingWhitespace = /\s$/.test(normalizedTyped);

  if (submittedByTimer && rawTypedWords.length > 0 && !hasTrailingWhitespace) {
    ignoredFinalWord = rawTypedWords[rawTypedWords.length - 1];
    typedWords = rawTypedWords.slice(0, -1);
  }

  // If the final in-progress word at 00:00 was ignored, also avoid marking the
  // reference word currently being typed as an omission.
  let alignedRefWords = refWords;
  if (ignoredFinalWord !== null && typedWords.length < refWords.length) {
    const candidateRef = refWords[typedWords.length];
    const isPrefix =
      stripPunctuation(candidateRef)
        .toLowerCase()
        .startsWith(stripPunctuation(ignoredFinalWord).toLowerCase()) &&
      stripPunctuation(ignoredFinalWord).length < stripPunctuation(candidateRef).length;
    if (isPrefix) {
      alignedRefWords = refWords.slice(0, typedWords.length).concat(refWords.slice(typedWords.length + 1));
    }
  }

  const rawOps = alignWordSequences(alignedRefWords, typedWords);

  let fullMistakes = 0;
  let halfMistakes = 0;
  const countsByReason: MistakeCountsByReason = {
    omission: 0,
    extra: 0,
    substitution: 0,
    spelling: 0,
    repetition: 0,
    spacing: 0,
    capitalization: 0,
    punctuation: 0,
    transposition: 0,
    indentation: 0
  };

  const tokens: DiffToken[] = [];
  let lastRefWord: string | null = null;

  for (let i = 0; i < rawOps.length; i++) {
    const op = rawOps[i];
    const next = rawOps[i + 1];

    // 1. Merged-word spacing error: ("in", "the") typed as ("inthe")
    if (
      op.type === "substitute" &&
      next?.type === "omission" &&
      op.refWord &&
      op.typedWord &&
      next.refWord &&
      matchesMergedWord(op.refWord, next.refWord, op.typedWord)
    ) {
      halfMistakes += 1;
      countsByReason.spacing += 1;
      tokens.push({
        badge: "half",
        reason: "spacing",
        penalty: 0.5,
        refWord: `${op.refWord} ${next.refWord}`,
        typedWord: op.typedWord
      });
      lastRefWord = next.refWord;
      i += 1;
      continue;
    }

    if (
      op.type === "omission" &&
      next?.type === "substitute" &&
      op.refWord &&
      next.refWord &&
      next.typedWord &&
      matchesMergedWord(op.refWord, next.refWord, next.typedWord)
    ) {
      halfMistakes += 1;
      countsByReason.spacing += 1;
      tokens.push({
        badge: "half",
        reason: "spacing",
        penalty: 0.5,
        refWord: `${op.refWord} ${next.refWord}`,
        typedWord: next.typedWord
      });
      lastRefWord = next.refWord;
      i += 1;
      continue;
    }

    // 2. Split-word spacing error: ("typing") typed as ("ty", "ping")
    if (
      op.type === "substitute" &&
      next?.type === "extra" &&
      op.refWord &&
      op.typedWord &&
      next.typedWord &&
      matchesSplitWord(op.refWord, op.typedWord, next.typedWord)
    ) {
      halfMistakes += 1;
      countsByReason.spacing += 1;
      tokens.push({
        badge: "half",
        reason: "spacing",
        penalty: 0.5,
        refWord: op.refWord,
        typedWord: `${op.typedWord} ${next.typedWord}`
      });
      lastRefWord = op.refWord;
      i += 1;
      continue;
    }

    if (
      op.type === "extra" &&
      next?.type === "substitute" &&
      next.refWord &&
      op.typedWord &&
      next.typedWord &&
      matchesSplitWord(next.refWord, op.typedWord, next.typedWord)
    ) {
      halfMistakes += 1;
      countsByReason.spacing += 1;
      tokens.push({
        badge: "half",
        reason: "spacing",
        penalty: 0.5,
        refWord: next.refWord,
        typedWord: `${op.typedWord} ${next.typedWord}`
      });
      lastRefWord = next.refWord;
      i += 1;
      continue;
    }

    // 3. Adjacent word transposition: ("is", "it") typed as ("it", "is")
    if (
      op.type === "substitute" &&
      next?.type === "substitute" &&
      op.refWord &&
      op.typedWord &&
      next.refWord &&
      next.typedWord &&
      op.refWord === next.typedWord &&
      next.refWord === op.typedWord &&
      op.refWord !== next.refWord
    ) {
      halfMistakes += 1;
      countsByReason.transposition += 1;
      tokens.push({
        badge: "half",
        reason: "transposition",
        penalty: 0.5,
        refWord: `${op.refWord} ${next.refWord}`,
        typedWord: `${op.typedWord} ${next.typedWord}`
      });
      lastRefWord = next.refWord;
      i += 1;
      continue;
    }

    // Also handle transposition produced by aligner as omit + match + extra (or extra + match + omit)
    const afterNext = rawOps[i + 2];
    if (
      op.type === "omission" &&
      next?.type === "match" &&
      afterNext?.type === "extra" &&
      op.refWord &&
      next.refWord &&
      afterNext.typedWord &&
      op.refWord === afterNext.typedWord
    ) {
      halfMistakes += 1;
      countsByReason.transposition += 1;
      tokens.push({
        badge: "half",
        reason: "transposition",
        penalty: 0.5,
        refWord: `${op.refWord} ${next.refWord}`,
        typedWord: `${next.typedWord} ${afterNext.typedWord}`
      });
      lastRefWord = next.refWord;
      i += 2;
      continue;
    }

    if (
      op.type === "extra" &&
      next?.type === "match" &&
      afterNext?.type === "omission" &&
      op.typedWord &&
      next.refWord &&
      afterNext.refWord &&
      op.typedWord === afterNext.refWord
    ) {
      halfMistakes += 1;
      countsByReason.transposition += 1;
      tokens.push({
        badge: "half",
        reason: "transposition",
        penalty: 0.5,
        refWord: `${next.refWord} ${afterNext.refWord}`,
        typedWord: `${op.typedWord} ${next.typedWord}`
      });
      lastRefWord = afterNext.refWord;
      i += 2;
      continue;
    }

    // 4. Standard single-op classification
    if (op.type === "match") {
      tokens.push({
        badge: "correct",
        reason: "none",
        penalty: 0,
        refWord: op.refWord,
        typedWord: op.typedWord
      });
      lastRefWord = op.refWord ?? lastRefWord;
      continue;
    }

    if (op.type === "omission") {
      fullMistakes += 1;
      countsByReason.omission += 1;
      tokens.push({
        badge: "omitted",
        reason: "omission",
        penalty: 1.0,
        refWord: op.refWord
      });
      lastRefWord = op.refWord ?? lastRefWord;
      continue;
    }

    if (op.type === "extra") {
      const isRepetition = Boolean(
        op.typedWord && lastRefWord && op.typedWord === lastRefWord
      );
      fullMistakes += 1;
      if (isRepetition) {
        countsByReason.repetition += 1;
      } else {
        countsByReason.extra += 1;
      }
      tokens.push({
        badge: "extra",
        reason: isRepetition ? "repetition" : "extra",
        penalty: 1.0,
        typedWord: op.typedWord
      });
      continue;
    }

    if (op.type === "substitute" && op.refWord && op.typedWord) {
      const classified = classifyMismatch(op.refWord, op.typedWord);
      fullMistakes += classified.fullDelta;
      halfMistakes += classified.halfDelta;
      if (classified.reason !== "none" && classified.reason !== "incomplete_at_expiry") {
        countsByReason[classified.reason] += 1;
      }
      tokens.push({
        badge: classified.badge,
        reason: classified.reason,
        penalty: classified.penalty,
        refWord: op.refWord,
        typedWord: op.typedWord
      });
      lastRefWord = op.refWord;
    }
  }

  // Paragraph indentation half mistakes (multiple spaces used instead of Tab)
  const indentationErrors = countIndentationMistakes(normalizedRef, normalizedTyped);
  if (indentationErrors > 0) {
    halfMistakes += indentationErrors;
    countsByReason.indentation += indentationErrors;
    for (let k = 0; k < indentationErrors; k++) {
      tokens.push({
        badge: "half",
        reason: "indentation",
        penalty: 0.5,
        refWord: "\\t",
        typedWord: "spaces"
      });
    }
  }

  if (ignoredFinalWord !== null) {
    tokens.push({
      badge: "ignored",
      reason: "incomplete_at_expiry",
      penalty: 0,
      typedWord: ignoredFinalWord
    });
  }

  const totalMistakes = roundTo(fullMistakes + halfMistakes * 0.5, 2);
  const totalWordsInPassage = refWords.length;
  const totalTypedWords = rawTypedWords.length;

  const grossWPM =
    durationMinutes > 0 && totalKeyDepressions > 0
      ? roundTo(totalKeyDepressions / 5 / durationMinutes, 2)
      : 0;

  const netWPM =
    durationMinutes > 0
      ? roundTo(Math.max(0, grossWPM - totalMistakes / durationMinutes), 2)
      : 0;

  // Locked default denominator: total words in the master passage.
  const errorPercentage =
    totalWordsInPassage > 0 ? roundTo((totalMistakes / totalWordsInPassage) * 100, 2) : 0;

  const typedWordErrorPercentage =
    totalTypedWords > 0 ? roundTo((totalMistakes / totalTypedWords) * 100, 2) : 0;

  const kdWords = totalKeyDepressions / 5;
  const keyDepressionErrorPercentage =
    kdWords > 0 ? roundTo((totalMistakes / kdWords) * 100, 2) : 0;

  const maxAllowedErrorPercent = getMaxErrorPercent(preset, category);
  const minRequiredSpeedWpm = preset.targetSpeedWpm[language];
  const minRequiredKeyDepressions = getTargetKeyDepressions(
    preset,
    language,
    input.deoVariant
  );

  const passedAccuracy = errorPercentage <= maxAllowedErrorPercent;
  const passedSpeed =
    minRequiredSpeedWpm !== null
      ? grossWPM >= minRequiredSpeedWpm
      : totalKeyDepressions >= minRequiredKeyDepressions;

  const verdict: "PASS" | "FAIL" = passedAccuracy && passedSpeed ? "PASS" : "FAIL";

  return {
    presetId: preset.id,
    presetName: preset.name,
    language,
    category,
    durationSeconds,
    durationMinutes: roundTo(durationMinutes, 2),
    totalWordsInPassage,
    totalTypedWords,
    ignoredFinalWord,
    totalKeyDepressions,
    grossWPM,
    netWPM,
    fullMistakes,
    halfMistakes,
    totalMistakes,
    errorPercentage,
    typedWordErrorPercentage,
    keyDepressionErrorPercentage,
    maxAllowedErrorPercent,
    minRequiredSpeedWpm,
    minRequiredKeyDepressions,
    passedSpeed,
    passedAccuracy,
    verdict,
    backspaceCount,
    backspaceLocked,
    showRrbDisclaimer: preset.showRrbDisclaimer,
    rrbDisclaimerText: preset.rrbDisclaimerText,
    countsByReason,
    tokens
  };
}
