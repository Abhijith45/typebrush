import { afterEach, describe, expect, it, vi } from "vitest";

describe("GA4 analytics helper", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllGlobals();
    delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  });

  it("is a safe no-op when measurement ID or gtag is missing", async () => {
    const ga = await import("@/lib/analytics/ga");
    expect(() => ga.trackPageView("/typing-test")).not.toThrow();
    expect(() =>
      ga.trackExamTestComplete({
        preset: "ssc-chsl-ldc",
        language: "en",
        layout: "qwerty",
        passed: true,
        backspaceLocked: false
      })
    ).not.toThrow();
  });

  it("dispatches expected GA4 event payloads when configured", async () => {
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "G-TEST123456";
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });

    const ga = await import("@/lib/analytics/ga");
    ga.trackPageView("/exam");
    ga.trackExamTestStart({ preset: "ssc-cgl-dest" });
    ga.trackExamTestComplete({
      preset: "rrb-ntpc",
      language: "en",
      layout: "qwerty",
      passed: 1,
      backspaceLocked: 1
    });
    ga.trackHindiLayoutSelected("remington-gail");
    ga.trackScorecardPdfDownloaded({ preset: "ssc-chsl-ldc" });
    ga.trackExamPassInterestClick("post-test-card");

    expect(gtag).toHaveBeenCalledWith("config", "G-TEST123456", { page_path: "/exam" });
    expect(gtag).toHaveBeenCalledWith("event", "exam_test_start", { preset: "ssc-cgl-dest" });
    expect(gtag).toHaveBeenCalledWith("event", "exam_test_complete", {
      preset: "rrb-ntpc",
      language: "en",
      layout: "qwerty",
      passed: true,
      backspace_locked: true
    });
    expect(gtag).toHaveBeenCalledWith("event", "hindi_layout_selected", {
      layout: "remington-gail"
    });
    expect(gtag).toHaveBeenCalledWith("event", "scorecard_pdf_downloaded", {
      preset: "ssc-chsl-ldc"
    });
    expect(gtag).toHaveBeenCalledWith("event", "exam_pass_interest_click", {
      source: "post-test-card"
    });
  });
});
