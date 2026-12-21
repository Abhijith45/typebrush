import type {
  EnglishPassagePack,
  ExamPassage,
  HindiPassagePack,
  PassageFilter,
  PassageLanguage,
  PassageMeta,
  PassagePack
} from "./types";

const packCache = new Map<string, ExamPassage[]>();

function normalizePassage(passage: ExamPassage): ExamPassage {
  return {
    ...passage,
    text: passage.text.normalize("NFC")
  };
}

function matchesFilter(meta: PassageMeta, filter?: PassageFilter): boolean {
  if (!filter) return true;
  if (filter.pack && meta.pack !== filter.pack) return false;
  if (filter.difficulty && meta.difficulty !== filter.difficulty) return false;
  if (filter.minWords !== undefined && meta.wordCount < filter.minWords) return false;
  if (filter.maxWords !== undefined && meta.wordCount > filter.maxWords) return false;
  return true;
}

/**
 * Load lightweight metadata manifest (no passage texts) for fast UI pickers.
 */
export async function listPassages(
  language: PassageLanguage,
  filter?: PassageFilter
): Promise<PassageMeta[]> {
  let manifest: PassageMeta[];
  if (language === "en") {
    const mod = await import("@/data/passages/english-exam/index.json");
    manifest = mod.default as PassageMeta[];
  } else {
    const mod = await import("@/data/passages/hindi-exam/index.json");
    manifest = mod.default as PassageMeta[];
  }
  return manifest.filter((meta) => matchesFilter(meta, filter));
}

/**
 * Dynamically import a single topic pack so unrelated packs (and all Hindi packs
 * on English routes) stay completely out of initial JS bundles.
 */
export async function loadPassagePack(
  language: PassageLanguage,
  pack: PassagePack
): Promise<ExamPassage[]> {
  const cacheKey = `${language}:${pack}`;
  const cached = packCache.get(cacheKey);
  if (cached) return cached;

  let loaded: ExamPassage[];
  if (language === "en") {
    loaded = await loadEnglishPack(pack as EnglishPassagePack);
  } else {
    loaded = await loadHindiPack(pack as HindiPassagePack);
  }

  const normalized = loaded.map(normalizePassage);
  packCache.set(cacheKey, normalized);
  return normalized;
}

async function loadEnglishPack(pack: EnglishPassagePack): Promise<ExamPassage[]> {
  switch (pack) {
    case "polity":
      return (await import("@/data/passages/english-exam/polity.json")).default as ExamPassage[];
    case "economy":
      return (await import("@/data/passages/english-exam/economy.json")).default as ExamPassage[];
    case "schemes":
      return (await import("@/data/passages/english-exam/schemes.json")).default as ExamPassage[];
    case "judiciary":
      return (await import("@/data/passages/english-exam/judiciary.json")).default as ExamPassage[];
    case "environment":
      return (await import("@/data/passages/english-exam/environment.json")).default as ExamPassage[];
    case "technology":
      return (await import("@/data/passages/english-exam/technology.json")).default as ExamPassage[];
    default:
      throw new Error(`Unknown English passage pack: ${String(pack)}`);
  }
}

async function loadHindiPack(pack: HindiPassagePack): Promise<ExamPassage[]> {
  switch (pack) {
    case "governance":
      return (await import("@/data/passages/hindi-exam/governance.json")).default as ExamPassage[];
    case "economy":
      return (await import("@/data/passages/hindi-exam/economy.json")).default as ExamPassage[];
    case "environment":
      return (await import("@/data/passages/hindi-exam/environment.json")).default as ExamPassage[];
    case "judiciary":
      return (await import("@/data/passages/hindi-exam/judiciary.json")).default as ExamPassage[];
    default:
      throw new Error(`Unknown Hindi passage pack: ${String(pack)}`);
  }
}

export async function loadPassageById(
  language: PassageLanguage,
  id: string
): Promise<ExamPassage | null> {
  const manifest = await listPassages(language);
  const meta = manifest.find((item) => item.id === id);
  if (!meta) return null;

  const pack = await loadPassagePack(language, meta.pack);
  return pack.find((item) => item.id === id) ?? null;
}

export async function getRandomPassageMeta(
  language: PassageLanguage,
  filter?: PassageFilter,
  excludeId?: string | null
): Promise<PassageMeta | null> {
  const candidates = await listPassages(language, filter);
  if (candidates.length === 0) return null;

  const pool = excludeId ? candidates.filter((item) => item.id !== excludeId) : candidates;
  const activePool = pool.length > 0 ? pool : candidates;
  const index = Math.floor(Math.random() * activePool.length);
  return activePool[index];
}

export function clearPassageCache(): void {
  packCache.clear();
}
