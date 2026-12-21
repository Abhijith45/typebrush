export type AlignmentOpType = "match" | "omission" | "extra" | "substitute";

export interface RawAlignmentOp {
  type: AlignmentOpType;
  refIndex?: number;
  typedIndex?: number;
  refWord?: string;
  typedWord?: string;
}

/**
 * Normalize text to NFC so visually identical Devanagari/Latin strings compare cleanly.
 */
export function normalizeText(text: string): string {
  return text.normalize("NFC");
}

/**
 * Tokenize a passage or typed response into whitespace-delimited words.
 */
export function tokenizeWords(text: string): string[] {
  const normalized = normalizeText(text).trim();
  if (!normalized) return [];
  return normalized.split(/\s+/);
}

/**
 * Strip Unicode punctuation (including Devanagari danda `।` and double danda `॥`).
 */
export function stripPunctuation(word: string): string {
  return word.replace(/[\p{P}\u0964\u0965]/gu, "");
}

/**
 * Canonical comparison key (lowercase + stripped punctuation) used strictly for alignment anchors.
 */
export function alignmentKey(word: string): string {
  return stripPunctuation(word).toLowerCase();
}

/**
 * Count paragraph-indentation mistakes where reference begins with Tab(s)
 * and typed line begins with multiple spaces instead of Tab.
 */
export function countIndentationMistakes(referenceText: string, typedText: string): number {
  const refLines = normalizeText(referenceText).replace(/\r\n/g, "\n").split("\n");
  const typedLines = normalizeText(typedText).replace(/\r\n/g, "\n").split("\n");
  let mistakes = 0;

  const limit = Math.min(refLines.length, typedLines.length);
  for (let i = 0; i < limit; i++) {
    const refStartsWithTab = /^\t/.test(refLines[i]);
    const typedStartsWithSpaces = /^ {2,}/.test(typedLines[i]);
    if (refStartsWithTab && typedStartsWithSpaces) {
      mistakes += 1;
    }
  }
  return mistakes;
}

/**
 * Compute alignment score between two words so near-matches (case, punctuation,
 * slight spelling typo) pair directly instead of creating spurious omit + extra pairs.
 */
function wordMatchCost(refWord: string, typedWord: string): number {
  if (refWord === typedWord) return 0;

  const refNoPunct = stripPunctuation(refWord);
  const typedNoPunct = stripPunctuation(typedWord);

  if (refNoPunct === typedNoPunct && refNoPunct.length > 0) {
    return 0.4; // Punctuation mismatch only
  }
  if (refWord.toLowerCase() === typedWord.toLowerCase()) {
    return 0.4; // Capitalization mismatch only
  }
  if (refNoPunct.toLowerCase() === typedNoPunct.toLowerCase() && refNoPunct.length > 0) {
    return 0.8; // Case + punctuation mismatch
  }
  return 1.5; // Full substitution / spelling mismatch (prefers matching adjacent anchor over gap+gap of 2.0)
}

/**
 * Optimal Needleman-Wunsch / DP word-sequence aligner.
 * Guarantees a single omitted or inserted word does not cascade errors across the rest of the passage.
 */
export function alignWordSequences(refWords: string[], typedWords: string[]): RawAlignmentOp[] {
  const n = refWords.length;
  const m = typedWords.length;

  if (n === 0 && m === 0) return [];
  if (n === 0) {
    return typedWords.map((typedWord, typedIndex) => ({
      type: "extra",
      typedIndex,
      typedWord
    }));
  }
  if (m === 0) {
    return refWords.map((refWord, refIndex) => ({
      type: "omission",
      refIndex,
      refWord
    }));
  }

  const GAP_COST = 1.0;
  const width = m + 1;
  // Float64Array keeps 500x500 alignment allocation tiny and fast (< 5ms).
  const dp = new Float64Array((n + 1) * width);
  // 0 = diag, 1 = up (omission), 2 = left (extra)
  const trace = new Uint8Array((n + 1) * width);

  for (let i = 1; i <= n; i++) {
    dp[i * width] = i * GAP_COST;
    trace[i * width] = 1;
  }
  for (let j = 1; j <= m; j++) {
    dp[j] = j * GAP_COST;
    trace[j] = 2;
  }

  for (let i = 1; i <= n; i++) {
    const refWord = refWords[i - 1];
    const rowOffset = i * width;
    const prevRowOffset = (i - 1) * width;

    for (let j = 1; j <= m; j++) {
      const typedWord = typedWords[j - 1];
      const diagCost = dp[prevRowOffset + (j - 1)] + wordMatchCost(refWord, typedWord);
      const omitCost = dp[prevRowOffset + j] + GAP_COST;
      const extraCost = dp[rowOffset + (j - 1)] + GAP_COST;

      if (diagCost <= omitCost && diagCost <= extraCost) {
        dp[rowOffset + j] = diagCost;
        trace[rowOffset + j] = 0;
      } else if (omitCost <= extraCost) {
        dp[rowOffset + j] = omitCost;
        trace[rowOffset + j] = 1;
      } else {
        dp[rowOffset + j] = extraCost;
        trace[rowOffset + j] = 2;
      }
    }
  }

  const ops: RawAlignmentOp[] = [];
  let i = n;
  let j = m;

  while (i > 0 || j > 0) {
    const move = trace[i * width + j];
    if (i > 0 && j > 0 && move === 0) {
      const refWord = refWords[i - 1];
      const typedWord = typedWords[j - 1];
      ops.push({
        type: refWord === typedWord ? "match" : "substitute",
        refIndex: i - 1,
        typedIndex: j - 1,
        refWord,
        typedWord
      });
      i--;
      j--;
    } else if (i > 0 && (j === 0 || move === 1)) {
      ops.push({
        type: "omission",
        refIndex: i - 1,
        refWord: refWords[i - 1]
      });
      i--;
    } else {
      ops.push({
        type: "extra",
        typedIndex: j - 1,
        typedWord: typedWords[j - 1]
      });
      j--;
    }
  }

  ops.reverse();
  return ops;
}
