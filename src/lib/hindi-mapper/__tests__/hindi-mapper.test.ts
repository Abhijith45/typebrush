import { describe, expect, it } from "vitest";
import {
  createHindiComposer,
  HINDI_SPECIAL_CHARS,
  isImeCompositionEvent
} from "@/lib/hindi-mapper";

describe("Hindi keyboard mappers", () => {
  it("reorders Remington Gail short-i matra (f + consonant -> consonant + ि)", () => {
    const composer = createHindiComposer("remington-gail");

    const r1 = composer.handleKey({ code: "KeyF", key: "f", shiftKey: false });
    expect(r1.handled).toBe(true);
    expect(r1.value).toBe(""); // pending until consonant arrives

    const r2 = composer.handleKey({ code: "KeyD", key: "d", shiftKey: false });
    expect(r2.value).toBe("कि");

    composer.reset();
    // Conjunct cluster: f + क् + य -> क्यि
    composer.handleKey({ code: "KeyF", key: "f", shiftKey: false });
    composer.handleKey({ code: "KeyD", key: "D", shiftKey: true });
    const r3 = composer.handleKey({ code: "Semicolon", key: ";", shiftKey: false });
    expect(r3.value).toBe("क्यि");
  });

  it("handles Remington Gail shift-key conjuncts, halant, reph, and numbers", () => {
    const composer = createHindiComposer("remington-gail");

    composer.handleKey({ code: "KeyD", key: "D", shiftKey: true }); // क्
    composer.handleKey({ code: "Digit9", key: "(", shiftKey: true }); // त्र
    composer.handleKey({ code: "Equal", key: "+", shiftKey: true }); // ्
    composer.handleKey({ code: "Digit5", key: "5", shiftKey: false }); // 5
    expect(composer.getState().buffer).toBe("क्त्र्5");

    composer.reset();
    // Reph: क + म + Shift+Z -> कर्म
    composer.handleKey({ code: "KeyD", key: "d", shiftKey: false }); // क
    composer.handleKey({ code: "KeyE", key: "e", shiftKey: false }); // म
    composer.handleKey({ code: "KeyZ", key: "Z", shiftKey: true }); // र्
    expect(composer.getState().buffer).toBe("कर्म");
  });

  it("composes Inscript vowels, consonants, and matras in logical Unicode order", () => {
    const composer = createHindiComposer("inscript");

    // भारत: Shift+Y (भ), E (ा), J (र), L (त)
    composer.handleKey({ code: "KeyY", key: "Y", shiftKey: true });
    composer.handleKey({ code: "KeyE", key: "e", shiftKey: false });
    composer.handleKey({ code: "KeyJ", key: "j", shiftKey: false });
    composer.handleKey({ code: "KeyL", key: "l", shiftKey: false });
    expect(composer.getState().buffer).toBe("भारत");

    composer.reset();
    // कि: K (क) + F (ि)
    composer.handleKey({ code: "KeyK", key: "k", shiftKey: false });
    composer.handleKey({ code: "KeyF", key: "f", shiftKey: false });
    expect(composer.getState().buffer).toBe("कि");
  });

  it("maps Kruti Dev 010 keystrokes directly to clean Unicode Devanagari", () => {
    const composer = createHindiComposer("kruti-dev");

    // कि: f (ि) + d (क)
    composer.handleKey({ code: "KeyF", key: "f", shiftKey: false });
    composer.handleKey({ code: "KeyD", key: "d", shiftKey: false });
    expect(composer.getState().buffer).toBe("कि");

    composer.reset();
    // द्ध via Shift+8 (Kruti Dev specific mapping distinct from Remington Gail)
    composer.handleKey({ code: "Digit8", key: "*", shiftKey: true });
    expect(composer.getState().buffer).toBe("द्ध");
  });

  it("flags OS IME composition events and ignores modifier shortcuts", () => {
    expect(isImeCompositionEvent({ code: "KeyD", key: "क", shiftKey: false, isComposing: true })).toBe(true);
    expect(isImeCompositionEvent({ code: "", key: "Process", shiftKey: false, keyCode: 229 })).toBe(true);
    expect(isImeCompositionEvent({ code: "KeyD", key: "d", shiftKey: false })).toBe(false);

    const composer = createHindiComposer("remington-gail");
    const imeRes = composer.handleKey({
      code: "",
      key: "Process",
      shiftKey: false,
      keyCode: 229
    });
    expect(imeRes.handled).toBe(false);
    expect(imeRes.imeWarning).toBe(true);

    const shortcutRes = composer.handleKey({
      code: "KeyC",
      key: "c",
      shiftKey: false,
      ctrlKey: true
    });
    expect(shortcutRes.handled).toBe(false);
  });

  it("includes required conjuncts and symbols in the quick-insert special-character list", () => {
    const glyphs = HINDI_SPECIAL_CHARS.map((item) => item.glyph);
    for (const required of ["द्य", "द्ध", "क्र", "ट्र", "ः", "ँ", "ॅ", "।"]) {
      expect(glyphs).toContain(required);
    }
  });

  it("executes keystroke remapping well below the 5ms per-keypress budget", () => {
    const composer = createHindiComposer("remington-gail");
    const start = performance.now();
    for (let i = 0; i < 2000; i++) {
      composer.handleKey({ code: "KeyD", key: "d", shiftKey: false });
    }
    const avgMs = (performance.now() - start) / 2000;
    expect(avgMs).toBeLessThan(1);
  });
});
