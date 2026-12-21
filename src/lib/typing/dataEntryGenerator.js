/**
 * Deterministic Data-Entry drill sets for /typing-test/number.
 * Pure module preserving all existing V1 math in src/lib/typing/.
 */

export const DATA_ENTRY_MODES = {
  NUMPAD: "numpad",
  DATES_CURRENCY: "dates-currency",
  ALPHANUMERIC: "alphanumeric"
};

export const datesCurrencyPassages = [
  {
    id: "dc-1",
    text: "12/04/2026 Rs.45,890.50 03/01/2025 Rs.1,240.00 18/09/2026 Rs.78,325.75 29/11/2024 Rs.9,650.25 07/06/2026 Rs.1,12,480.00 15/08/2025 Rs.6,090.40 22/02/2026 Rs.34,715.80 30/10/2025 Rs.5,400.00 04/05/2026 Rs.88,210.60 19/12/2025 Rs.14,975.10"
  },
  {
    id: "dc-2",
    text: "01/04/2026 Rs.2,35,600.00 14/07/2025 Rs.18,450.75 26/01/2026 Rs.920.50 08/03/2025 Rs.64,120.20 21/10/2026 Rs.3,780.90 11/06/2025 Rs.49,999.00 28/02/2026 Rs.7,245.35 17/09/2025 Rs.1,08,430.80 05/12/2026 Rs.22,610.00 31/03/2026 Rs.56,805.45"
  },
  {
    id: "dc-3",
    text: "10/01/2026 ₹12,540.00 24/08/2025 ₹8,925.50 06/11/2026 ₹93,100.25 13/05/2025 ₹4,360.80 27/07/2026 ₹1,45,780.00 02/02/2026 ₹6,750.40 16/10/2025 ₹29,480.90 23/04/2026 ₹51,200.60 09/09/2025 ₹7,895.15 30/06/2026 ₹38,640.00"
  }
];

export const alphanumericPassages = [
  {
    id: "an-1",
    text: "27AAACT2727Q1ZW INV-2026-04819 SSC-2025-77104 07AABCU9603R1ZM BILL-4092-A7 ROLL-882314 29AAACR5055K1Z5 TXN-908172-IND REF-2026-11902 19AAACG0569P1Z3 CHL-5520-B4 REC-774128 33AAACP3680H1Z2"
  },
  {
    id: "an-2",
    text: "09AAECP1425B1Z8 SSC-2026-90412 INV-8841-C2 24AADCM8291F1Z6 ROLL-510927 TXN-340219-NEFT 06AABCF7128K1Z1 REF-2025-60348 BILL-1195-D9 27AAACH7409R1Z2 CHL-6632-E1 EMP-402819 10AAACB2894G1Z4"
  },
  {
    id: "an-3",
    text: "INV-2026-73105 36AAACT4054C1Z9 ROLL-649082 08AABCM3104N1Z2 TXN-559102-UPI BILL-2847-F3 21AAACG1924E1Z7 SSC-2026-31845 REF-9904-G8 32AAACR4812P1Z5 REC-405192 27AABCN6710D1Z6 CHL-7284-H2"
  }
];

/**
 * Retrieve a data-entry drill passage for the selected tab mode.
 *
 * @param {string} dataMode
 * @param {string | null} [lastId]
 * @param {boolean} [isInitial]
 * @returns {{ id: string, text: string } | null}
 */
export function getDataEntryPassage(dataMode, lastId = null, isInitial = false) {
  const pool =
    dataMode === DATA_ENTRY_MODES.DATES_CURRENCY
      ? datesCurrencyPassages
      : dataMode === DATA_ENTRY_MODES.ALPHANUMERIC
        ? alphanumericPassages
        : [];

  if (pool.length === 0) return null;
  if (pool.length === 1 || isInitial) return pool[0];

  const filtered = pool.filter((item) => item.id !== lastId);
  const candidates = filtered.length > 0 ? filtered : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}
