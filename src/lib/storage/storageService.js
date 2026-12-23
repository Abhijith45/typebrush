import { localStorageService } from "./localStorageService";
import { indexedDbService } from "./indexedDbService";
import { storageHealth } from "./storageHealth";
import { storageMigration } from "./storageMigration";
import {
  THEME_KEY,
  GOALS_KEY,
  LAST_TIMER_KEY,
  LAST_MODE_KEY,
  STORES,
  FALLBACK_KEYS
} from "./storageConstants";

/**
 * Consolidated Storage Coordinator for TypeBrush.
 * Orchestrates IndexedDB access, local preferences, legacy migrations, and fallback routines.
 */

/**
 * Internal helper to read records from active store.
 */
async function dbGetAll(storeName) {
  const isOk = await storageHealth.checkLiveness();
  if (!isOk) {
    const fallbackKey = FALLBACK_KEYS[storeName];
    return localStorageService.getItem(fallbackKey, []);
  }
  try {
    return await indexedDbService.getAll(storeName);
  } catch (err) {
    console.warn(`IndexedDB read failed for ${storeName}, using LocalStorage fallback:`, err);
    const fallbackKey = FALLBACK_KEYS[storeName];
    return localStorageService.getItem(fallbackKey, []);
  }
}

function upsertFallbackRecord(storeName, data) {
  const fallbackKey = FALLBACK_KEYS[storeName];
  const current = localStorageService.getItem(fallbackKey, []);

  let matchKey = "id";
  if (storeName === STORES.PROGRESS_TRACKING) matchKey = "programId";
  else if (storeName === STORES.BIGRAM_STATS) matchKey = "pair";

  const idx = current.findIndex((item) => item && item[matchKey] === data[matchKey]);
  if (idx > -1) current[idx] = data;
  else current.push(data);

  localStorageService.setItem(fallbackKey, current);
}

/**
 * Internal helper to save a record into active store.
 */
async function dbPut(storeName, data) {
  const isOk = await storageHealth.checkLiveness();
  if (!isOk) {
    upsertFallbackRecord(storeName, data);
    return;
  }
  try {
    await indexedDbService.put(storeName, data);
  } catch (err) {
    console.warn(`IndexedDB write failed for ${storeName}, saving to fallback:`, err);
    upsertFallbackRecord(storeName, data);
  }
}

/**
 * Internal helper to clear an object store.
 */
async function dbClear(storeName) {
  const isOk = await storageHealth.checkLiveness();
  if (!isOk) {
    const fallbackKey = FALLBACK_KEYS[storeName];
    localStorageService.removeItem(fallbackKey);
    return;
  }
  try {
    await indexedDbService.clear(storeName);
  } catch (err) {
    console.warn(`IndexedDB clear failed for ${storeName}:`, err);
    const fallbackKey = FALLBACK_KEYS[storeName];
    localStorageService.removeItem(fallbackKey);
  }
}

let syncListener = null;

function notifySync(mutation, skipSync) {
  if (skipSync || typeof syncListener !== "function") return;
  try {
    syncListener(mutation);
  } catch (err) {
    console.warn("TypeBrush Storage: sync listener error:", err);
  }
}

export const storageService = {
  /**
   * Optional hook used by V2.1 AuthProvider to push local mutations to Supabase.
   * Passing null disconnects sync (guest/offline mode).
   */
  setSyncListener(fn) {
    syncListener = typeof fn === "function" ? fn : null;
  },
  /**
   * Probes active database health. Delegates to storageHealth module.
   */
  async healthCheck() {
    return await storageHealth.check();
  },

  /**
   * Migrate legacy V1 LocalStorage keys into IndexedDB object stores.
   * Delegates to storageMigration module.
   */
  async migrateLegacyData() {
    await storageMigration.run(dbPut);
  },

          // Typing results store
  async saveTypingResult(result, { skipSync = false } = {}) {
    const id = result.id || `test-${result.timestamp || Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const record = { ...result, id };
    await dbPut(STORES.TYPING_RESULTS, record);
    notifySync({ type: "typing_result", record }, skipSync);
    return id;
  },

  async getTypingHistory() {
    const results = await dbGetAll(STORES.TYPING_RESULTS);
    // Sort chronological ascending
    return results.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
  },

  async clearTypingHistory() {
    await dbClear(STORES.TYPING_RESULTS);
  },

          // Gym sessions store
  async saveGymSession(session, { skipSync = false } = {}) {
    const id = session.id || `prac-${session.timestamp || Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const record = { ...session, id };
    await dbPut(STORES.GYM_SESSIONS, record);
    notifySync({ type: "gym_session", record }, skipSync);
    return id;
  },

  async getGymSessionHistory() {
    return await dbGetAll(STORES.GYM_SESSIONS);
  },

  async clearGymSessionHistory() {
    await dbClear(STORES.GYM_SESSIONS);
  },

          // Progress tracking store
  async saveGymProgress(programId, levelNumber, { skipSync = false } = {}) {
    await dbPut(STORES.PROGRESS_TRACKING, { programId, level: levelNumber });
    notifySync({ type: "gym_progress", programId, level: levelNumber }, skipSync);
  },

  async getGymProgress() {
    const records = await dbGetAll(STORES.PROGRESS_TRACKING);
    const progressMap = {};
    records.forEach((rec) => {
      progressMap[rec.programId] = rec.level;
    });
    return progressMap;
  },

          // Exam attempts store (V2)
  async saveExamAttempt(attempt, { skipSync = false } = {}) {
    const timestamp = attempt.timestamp || Date.now();
    const id = attempt.id || `exam-${timestamp}-${Math.random().toString(36).slice(2, 9)}`;
    const record = { ...attempt, id, timestamp };
    await dbPut(STORES.EXAM_ATTEMPTS, record);
    notifySync({ type: "exam_attempt", record }, skipSync);
    return id;
  },

  /**
   * @param {{ examPreset?: string | null }} [options]
   */
  async getExamAttempts({ examPreset = null } = {}) {
    const attempts = await dbGetAll(STORES.EXAM_ATTEMPTS);
    const filtered = examPreset
      ? attempts.filter((item) => item && item.examPreset === examPreset)
      : attempts;
    // Sort chronological ascending
    return filtered.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
  },

  async clearExamAttempts() {
    await dbClear(STORES.EXAM_ATTEMPTS);
  },

          // Bigram stats store (V2)
  async upsertBigramStat({ pair, latencyMs = 0, isError = false }) {
    if (!pair) return null;
    const allStats = await dbGetAll(STORES.BIGRAM_STATS);
    const existing = allStats.find((item) => item && item.pair === pair) || {
      pair,
      attempts: 0,
      errors: 0,
      totalLatencyMs: 0,
      avgLatencyMs: 0,
      updatedAt: 0
    };

    const attempts = (existing.attempts || 0) + 1;
    const errors = (existing.errors || 0) + (isError ? 1 : 0);
    const totalLatencyMs = (existing.totalLatencyMs || 0) + Math.max(0, latencyMs);
    const updated = {
      pair,
      attempts,
      errors,
      totalLatencyMs,
      avgLatencyMs: Math.round(totalLatencyMs / attempts),
      updatedAt: Date.now()
    };

    await dbPut(STORES.BIGRAM_STATS, updated);
    notifySync({ type: "bigram_stat", record: updated }, false);
    return updated;
  },

  async putRawBigramStat(stat) {
    if (!stat || !stat.pair) return;
    await dbPut(STORES.BIGRAM_STATS, stat);
  },

  async getBigramStats() {
    return await dbGetAll(STORES.BIGRAM_STATS);
  },

  async clearBigramStats() {
    await dbClear(STORES.BIGRAM_STATS);
  },

          // Lightweight LocalStorage preferences
  saveGoals(goals, { skipSync = false } = {}) {
    localStorageService.setItem(GOALS_KEY, goals);
    notifySync({ type: "preferences" }, skipSync);
  },

  getGoals() {
    return localStorageService.getItem(GOALS_KEY, { targetWpm: 60, targetAccuracy: 95 });
  },

  saveTheme(theme, { skipSync = false } = {}) {
    localStorageService.setItem(THEME_KEY, theme);
    notifySync({ type: "preferences" }, skipSync);
  },

  getTheme() {
    return localStorageService.getItem(THEME_KEY, "dark");
  },

  saveLastTimer(seconds, { skipSync = false } = {}) {
    localStorageService.setItem(LAST_TIMER_KEY, seconds);
    notifySync({ type: "preferences" }, skipSync);
  },

  getLastTimer() {
    return localStorageService.getItem(LAST_TIMER_KEY, 60);
  },

  saveLastMode(mode, { skipSync = false } = {}) {
    localStorageService.setItem(LAST_MODE_KEY, mode);
    notifySync({ type: "preferences" }, skipSync);
  },

  getLastMode() {
    return localStorageService.getItem(LAST_MODE_KEY, "time");
  },

          // Backup export / import
  /**
   * Export all user data as a JSON string (for backups).
   */
  async exportData() {
    try {
      const typingResults = await dbGetAll(STORES.TYPING_RESULTS);
      const gymSessions = await dbGetAll(STORES.GYM_SESSIONS);
      const progressRecords = await dbGetAll(STORES.PROGRESS_TRACKING);
      const examAttempts = await dbGetAll(STORES.EXAM_ATTEMPTS);
      const bigramStats = await dbGetAll(STORES.BIGRAM_STATS);
      
      const goals = this.getGoals();
      const theme = this.getTheme();
      const lastTimer = this.getLastTimer();
      const lastMode = this.getLastMode();

      const backupObj = {
        version: 2,
        exportedAt: Date.now(),
        data: {
          typingResults,
          gymSessions,
          progressRecords,
          examAttempts,
          bigramStats,
          preferences: {
            goals,
            theme,
            lastTimer,
            lastMode
          }
        }
      };
      return JSON.stringify(backupObj);
    } catch (err) {
      console.error("TypeBrush Storage: Export failed:", err);
      throw new Error("Failed to compile user data backup.");
    }
  },

  /**
   * Import all user data from a JSON string (restores backups).
   */
  async importData(jsonString) {
    if (!jsonString) return false;
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || (parsed.version !== 1 && parsed.version !== 2) || !parsed.data) {
        throw new Error("Invalid backup data format.");
      }

      const {
        typingResults,
        gymSessions,
        progressRecords,
        examAttempts,
        bigramStats,
        preferences
      } = parsed.data;

      // 1. Restore Preferences
      if (preferences) {
        if (preferences.goals) this.saveGoals(preferences.goals);
        if (preferences.theme) this.saveTheme(preferences.theme);
        if (preferences.lastTimer) this.saveLastTimer(preferences.lastTimer);
        if (preferences.lastMode) this.saveLastMode(preferences.lastMode);
      }

      // 2. Restore typing results to IndexedDB
      if (Array.isArray(typingResults)) {
        await dbClear(STORES.TYPING_RESULTS);
        for (const item of typingResults) {
          if (item && item.id) {
            await dbPut(STORES.TYPING_RESULTS, item);
          }
        }
      }

      // 3. Restore gym sessions
      if (Array.isArray(gymSessions)) {
        await dbClear(STORES.GYM_SESSIONS);
        for (const item of gymSessions) {
          if (item && item.id) {
            await dbPut(STORES.GYM_SESSIONS, item);
          }
        }
      }

      // 4. Restore gym progress
      if (Array.isArray(progressRecords)) {
        await dbClear(STORES.PROGRESS_TRACKING);
        for (const item of progressRecords) {
          if (item && item.programId) {
            await dbPut(STORES.PROGRESS_TRACKING, item);
          }
        }
      }

      // 5. Restore exam attempts (V2)
      if (Array.isArray(examAttempts)) {
        await dbClear(STORES.EXAM_ATTEMPTS);
        for (const item of examAttempts) {
          if (item && item.id) {
            await dbPut(STORES.EXAM_ATTEMPTS, item);
          }
        }
      }

      // 6. Restore bigram stats (V2)
      if (Array.isArray(bigramStats)) {
        await dbClear(STORES.BIGRAM_STATS);
        for (const item of bigramStats) {
          if (item && item.pair) {
            await dbPut(STORES.BIGRAM_STATS, item);
          }
        }
      }
      return true;
    } catch (err) {
      console.error("TypeBrush Storage: Import failed:", err);
      throw new Error("Failed to restore user data backup: " + err.message);
    }
  }
};
