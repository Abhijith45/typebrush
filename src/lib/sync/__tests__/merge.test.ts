import { describe, expect, it } from "vitest";
import { mergeBigramStats, mergeById, mergeProgress } from "../merge";

describe("mergeById", () => {
  it("merges guest local and remote records without duplicates and sorts ascending", () => {
    const local = [
      { id: "exam-1", timestamp: 200, grossWpm: 34 },
      { id: "exam-2", timestamp: 300, grossWpm: 38 }
    ];
    const remote = [
      { id: "exam-0", timestamp: 100, grossWpm: 30 },
      { id: "exam-1", timestamp: 200, grossWpm: 34 }
    ];

    const res = mergeById(local, remote);
    expect(res.merged.map((x) => x.id)).toEqual(["exam-0", "exam-1", "exam-2"]);
    expect(res.toPush.map((x) => x.id)).toEqual(["exam-2"]);
    expect(res.toSaveLocal.map((x) => x.id)).toEqual(["exam-0"]);
  });

  it("handles empty local or empty remote bootstrap cleanly", () => {
    const items = [{ id: "test-1", timestamp: 10 }];
    expect(mergeById([], items).toSaveLocal).toHaveLength(1);
    expect(mergeById(items, []).toPush).toHaveLength(1);
  });
});

describe("mergeProgress", () => {
  it("keeps the highest level per programId across devices", () => {
    const local = [
      { programId: "home-row", level: 4 },
      { programId: "numbers", level: 2 }
    ];
    const remote = [
      { programId: "home-row", level: 2 },
      { programId: "numbers", level: 5 },
      { programId: "symbols", level: 3 }
    ];

    const res = mergeProgress(local, remote);
    const byId = Object.fromEntries(res.merged.map((x) => [x.programId, x.level]));
    expect(byId).toEqual({ "home-row": 4, numbers: 5, symbols: 3 });
    expect(res.toPush.map((x) => x.programId)).toEqual(["home-row"]);
    expect(res.toSaveLocal.map((x) => x.programId).sort()).toEqual(["numbers", "symbols"]);
  });
});

describe("mergeBigramStats", () => {
  it("uses last-write-wins based on updatedAt timestamp", () => {
    const local = [
      { pair: "th", attempts: 10, errors: 1, totalLatencyMs: 1200, avgLatencyMs: 120, updatedAt: 500 },
      { pair: "he", attempts: 5, errors: 0, totalLatencyMs: 400, avgLatencyMs: 80, updatedAt: 100 }
    ];
    const remote = [
      { pair: "th", attempts: 8, errors: 2, totalLatencyMs: 1100, avgLatencyMs: 138, updatedAt: 300 },
      { pair: "he", attempts: 9, errors: 1, totalLatencyMs: 750, avgLatencyMs: 83, updatedAt: 800 },
      { pair: "in", attempts: 4, errors: 0, totalLatencyMs: 360, avgLatencyMs: 90, updatedAt: 200 }
    ];

    const res = mergeBigramStats(local, remote);
    expect(res.toPush.map((x) => x.pair)).toEqual(["th"]);
    expect(res.toSaveLocal.map((x) => x.pair).sort()).toEqual(["he", "in"]);
    expect(res.merged.find((x) => x.pair === "th")?.updatedAt).toBe(500);
    expect(res.merged.find((x) => x.pair === "he")?.updatedAt).toBe(800);
  });
});
