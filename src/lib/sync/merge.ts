export interface TimestampedRecord {
  id: string;
  timestamp?: number;
  [key: string]: unknown;
}

export interface ProgressRecord {
  programId: string;
  level: number;
}

export interface BigramStatRecord {
  pair: string;
  attempts: number;
  errors: number;
  totalLatencyMs: number;
  avgLatencyMs: number;
  updatedAt: number;
}

export interface MergeResult<T> {
  merged: T[];
  toPush: T[];
  toSaveLocal: T[];
}

/**
 * Union append-only records by `id`, sorted chronologically ascending.
 * Existing records with the same `id` are never duplicated.
 */
export function mergeById<T extends TimestampedRecord>(
  local: T[] = [],
  remote: T[] = []
): MergeResult<T> {
  const localMap = new Map<string, T>();
  for (const item of local) {
    if (item && item.id) localMap.set(item.id, item);
  }

  const remoteMap = new Map<string, T>();
  for (const item of remote) {
    if (item && item.id) remoteMap.set(item.id, item);
  }

  const allMap = new Map<string, T>();
  const toPush: T[] = [];
  const toSaveLocal: T[] = [];

  for (const [id, item] of localMap) {
    allMap.set(id, item);
    if (!remoteMap.has(id)) {
      toPush.push(item);
    }
  }

  for (const [id, item] of remoteMap) {
    if (!localMap.has(id)) {
      allMap.set(id, item);
      toSaveLocal.push(item);
    }
  }

  const merged = Array.from(allMap.values()).sort(
    (a, b) => (a.timestamp || 0) - (b.timestamp || 0)
  );

  return { merged, toPush, toSaveLocal };
}

/**
 * Merge gym progress per `programId`, always keeping the higher `level`.
 */
export function mergeProgress(
  local: ProgressRecord[] = [],
  remote: ProgressRecord[] = []
): MergeResult<ProgressRecord> {
  const localMap = new Map<string, number>();
  for (const item of local) {
    if (item && item.programId) {
      localMap.set(item.programId, Number(item.level) || 0);
    }
  }

  const remoteMap = new Map<string, number>();
  for (const item of remote) {
    if (item && item.programId) {
      remoteMap.set(item.programId, Number(item.level) || 0);
    }
  }

  const allIds = new Set([...localMap.keys(), ...remoteMap.keys()]);
  const merged: ProgressRecord[] = [];
  const toPush: ProgressRecord[] = [];
  const toSaveLocal: ProgressRecord[] = [];

  for (const programId of allIds) {
    const l = localMap.get(programId);
    const r = remoteMap.get(programId);
    const best = Math.max(l ?? 0, r ?? 0);
    const record: ProgressRecord = { programId, level: best };
    merged.push(record);

    if (r === undefined || (l !== undefined && l > r)) {
      toPush.push(record);
    }
    if (l === undefined || (r !== undefined && r > l)) {
      toSaveLocal.push(record);
    }
  }

  return { merged, toPush, toSaveLocal };
}

/**
 * Merge bigram stats per `pair` using last-write-wins (`updatedAt` ms).
 */
export function mergeBigramStats(
  local: BigramStatRecord[] = [],
  remote: BigramStatRecord[] = []
): MergeResult<BigramStatRecord> {
  const localMap = new Map<string, BigramStatRecord>();
  for (const item of local) {
    if (item && item.pair) localMap.set(item.pair, item);
  }

  const remoteMap = new Map<string, BigramStatRecord>();
  for (const item of remote) {
    if (item && item.pair) remoteMap.set(item.pair, item);
  }

  const allPairs = new Set([...localMap.keys(), ...remoteMap.keys()]);
  const merged: BigramStatRecord[] = [];
  const toPush: BigramStatRecord[] = [];
  const toSaveLocal: BigramStatRecord[] = [];

  for (const pair of allPairs) {
    const l = localMap.get(pair);
    const r = remoteMap.get(pair);

    if (l && !r) {
      merged.push(l);
      toPush.push(l);
    } else if (!l && r) {
      merged.push(r);
      toSaveLocal.push(r);
    } else if (l && r) {
      const lTime = l.updatedAt || 0;
      const rTime = r.updatedAt || 0;
      if (lTime > rTime) {
        merged.push(l);
        toPush.push(l);
      } else if (rTime > lTime) {
        merged.push(r);
        toSaveLocal.push(r);
      } else {
        merged.push(l);
      }
    }
  }

  return { merged, toPush, toSaveLocal };
}
