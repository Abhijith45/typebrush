export type HindiLayoutId = "remington-gail" | "inscript" | "kruti-dev";

export interface KeystrokeInput {
  /** Physical DOM KeyboardEvent.code (e.g. "KeyD", "Digit1", "BracketLeft"). */
  code: string;
  /** Character reported by KeyboardEvent.key (fallback when code is absent). */
  key: string;
  shiftKey: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  isComposing?: boolean;
  keyCode?: number;
}

export interface KeyMapPair {
  base: string;
  shift: string;
}

export interface ComposerState {
  buffer: string;
  pendingShortI: boolean;
}

export interface HindiComposer {
  layout: HindiLayoutId;
  getState: () => ComposerState;
  reset: () => void;
  setBuffer: (text: string) => void;
  handleKey: (event: KeystrokeInput) => {
    handled: boolean;
    value: string;
    inserted?: string;
    imeWarning?: boolean;
  };
  insertLiteral: (text: string) => string;
}

export const HALANT = "\u094D";
export const SHORT_I_MATRA = "\u093F";
export const REPH = "\u0930\u094D"; // र्
export const DEVANAGARI_CONSONANT_RE = /[\u0915-\u0939\u0958-\u095F]/;
export const DEVANAGARI_MATRA_OR_SIGN_RE = /[\u0901-\u0903\u093A-\u094C\u094E-\u094F\u0951-\u0957\u0962-\u0963]/;

/**
 * Detect active OS Hindi IME composition or unidentified mobile touch events
 * so Exam Mode can warn users to switch back to English (US) QWERTY.
 */
export function isImeCompositionEvent(event: KeystrokeInput): boolean {
  if (event.isComposing) return true;
  if (event.keyCode === 229) return true;
  if (!event.code && (event.key === "Unidentified" || event.key === "Process")) {
    return true;
  }
  return false;
}

/**
 * Ignore shortcuts (Ctrl/Alt/Meta) so copy/paste/browser shortcuts stay untouched.
 */
export function isModifierShortcut(event: KeystrokeInput): boolean {
  return Boolean(event.ctrlKey || event.metaKey || event.altKey);
}

/**
 * Insert Unicode reph (`र्`) before the last Devanagari consonant cluster (+ trailing matras).
 * Matches visual Remington/Kruti Dev behavior where the user types reph after the syllable.
 */
export function applyRephInsertion(buffer: string): string {
  if (!buffer) return REPH;

  let idx = buffer.length - 1;

  // Step past trailing matras/anusvara/chandrabindu/nukta attached to the syllable.
  while (idx >= 0 && (DEVANAGARI_MATRA_OR_SIGN_RE.test(buffer[idx]) || buffer[idx] === "\u093C")) {
    idx -= 1;
  }

  // Step past the base consonant.
  if (idx >= 0 && DEVANAGARI_CONSONANT_RE.test(buffer[idx])) {
    idx -= 1;
    // Step past any preceding halant-linked half-consonants (e.g. क्य in कर्य).
    while (idx >= 1 && buffer[idx] === HALANT && DEVANAGARI_CONSONANT_RE.test(buffer[idx - 1])) {
      idx -= 2;
    }
    const insertAt = idx + 1;
    return buffer.slice(0, insertAt) + REPH + buffer.slice(insertAt);
  }

  return buffer + REPH;
}

/**
 * Apply mapped output into a Remington-style composer state, handling
 * pre-base short-i matra (`f` + consonant -> consonant + `ि`) including
 * half-consonant conjunct clusters (`f` + `क्` + `य` -> `क्यि`).
 */
export function applyRemingtonOutput(
  state: ComposerState,
  mapped: string,
  shortIToken: string,
  rephToken: string
): ComposerState {
  if (mapped === shortIToken) {
    return {
      buffer: state.buffer,
      pendingShortI: true
    };
  }

  if (mapped === rephToken) {
    return {
      buffer: applyRephInsertion(state.buffer),
      pendingShortI: state.pendingShortI
    };
  }

  if (state.pendingShortI) {
    const endsWithHalant = mapped.endsWith(HALANT);
    const hasConsonant = DEVANAGARI_CONSONANT_RE.test(mapped);

    if (hasConsonant && endsWithHalant) {
      // Keep pending short-i matra open until the completing consonant arrives.
      return {
        buffer: (state.buffer + mapped).normalize("NFC"),
        pendingShortI: true
      };
    }

    if (hasConsonant) {
      return {
        buffer: (state.buffer + mapped + SHORT_I_MATRA).normalize("NFC"),
        pendingShortI: false
      };
    }

    // Non-consonant breaks pending state: emit stored matra before the new character.
    return {
      buffer: (state.buffer + SHORT_I_MATRA + mapped).normalize("NFC"),
      pendingShortI: false
    };
  }

  return {
    buffer: (state.buffer + mapped).normalize("NFC"),
    pendingShortI: false
  };
}
