import { getSupabaseClient } from "./supabaseClient";
import {
  mergeBigramStats,
  mergeById,
  mergeProgress,
  type BigramStatRecord,
  type ProgressRecord,
  type TimestampedRecord
} from "./merge";
import { storageService } from "@/lib/storage/storageService";
import { localStorageService } from "@/lib/storage/localStorageService";

export const LAST_SYNC_AT_KEY = "typebrush:last-sync-at:v1";
export const SYNC_DIRTY_KEY = "typebrush:sync-dirty:v1";

export type SyncMutation =
  | { type: "typing_result"; record: TimestampedRecord }
  | { type: "exam_attempt"; record: TimestampedRecord }
  | { type: "gym_session"; record: TimestampedRecord }
  | { type: "gym_progress"; programId: string; level: number }
  | { type: "bigram_stat"; record: BigramStatRecord }
  | { type: "preferences" };

const STRIPPED_TEXT_KEYS = new Set([
  "typedText",
  "rawTypedText",
  "referenceText",
  "passageText",
  "inputText",
  "text"
]);

/**
 * Strip any raw typed text or passage strings before sending payloads to Supabase.
 * Only numeric metrics, timestamps, IDs, and settings leave the device.
 */
function sanitizePayload<T extends Record<string, unknown>>(record: T): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record || {})) {
    if (STRIPPED_TEXT_KEYS.has(key)) continue;
    clean[key] = value;
  }
  return clean;
}

export function getLastSyncedAt(): number | null {
  const val = localStorageService.getItem(LAST_SYNC_AT_KEY, null);
  return typeof val === "number" && Number.isFinite(val) ? val : null;
}

function setLastSyncedAt(ts: number): void {
  localStorageService.setItem(LAST_SYNC_AT_KEY, ts);
  localStorageService.removeItem(SYNC_DIRTY_KEY);
}

function markSyncDirty(): void {
  localStorageService.setItem(SYNC_DIRTY_KEY, true);
}

async function upsertInChunks(
  table: string,
  rows: Record<string, unknown>[],
  onConflict: string
): Promise<void> {
  const client = getSupabaseClient();
  if (!client || rows.length === 0) return;

  const CHUNK_SIZE = 100;
  for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
    const chunk = rows.slice(i, i + CHUNK_SIZE);
    const { error } = await client.from(table).upsert(chunk, { onConflict });
    if (error) throw error;
  }
}

export async function pushMutation(userId: string, mutation: SyncMutation): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client || !userId) return false;

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    markSyncDirty();
    return false;
  }

  try {
    switch (mutation.type) {
      case "typing_result": {
        const clean = sanitizePayload(mutation.record);
        const { error } = await client.from("typing_results").upsert(
          {
            user_id: userId,
            id: mutation.record.id,
            timestamp: mutation.record.timestamp || Date.now(),
            payload: clean
          },
          { onConflict: "user_id,id" }
        );
        if (error) throw error;
        break;
      }
      case "exam_attempt": {
        const clean = sanitizePayload(mutation.record);
        const { error } = await client.from("exam_attempts").upsert(
          {
            user_id: userId,
            id: mutation.record.id,
            exam_preset: (mutation.record.examPreset as string) || null,
            timestamp: mutation.record.timestamp || Date.now(),
            payload: clean
          },
          { onConflict: "user_id,id" }
        );
        if (error) throw error;
        break;
      }
      case "gym_session": {
        const clean = sanitizePayload(mutation.record);
        const { error } = await client.from("gym_sessions").upsert(
          {
            user_id: userId,
            id: mutation.record.id,
            timestamp: mutation.record.timestamp || Date.now(),
            payload: clean
          },
          { onConflict: "user_id,id" }
        );
        if (error) throw error;
        break;
      }
      case "gym_progress": {
        const { error } = await client.from("progress_tracking").upsert(
          {
            user_id: userId,
            program_id: mutation.programId,
            level: mutation.level
          },
          { onConflict: "user_id,program_id" }
        );
        if (error) throw error;
        break;
      }
      case "bigram_stat": {
        const { error } = await client.from("bigram_stats").upsert(
          {
            user_id: userId,
            pair: mutation.record.pair,
            attempts: mutation.record.attempts || 0,
            errors: mutation.record.errors || 0,
            total_latency_ms: mutation.record.totalLatencyMs || 0,
            avg_latency_ms: mutation.record.avgLatencyMs || 0,
            updated_at: mutation.record.updatedAt || Date.now()
          },
          { onConflict: "user_id,pair" }
        );
        if (error) throw error;
        break;
      }
      case "preferences": {
        const { error } = await client.from("user_preferences").upsert(
          {
            user_id: userId,
            goals: storageService.getGoals(),
            theme: storageService.getTheme(),
            last_timer: storageService.getLastTimer(),
            last_mode: storageService.getLastMode()
          },
          { onConflict: "user_id" }
        );
        if (error) throw error;
        break;
      }
    }

    setLastSyncedAt(Date.now());
    return true;
  } catch (err) {
    console.warn("TypeBrush Sync: background push failed, marked dirty:", err);
    markSyncDirty();
    return false;
  }
}

export async function pullAndMergeAll(userId: string): Promise<{
  syncedAt: number;
  pushedCount: number;
  pulledCount: number;
}> {
  const client = getSupabaseClient();
  if (!client || !userId) {
    throw new Error("Supabase sync is not available.");
  }

  // 1. Fetch remote rows in parallel (RLS automatically scopes to auth.uid())
  const [trRes, eaRes, gsRes, ptRes, bsRes, prefRes] = await Promise.all([
    client.from("typing_results").select("id,timestamp,payload").eq("user_id", userId),
    client.from("exam_attempts").select("id,exam_preset,timestamp,payload").eq("user_id", userId),
    client.from("gym_sessions").select("id,timestamp,payload").eq("user_id", userId),
    client.from("progress_tracking").select("program_id,level").eq("user_id", userId),
    client
      .from("bigram_stats")
      .select("pair,attempts,errors,total_latency_ms,avg_latency_ms,updated_at")
      .eq("user_id", userId),
    client.from("user_preferences").select("goals,theme,last_timer,last_mode").eq("user_id", userId).maybeSingle()
  ]);

  if (trRes.error) throw trRes.error;
  if (eaRes.error) throw eaRes.error;
  if (gsRes.error) throw gsRes.error;
  if (ptRes.error) throw ptRes.error;
  if (bsRes.error) throw bsRes.error;
  if (prefRes.error) throw prefRes.error;

  // 2. Read local TypeBrushDB v2 stores in parallel
  const [localTR, localEA, localGS, localProgressMap, localBS] = await Promise.all([
    storageService.getTypingHistory(),
    storageService.getExamAttempts(),
    storageService.getGymSessionHistory(),
    storageService.getGymProgress(),
    storageService.getBigramStats()
  ]);

  const localProgress: ProgressRecord[] = Object.entries(localProgressMap || {}).map(
    ([programId, level]) => ({ programId, level: Number(level) || 0 })
  );

  // 3. Map remote rows back into local JS shapes
  const remoteTR: TimestampedRecord[] = (trRes.data || []).map((row) => ({
    ...(row.payload as Record<string, unknown>),
    id: row.id,
    timestamp: Number(row.timestamp) || 0
  }));
  const remoteEA: TimestampedRecord[] = (eaRes.data || []).map((row) => ({
    ...(row.payload as Record<string, unknown>),
    id: row.id,
    examPreset: row.exam_preset ?? (row.payload as Record<string, unknown>)?.examPreset,
    timestamp: Number(row.timestamp) || 0
  }));
  const remoteGS: TimestampedRecord[] = (gsRes.data || []).map((row) => ({
    ...(row.payload as Record<string, unknown>),
    id: row.id,
    timestamp: Number(row.timestamp) || 0
  }));
  const remoteProgress: ProgressRecord[] = (ptRes.data || []).map((row) => ({
    programId: row.program_id,
    level: Number(row.level) || 0
  }));
  const remoteBS: BigramStatRecord[] = (bsRes.data || []).map((row) => ({
    pair: row.pair,
    attempts: Number(row.attempts) || 0,
    errors: Number(row.errors) || 0,
    totalLatencyMs: Number(row.total_latency_ms) || 0,
    avgLatencyMs: Number(row.avg_latency_ms) || 0,
    updatedAt: Number(row.updated_at) || 0
  }));

  // 4. Pure deterministic merges
  const mergedTR = mergeById(localTR as TimestampedRecord[], remoteTR);
  const mergedEA = mergeById(localEA as TimestampedRecord[], remoteEA);
  const mergedGS = mergeById(localGS as TimestampedRecord[], remoteGS);
  const mergedPT = mergeProgress(localProgress, remoteProgress);
  const mergedBS = mergeBigramStats(localBS as BigramStatRecord[], remoteBS);

  // 5. Save missing remote records locally (with sync hook suppressed)
  for (const item of mergedTR.toSaveLocal) {
    await storageService.saveTypingResult(item, { skipSync: true });
  }
  for (const item of mergedEA.toSaveLocal) {
    await storageService.saveExamAttempt(item, { skipSync: true });
  }
  for (const item of mergedGS.toSaveLocal) {
    await storageService.saveGymSession(item, { skipSync: true });
  }
  for (const item of mergedPT.toSaveLocal) {
    await storageService.saveGymProgress(item.programId, item.level, { skipSync: true });
  }
  for (const item of mergedBS.toSaveLocal) {
    await storageService.putRawBigramStat(item);
  }

  // 6. Push missing/newer local records to Supabase (sanitized: no raw text)
  await Promise.all([
    upsertInChunks(
      "typing_results",
      mergedTR.toPush.map((item) => ({
        user_id: userId,
        id: item.id,
        timestamp: item.timestamp || 0,
        payload: sanitizePayload(item)
      })),
      "user_id,id"
    ),
    upsertInChunks(
      "exam_attempts",
      mergedEA.toPush.map((item) => ({
        user_id: userId,
        id: item.id,
        exam_preset: (item.examPreset as string) || null,
        timestamp: item.timestamp || 0,
        payload: sanitizePayload(item)
      })),
      "user_id,id"
    ),
    upsertInChunks(
      "gym_sessions",
      mergedGS.toPush.map((item) => ({
        user_id: userId,
        id: item.id,
        timestamp: item.timestamp || 0,
        payload: sanitizePayload(item)
      })),
      "user_id,id"
    ),
    upsertInChunks(
      "progress_tracking",
      mergedPT.toPush.map((item) => ({
        user_id: userId,
        program_id: item.programId,
        level: item.level
      })),
      "user_id,program_id"
    ),
    upsertInChunks(
      "bigram_stats",
      mergedBS.toPush.map((item) => ({
        user_id: userId,
        pair: item.pair,
        attempts: item.attempts || 0,
        errors: item.errors || 0,
        total_latency_ms: item.totalLatencyMs || 0,
        avg_latency_ms: item.avgLatencyMs || 0,
        updated_at: item.updatedAt || 0
      })),
      "user_id,pair"
    )
  ]);

  // 7. Bootstrap or apply remote preferences
  if (prefRes.data) {
    if (prefRes.data.goals) storageService.saveGoals(prefRes.data.goals, { skipSync: true });
    if (prefRes.data.theme) storageService.saveTheme(prefRes.data.theme, { skipSync: true });
    if (prefRes.data.last_timer) storageService.saveLastTimer(prefRes.data.last_timer, { skipSync: true });
    if (prefRes.data.last_mode) storageService.saveLastMode(prefRes.data.last_mode, { skipSync: true });
  } else {
    await pushMutation(userId, { type: "preferences" });
  }

  const syncedAt = Date.now();
  setLastSyncedAt(syncedAt);

  return {
    syncedAt,
    pushedCount:
      mergedTR.toPush.length +
      mergedEA.toPush.length +
      mergedGS.toPush.length +
      mergedPT.toPush.length +
      mergedBS.toPush.length,
    pulledCount:
      mergedTR.toSaveLocal.length +
      mergedEA.toSaveLocal.length +
      mergedGS.toSaveLocal.length +
      mergedPT.toSaveLocal.length +
      mergedBS.toSaveLocal.length
  };
}

/**
 * Deletes all RLS-scoped cloud records belonging to the signed-in user.
 * Does not touch local TypeBrushDB or delete the Supabase Auth user record.
 */
export async function deleteAllCloudData(userId: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || !userId) return;

  const tables = [
    "typing_results",
    "exam_attempts",
    "gym_sessions",
    "progress_tracking",
    "bigram_stats",
    "user_preferences"
  ];

  const results = await Promise.all(
    tables.map((table) => client.from(table).delete().eq("user_id", userId))
  );

  for (const res of results) {
    if (res.error) throw res.error;
  }

  localStorageService.removeItem(LAST_SYNC_AT_KEY);
  localStorageService.removeItem(SYNC_DIRTY_KEY);
}
