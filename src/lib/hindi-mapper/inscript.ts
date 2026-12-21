import {
  isImeCompositionEvent,
  isModifierShortcut,
  type ComposerState,
  type HindiComposer,
  type KeyMapPair,
  type KeystrokeInput
} from "./types";

/**
 * Official Government of India Inscript Unicode keymap (Devanagari).
 * Logical Unicode order: no pre-base short-i matra reordering required.
 */
export const INSCRIPT_KEYMAP: Record<string, KeyMapPair> = {
  Backquote: { base: "ॉ", shift: "ऑ" },
  Digit1: { base: "1", shift: "ऍ" },
  Digit2: { base: "2", shift: "ॅ" },
  Digit3: { base: "3", shift: "्र" },
  Digit4: { base: "4", shift: "र्" },
  Digit5: { base: "5", shift: "ज्ञ" },
  Digit6: { base: "6", shift: "त्र" },
  Digit7: { base: "7", shift: "क्ष" },
  Digit8: { base: "8", shift: "श्र" },
  Digit9: { base: "9", shift: "(" },
  Digit0: { base: "0", shift: ")" },
  Minus: { base: "-", shift: "ः" },
  Equal: { base: "ृ", shift: "ऋ" },

  KeyQ: { base: "ौ", shift: "औ" },
  KeyW: { base: "ै", shift: "ऐ" },
  KeyE: { base: "ा", shift: "आ" },
  KeyR: { base: "ी", shift: "ई" },
  KeyT: { base: "ू", shift: "ऊ" },
  KeyY: { base: "ब", shift: "भ" },
  KeyU: { base: "ह", shift: "ङ" },
  KeyI: { base: "ग", shift: "घ" },
  KeyO: { base: "द", shift: "ध" },
  KeyP: { base: "ज", shift: "झ" },
  BracketLeft: { base: "ड", shift: "ढ" },
  BracketRight: { base: "़", shift: "ञ" },
  Backslash: { base: "ॉ", shift: "ऑ" },

  KeyA: { base: "ो", shift: "ओ" },
  KeyS: { base: "े", shift: "ए" },
  KeyD: { base: "्", shift: "अ" },
  KeyF: { base: "ि", shift: "इ" },
  KeyG: { base: "ु", shift: "उ" },
  KeyH: { base: "प", shift: "फ" },
  KeyJ: { base: "र", shift: "ऱ" },
  KeyK: { base: "क", shift: "ख" },
  KeyL: { base: "त", shift: "थ" },
  Semicolon: { base: "च", shift: "छ" },
  Quote: { base: "ट", shift: "ठ" },

  KeyZ: { base: "े", shift: "ए" },
  KeyX: { base: "ं", shift: "ँ" },
  KeyC: { base: "म", shift: "ण" },
  KeyV: { base: "न", shift: "ऩ" },
  KeyB: { base: "व", shift: "ऴ" },
  KeyN: { base: "ल", shift: "ळ" },
  KeyM: { base: "स", shift: "श" },
  Comma: { base: ",", shift: "ष" },
  Period: { base: ".", shift: "।" },
  Slash: { base: "य", shift: "य़" }
};

export function mapInscriptKey(event: KeystrokeInput): string | null {
  if (isModifierShortcut(event)) return null;
  const entry = INSCRIPT_KEYMAP[event.code];
  if (!entry) return null;
  return event.shiftKey ? entry.shift : entry.base;
}

export function createInscriptComposer(initialText = ""): HindiComposer {
  let state: ComposerState = {
    buffer: initialText.normalize("NFC"),
    pendingShortI: false
  };

  return {
    layout: "inscript",
    getState: () => ({ ...state }),
    reset: () => {
      state = { buffer: "", pendingShortI: false };
    },
    setBuffer: (text: string) => {
      state = { buffer: text.normalize("NFC"), pendingShortI: false };
    },
    insertLiteral: (text: string) => {
      state = {
        buffer: (state.buffer + text).normalize("NFC"),
        pendingShortI: false
      };
      return state.buffer;
    },
    handleKey: (event: KeystrokeInput) => {
      if (isImeCompositionEvent(event)) {
        return { handled: false, value: state.buffer, imeWarning: true };
      }
      if (isModifierShortcut(event)) {
        return { handled: false, value: state.buffer };
      }
      if (event.key === "Backspace" || event.code === "Backspace") {
        if (state.buffer.length > 0) {
          state = { buffer: state.buffer.slice(0, -1), pendingShortI: false };
        }
        return { handled: true, value: state.buffer };
      }
      if (event.key === " " || event.code === "Space") {
        state = { buffer: `${state.buffer} `, pendingShortI: false };
        return { handled: true, value: state.buffer, inserted: " " };
      }
      if (event.key === "Enter" || event.code === "Enter") {
        state = { buffer: `${state.buffer}\n`, pendingShortI: false };
        return { handled: true, value: state.buffer, inserted: "\n" };
      }
      if (event.key === "Tab" || event.code === "Tab") {
        state = { buffer: `${state.buffer}\t`, pendingShortI: false };
        return { handled: true, value: state.buffer, inserted: "\t" };
      }

      const mapped = mapInscriptKey(event);
      if (mapped === null) {
        return { handled: false, value: state.buffer };
      }

      state = {
        buffer: (state.buffer + mapped).normalize("NFC"),
        pendingShortI: false
      };
      return { handled: true, value: state.buffer, inserted: mapped };
    }
  };
}
