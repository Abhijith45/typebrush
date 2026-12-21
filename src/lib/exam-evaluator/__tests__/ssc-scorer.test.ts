import { describe, expect, it } from "vitest";
import { evaluateExamAttempt, RRB_DISCLAIMER_TEXT } from "@/lib/exam-evaluator";

const BASE_PASSAGE =
  "India conducts typing skill tests for clerical posts across central ministries.";

describe("SSC/RRB exam evaluator", () => {
  it("scores an exact match with 0 mistakes, 0% error, and PASS when speed meets target", () => {
    const result = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      category: "UR",
      referenceText: BASE_PASSAGE,
      typedText: BASE_PASSAGE,
      elapsedSeconds: 20
    });

    expect(result.fullMistakes).toBe(0);
    expect(result.halfMistakes).toBe(0);
    expect(result.totalMistakes).toBe(0);
    expect(result.errorPercentage).toBe(0);
    expect(result.passedAccuracy).toBe(true);
    expect(result.passedSpeed).toBe(true);
    expect(result.verdict).toBe("PASS");
  });

  it("counts a single omitted word mid-passage as exactly 1 Full mistake without cascading", () => {
    const typed =
      "India conducts typing tests for clerical posts across central ministries.";
    const result = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      category: "UR",
      referenceText: BASE_PASSAGE,
      typedText: typed,
      elapsedSeconds: 20
    });

    expect(result.fullMistakes).toBe(1);
    expect(result.halfMistakes).toBe(0);
    expect(result.countsByReason.omission).toBe(1);
  });

  it("counts an extra inserted word as exactly 1 Full mistake", () => {
    const typed =
      "India conducts fast typing skill tests for clerical posts across central ministries.";
    const result = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      category: "UR",
      referenceText: BASE_PASSAGE,
      typedText: typed,
      elapsedSeconds: 20
    });

    expect(result.fullMistakes).toBe(1);
    expect(result.halfMistakes).toBe(0);
    expect(result.countsByReason.extra).toBe(1);
  });

  it("counts case-only mismatch ('India' vs 'india') as 0.5 Half mistake", () => {
    const result = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      category: "UR",
      referenceText: "India grows fast.",
      typedText: "india grows fast.",
      elapsedSeconds: 5
    });

    expect(result.fullMistakes).toBe(0);
    expect(result.halfMistakes).toBe(1);
    expect(result.totalMistakes).toBe(0.5);
    expect(result.countsByReason.capitalization).toBe(1);
  });

  it("counts missing or wrong punctuation ('exam.' vs 'exam') as 0.5 Half mistake", () => {
    const result = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      category: "UR",
      referenceText: "Prepare for the exam.",
      typedText: "Prepare for the exam",
      elapsedSeconds: 5
    });

    expect(result.fullMistakes).toBe(0);
    expect(result.halfMistakes).toBe(1);
    expect(result.totalMistakes).toBe(0.5);
    expect(result.countsByReason.punctuation).toBe(1);
  });

  it("counts merged-word spacing error ('in the' vs 'inthe') as 0.5 Half mistake", () => {
    const result = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      category: "UR",
      referenceText: "Look in the room.",
      typedText: "Look inthe room.",
      elapsedSeconds: 5
    });

    expect(result.fullMistakes).toBe(0);
    expect(result.halfMistakes).toBe(1);
    expect(result.totalMistakes).toBe(0.5);
    expect(result.countsByReason.spacing).toBe(1);
  });

  it("counts split-word spacing error ('typing' vs 'ty ping') as 0.5 Half mistake", () => {
    const result = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      category: "UR",
      referenceText: "Daily typing builds speed.",
      typedText: "Daily ty ping builds speed.",
      elapsedSeconds: 5
    });

    expect(result.fullMistakes).toBe(0);
    expect(result.halfMistakes).toBe(1);
    expect(result.totalMistakes).toBe(0.5);
    expect(result.countsByReason.spacing).toBe(1);
  });

  it("counts adjacent word transposition ('is it' vs 'it is') as 0.5 Half mistake", () => {
    const result = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      category: "UR",
      referenceText: "What is it today",
      typedText: "What it is today",
      elapsedSeconds: 5
    });

    expect(result.fullMistakes).toBe(0);
    expect(result.halfMistakes).toBe(1);
    expect(result.totalMistakes).toBe(0.5);
    expect(result.countsByReason.transposition).toBe(1);
  });

  it("enforces category error cutoffs across UR, OBC_EWS, and SC_ST", () => {
    // 20-word passage with 2 full mistakes -> 10% error (master passage denominator)
    const refWords = Array.from({ length: 20 }, (_, i) => `word${i + 1}`);
    const typedWords = [...refWords];
    typedWords[4] = "wrongA";
    typedWords[14] = "wrongB";

    const ur = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      category: "UR",
      referenceText: refWords.join(" "),
      typedText: typedWords.join(" "),
      elapsedSeconds: 20
    });
    const obc = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      category: "OBC_EWS",
      referenceText: refWords.join(" "),
      typedText: typedWords.join(" "),
      elapsedSeconds: 20
    });

    expect(ur.errorPercentage).toBe(10);
    expect(ur.maxAllowedErrorPercent).toBe(7);
    expect(ur.verdict).toBe("FAIL");

    expect(obc.errorPercentage).toBe(10);
    expect(obc.maxAllowedErrorPercent).toBe(10);
    expect(obc.verdict).toBe("PASS");

    // SSC CGL DEST allows UR 20%, OBC/EWS 25%, SC/ST 30%
    const destWords = Array.from({ length: 20 }, (_, i) => `term${i + 1}`);
    const destTyped = [...destWords];
    for (let i = 0; i < 5; i++) destTyped[i] = `bad${i}`; // 5/20 = 25%

    const destUr = evaluateExamAttempt({
      presetId: "ssc-cgl-dest",
      category: "UR",
      referenceText: destWords.join(" "),
      typedText: destTyped.join(" "),
      elapsedSeconds: 10
    });
    const destSc = evaluateExamAttempt({
      presetId: "ssc-cgl-dest",
      category: "SC_ST",
      referenceText: destWords.join(" "),
      typedText: destTyped.join(" "),
      elapsedSeconds: 10
    });

    expect(destUr.passedAccuracy).toBe(false);
    expect(destSc.passedAccuracy).toBe(true);
  });

  it("ignores only the single incomplete final word at 00:00 and penalizes unreached tail words", () => {
    const ref = "one two three four five six";
    const typed = "one two thr"; // 'thr' in progress at 00:00; 'four five six' unreached

    const result = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      category: "UR",
      referenceText: ref,
      typedText: typed,
      elapsedSeconds: 600,
      submittedByTimer: true
    });

    expect(result.ignoredFinalWord).toBe("thr");
    expect(result.countsByReason.omission).toBe(3); // four, five, six
    expect(result.fullMistakes).toBe(3);
    expect(result.totalWordsInPassage).toBe(6);
    expect(result.errorPercentage).toBe(50);
  });

  it("counts paragraph indentation using spaces instead of Tab as 0.5 Half mistake", () => {
    const result = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      category: "UR",
      referenceText: "\tFirst paragraph line.",
      typedText: "    First paragraph line.",
      elapsedSeconds: 5
    });

    expect(result.fullMistakes).toBe(0);
    expect(result.halfMistakes).toBe(1);
    expect(result.countsByReason.indentation).toBe(1);
  });

  it("uses shared engine for rrb-ntpc with Backspace Lock default ON and disclaimer text", () => {
    const result = evaluateExamAttempt({
      presetId: "rrb-ntpc",
      category: "UR",
      referenceText: BASE_PASSAGE,
      typedText: BASE_PASSAGE,
      elapsedSeconds: 20
    });

    expect(result.backspaceLocked).toBe(true);
    expect(result.showRrbDisclaimer).toBe(true);
    expect(result.rrbDisclaimerText).toBe(RRB_DISCLAIMER_TEXT);
    expect(result.maxAllowedErrorPercent).toBe(5);
  });

  it("normalizes Devanagari NFC/NFD strings before scoring", () => {
    const nfc = "भारत एक महान देश है।".normalize("NFC");
    const nfd = "भारत एक महान देश है।".normalize("NFD");

    const result = evaluateExamAttempt({
      presetId: "ssc-chsl-ldc",
      language: "hi",
      category: "UR",
      referenceText: nfc,
      typedText: nfd,
      elapsedSeconds: 10
    });

    expect(result.totalMistakes).toBe(0);
    expect(result.errorPercentage).toBe(0);
  });

  it("aligns a 400-word passage fast with zero cascading error", () => {
    const words = Array.from({ length: 400 }, (_, i) => `alpha${i}`);
    const typed = [...words.slice(0, 200), ...words.slice(201)]; // omit 1 word in middle

    const start = performance.now();
    const result = evaluateExamAttempt({
      presetId: "ssc-chsl-deo",
      category: "UR",
      referenceText: words.join(" "),
      typedText: typed.join(" "),
      elapsedSeconds: 900
    });
    const elapsedMs = performance.now() - start;

    expect(result.fullMistakes).toBe(1);
    expect(result.halfMistakes).toBe(0);
    expect(elapsedMs).toBeLessThan(500);
  });
});
