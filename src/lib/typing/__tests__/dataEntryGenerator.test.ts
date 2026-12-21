import { describe, expect, it } from "vitest";
import {
  alphanumericPassages,
  DATA_ENTRY_MODES,
  datesCurrencyPassages,
  getDataEntryPassage
} from "@/lib/typing/dataEntryGenerator";

describe("Data-Entry drill generator", () => {
  it("returns null for pure numpad mode so existing V1 passages stay untouched", () => {
    expect(getDataEntryPassage(DATA_ENTRY_MODES.NUMPAD)).toBeNull();
  });

  it("provides non-empty dates & currency drills containing dates and currency symbols", () => {
    expect(datesCurrencyPassages.length).toBeGreaterThanOrEqual(3);
    for (const drill of datesCurrencyPassages) {
      expect(drill.text).toMatch(/\d{2}\/\d{2}\/\d{4}/);
      expect(drill.text).toMatch(/(Rs\.|₹)[\d,]+\.\d{2}/);
    }
    const first = getDataEntryPassage(DATA_ENTRY_MODES.DATES_CURRENCY, null, true);
    const second = getDataEntryPassage(DATA_ENTRY_MODES.DATES_CURRENCY, first?.id);
    expect(first?.id).toBe("dc-1");
    expect(second?.id).not.toBe(first?.id);
  });

  it("provides non-empty alphanumeric code drills with GST/invoice/roll patterns", () => {
    expect(alphanumericPassages.length).toBeGreaterThanOrEqual(3);
    for (const drill of alphanumericPassages) {
      expect(drill.text).toMatch(/[A-Z]{2,4}-\d{4}/);
      expect(drill.text).toMatch(/\d{2}[A-Z]{5}\d{4}[A-Z]\d[A-Z0-9]{2}/);
    }
    const first = getDataEntryPassage(DATA_ENTRY_MODES.ALPHANUMERIC, null, true);
    const second = getDataEntryPassage(DATA_ENTRY_MODES.ALPHANUMERIC, first?.id);
    expect(first?.id).toBe("an-1");
    expect(second?.id).not.toBe(first?.id);
  });
});
