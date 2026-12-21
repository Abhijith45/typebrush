import {
  applyRemingtonOutput,
  isImeCompositionEvent,
  isModifierShortcut,
  type ComposerState,
  type HindiComposer,
  type KeyMapPair,
  type KeystrokeInput
} from "./types";

const SHORT_I_SENTINEL = "__SHORT_I__";
const REPH_SENTINEL = "__REPH__";

/**
 * Kruti Dev 010 physical-key positions -> clean Unicode Devanagari.
 *
 * Locked architecture: no proprietary KrutiDev010 font file is bundled,
 * and no lossy runtime Unicode <-> ASCII string converter is used.
 * Passages stay in Unicode Devanagari (rendered with Noto Sans Devanagari, SIL OFL)
 * while physical keystrokes preserve Kruti Dev 010 muscle memory 1:1.
 */
export const KRUTI_DEV_KEYMAP: Record<string, KeyMapPair> = {
  Backquote: { base: "़", shift: "द्य" },
  Digit1: { base: "1", shift: "।" },
  Digit2: { base: "2", shift: "/" },
  Digit3: { base: "3", shift: ":" },
  Digit4: { base: "4", shift: "*" },
  Digit5: { base: "5", shift: "-" },
  Digit6: { base: "6", shift: "'" },
  Digit7: { base: "7", shift: "\"" },
  Digit8: { base: "8", shift: "द्ध" },
  Digit9: { base: "9", shift: "(" },
  Digit0: { base: "0", shift: ")" },
  Minus: { base: ".", shift: ";" },
  Equal: { base: "ृ", shift: "ऋ" },

  KeyQ: { base: "ु", shift: "फ" },
  KeyW: { base: "ू", shift: "ॅ" },
  KeyE: { base: "म", shift: "म्" },
  KeyR: { base: "त", shift: "त्" },
  KeyT: { base: "ज", shift: "ज्" },
  KeyY: { base: "ल", shift: "ल्" },
  KeyU: { base: "न", shift: "न्" },
  KeyI: { base: "प", shift: "प्" },
  KeyO: { base: "व", shift: "व्" },
  KeyP: { base: "च", shift: "च्" },
  BracketLeft: { base: "ख्", shift: "क्ष्" },
  BracketRight: { base: ",", shift: "द्व" },
  Backslash: { base: "?", shift: "।" },

  KeyA: { base: "ं", shift: "।" },
  KeyS: { base: "े", shift: "ै" },
  KeyD: { base: "क", shift: "क्" },
  KeyF: { base: SHORT_I_SENTINEL, shift: "थ्" },
  KeyG: { base: "ह", shift: "ळ" },
  KeyH: { base: "ी", shift: "भ्" },
  KeyJ: { base: "र", shift: "श्र" },
  KeyK: { base: "ा", shift: "ज्ञ" },
  KeyL: { base: "स", shift: "स्" },
  Semicolon: { base: "य", shift: "रू" },
  Quote: { base: "श्", shift: "ष्" },

  KeyZ: { base: "्र", shift: REPH_SENTINEL },
  KeyX: { base: "ग", shift: "ग्" },
  KeyC: { base: "ब", shift: "ब्" },
  KeyV: { base: "अ", shift: "ट" },
  KeyB: { base: "इ", shift: "ठ" },
  KeyN: { base: "द", shift: "छ" },
  KeyM: { base: "उ", shift: "ड" },
  Comma: { base: "ए", shift: "ढ" },
  Period: { base: "ण्", shift: "झ" },
  Slash: { base: "ध्", shift: "घ्" }
};

export function mapKrutiDevKey(event: KeystrokeInput): string | null {
  if (isModifierShortcut(event)) return null;
  const entry = KRUTI_DEV_KEYMAP[event.code];
  if (!entry) return null;
  return event.shiftKey ? entry.shift : entry.base;
}

export function createKrutiDevComposer(initialText = ""): HindiComposer {
  let state: ComposerState = {
    buffer: initialText.normalize("NFC"),
    pendingShortI: false
  };

  return {
    layout: "kruti-dev",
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
        if (state.pendingShortI) {
          state = { buffer: state.buffer, pendingShortI: false };
        } else if (state.buffer.length > 0) {
          state = { buffer: state.buffer.slice(0, -1), pendingShortI: false };
        }
        return { handled: true, value: state.buffer };
      }
      if (event.key === " " || event.code === "Space") {
        const nextBuffer = state.pendingShortI ? `${state.buffer}ि ` : `${state.buffer} `;
        state = { buffer: nextBuffer.normalize("NFC"), pendingShortI: false };
        return { handled: true, value: state.buffer, inserted: " " };
      }
      if (event.key === "Enter" || event.code === "Enter") {
        const nextBuffer = state.pendingShortI ? `${state.buffer}ि\n` : `${state.buffer}\n`;
        state = { buffer: nextBuffer.normalize("NFC"), pendingShortI: false };
        return { handled: true, value: state.buffer, inserted: "\n" };
      }
      if (event.key === "Tab" || event.code === "Tab") {
        const nextBuffer = state.pendingShortI ? `${state.buffer}ि\t` : `${state.buffer}\t`;
        state = { buffer: nextBuffer.normalize("NFC"), pendingShortI: false };
        return { handled: true, value: state.buffer, inserted: "\t" };
      }

      const mapped = mapKrutiDevKey(event);
      if (mapped === null) {
        return { handled: false, value: state.buffer };
      }

      state = applyRemingtonOutput(state, mapped, SHORT_I_SENTINEL, REPH_SENTINEL);
      return {
        handled: true,
        value: state.buffer,
        inserted:
          mapped === SHORT_I_SENTINEL ? "ि" : mapped === REPH_SENTINEL ? "र्" : mapped
      };
    }
  };
}
