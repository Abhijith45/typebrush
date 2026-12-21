import { afterEach, describe, expect, it, vi } from "vitest";
import { DB_NAME, DB_VERSION, FALLBACK_KEYS, STORES } from "@/lib/storage/storageConstants";
import { ensureSchema } from "@/lib/storage/indexedDbService";

function createMockDb(initialStores: string[] = []) {
  const storeSet = new Set(initialStores);
  const created: Array<{ name: string; options?: unknown }> = [];
  const deleted: string[] = [];

  return {
    storeSet,
    created,
    deleted,
    objectStoreNames: {
      contains: (name: string) => storeSet.has(name)
    },
    createObjectStore: (name: string, options?: unknown) => {
      storeSet.add(name);
      created.push({ name, options });
      return {};
    },
    deleteObjectStore: (name: string) => {
      storeSet.delete(name);
      deleted.push(name);
    }
  };
}

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    setItem: (key: string, value: string) => {
      map.set(key, String(value));
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
    clear: () => map.clear()
  };
}

describe("TypeBrushDB v2 schema & storage fallback", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllGlobals();
  });

  it("upgrades DB_VERSION to 2 non-destructively without dropping any V1 store", () => {
    expect(DB_NAME).toBe("TypeBrushDB");
    expect(DB_VERSION).toBe(2);

    const v1Stores = [
      STORES.TYPING_RESULTS,
      STORES.GYM_SESSIONS,
      STORES.PROGRESS_TRACKING,
      STORES.WEAK_KEY_ANALYSIS,
      STORES.USER_ACHIEVEMENTS,
      STORES.SCORECARDS,
      STORES.FUTURE_AI_CACHE
    ];
    const db = createMockDb(v1Stores);

    ensureSchema(db);

    expect(db.deleted).toEqual([]);
    expect(db.created.map((c) => c.name)).toEqual([
      STORES.EXAM_ATTEMPTS,
      STORES.BIGRAM_STATS
    ]);
    expect(db.storeSet.has(STORES.EXAM_ATTEMPTS)).toBe(true);
    expect(db.storeSet.has(STORES.BIGRAM_STATS)).toBe(true);
    expect(FALLBACK_KEYS[STORES.EXAM_ATTEMPTS]).toBe("typebrush:backup:exam_attempts");
    expect(FALLBACK_KEYS[STORES.BIGRAM_STATS]).toBe("typebrush:backup:bigram_stats");
  });

  it("saves exam_attempts, upserts bigram_stats, and restores v1/v2 backups via LocalStorage fallback", async () => {
    const localStorage = createMemoryStorage();
    vi.stubGlobal("window", { localStorage });

    const { storageService } = await import("@/lib/storage/storageService");

    // Save two exam attempts across presets
    await storageService.saveExamAttempt({
      id: "exam-1",
      timestamp: 1000,
      examPreset: "ssc-chsl-ldc",
      language: "en",
      layout: "qwerty",
      category: "UR",
      durationSec: 600,
      keyDepressions: 1800,
      grossWPM: 36,
      netWPM: 34,
      fullMistakes: 2,
      halfMistakes: 0,
      errorPercent: 4.5,
      backspaceCount: 5,
      backspaceLocked: false,
      passed: true
    });
    await storageService.saveExamAttempt({
      id: "exam-2",
      timestamp: 2000,
      examPreset: "rrb-ntpc",
      language: "en",
      layout: "qwerty",
      category: "UR",
      durationSec: 600,
      keyDepressions: 1550,
      grossWPM: 31,
      netWPM: 30,
      fullMistakes: 1,
      halfMistakes: 1,
      errorPercent: 3.2,
      backspaceCount: 0,
      backspaceLocked: true,
      passed: true
    });

    const allAttempts = await storageService.getExamAttempts();
    expect(allAttempts).toHaveLength(2);
    const chslOnly = await storageService.getExamAttempts({ examPreset: "ssc-chsl-ldc" });
    expect(chslOnly).toHaveLength(1);
    expect(chslOnly[0].id).toBe("exam-1");

    // Upsert bigram stats cumulatively
    await storageService.upsertBigramStat({ pair: "th", latencyMs: 120, isError: false });
    const updated = await storageService.upsertBigramStat({
      pair: "th",
      latencyMs: 180,
      isError: true
    });
    expect(updated).not.toBeNull();
    expect(updated!.attempts).toBe(2);
    expect(updated!.errors).toBe(1);
    expect(updated!.avgLatencyMs).toBe(150);

    const stats = await storageService.getBigramStats();
    expect(stats).toHaveLength(1);

    // Export v2 backup and re-import cleanly
    const backupV2 = await storageService.exportData();
    const parsedV2 = JSON.parse(backupV2);
    expect(parsedV2.version).toBe(2);
    expect(parsedV2.data.examAttempts).toHaveLength(2);
    expect(parsedV2.data.bigramStats).toHaveLength(1);

    await storageService.clearExamAttempts();
    expect(await storageService.getExamAttempts()).toHaveLength(0);

    await storageService.importData(backupV2);
    expect(await storageService.getExamAttempts()).toHaveLength(2);

    // Backward-compatible v1 backup import
    const backupV1 = JSON.stringify({
      version: 1,
      exportedAt: 1000,
      data: {
        typingResults: [{ id: "legacy-1", timestamp: 500, wpm: 45 }],
        gymSessions: [],
        progressRecords: []
      }
    });
    await expect(storageService.importData(backupV1)).resolves.toBe(true);
    const history = await storageService.getTypingHistory();
    expect(history).toHaveLength(1);
    expect(history[0].id).toBe("legacy-1");
  });
});
