import { describe, expect, it } from "vitest";
import {
  clearPassageCache,
  getRandomPassageMeta,
  listPassages,
  loadPassageById,
  loadPassagePack
} from "@/lib/passages";

describe("Exam Passage Bank validation & lazy loader", () => {
  it("contains at least 50 unique, valid English exam passages (350-450 words)", async () => {
    clearPassageCache();
    const manifest = await listPassages("en");
    expect(manifest.length).toBeGreaterThanOrEqual(50);

    const ids = new Set<string>();
    const packs = new Set(manifest.map((m) => m.pack));
    expect(packs.size).toBe(6);

    for (const meta of manifest) {
      expect(ids.has(meta.id)).toBe(false);
      ids.add(meta.id);
      expect("text" in meta).toBe(false); // manifest stays metadata-only
      expect(meta.language).toBe("en");
      expect(meta.wordCount).toBeGreaterThanOrEqual(350);
      expect(meta.wordCount).toBeLessThanOrEqual(450);
      expect(meta.sourceNote.length).toBeGreaterThan(5);
    }

    for (const pack of packs) {
      const passages = await loadPassagePack("en", pack);
      for (const passage of passages) {
        const words = passage.text.trim().split(/\s+/).length;
        expect(passage.text).toBe(passage.text.normalize("NFC"));
        expect(words).toBe(passage.wordCount);
        expect(passage.text.length).toBe(passage.kdCount);
        expect(words).toBeGreaterThanOrEqual(350);
        expect(words).toBeLessThanOrEqual(450);
      }
    }
  });

  it("contains at least 30 unique, valid Hindi exam passages (300-400 words, NFC Devanagari)", async () => {
    clearPassageCache();
    const manifest = await listPassages("hi");
    expect(manifest.length).toBeGreaterThanOrEqual(30);

    const ids = new Set<string>();
    const packs = new Set(manifest.map((m) => m.pack));
    expect(packs.size).toBe(4);

    for (const meta of manifest) {
      expect(ids.has(meta.id)).toBe(false);
      ids.add(meta.id);
      expect("text" in meta).toBe(false);
      expect(meta.language).toBe("hi");
      expect(meta.wordCount).toBeGreaterThanOrEqual(300);
      expect(meta.wordCount).toBeLessThanOrEqual(400);
      expect(meta.sourceNote.length).toBeGreaterThan(5);
    }

    for (const pack of packs) {
      const passages = await loadPassagePack("hi", pack);
      for (const passage of passages) {
        const words = passage.text.trim().split(/\s+/).length;
        expect(passage.text).toBe(passage.text.normalize("NFC"));
        expect(passage.text).toMatch(/[\u0900-\u097F]/); // contains Devanagari
        expect(words).toBe(passage.wordCount);
        expect(passage.text.length).toBe(passage.kdCount);
        expect(words).toBeGreaterThanOrEqual(300);
        expect(words).toBeLessThanOrEqual(400);
      }
    }
  });

  it("loads passages by ID and filters/randomizes cleanly", async () => {
    const picked = await getRandomPassageMeta("en", { pack: "polity" });
    expect(picked).not.toBeNull();
    const loaded = await loadPassageById("en", picked!.id);
    expect(loaded?.id).toBe(picked!.id);
    expect(loaded?.text.length).toBeGreaterThan(1000);

    const another = await getRandomPassageMeta("en", { pack: "polity" }, picked!.id);
    expect(another?.id).not.toBe(picked!.id);

    const missing = await loadPassageById("en", "non-existent-id");
    expect(missing).toBeNull();
  });
});
