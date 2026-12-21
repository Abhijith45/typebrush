export interface SpecialCharItem {
  glyph: string;
  label: string;
  altCodeHint?: string;
}

/**
 * Curated quick-insert special-character bar items for Hindi typing exams
 * covering conjuncts and Alt-code symbols commonly hijacked by browsers/OS.
 */
export const HINDI_SPECIAL_CHARS: SpecialCharItem[] = [
  { glyph: "द्य", label: "dya", altCodeHint: "Alt+0224" },
  { glyph: "द्ध", label: "ddha", altCodeHint: "Alt+0225" },
  { glyph: "क्र", label: "kra", altCodeHint: "Alt+0216" },
  { glyph: "ट्र", label: "tra", altCodeHint: "Alt+0220" },
  { glyph: "श्र", label: "shra", altCodeHint: "Alt+0214" },
  { glyph: "क्ष", label: "ksha" },
  { glyph: "त्र", label: "tra" },
  { glyph: "ज्ञ", label: "gya" },
  { glyph: "ः", label: "visarga", altCodeHint: "Alt+0182" },
  { glyph: "ँ", label: "chandrabindu", altCodeHint: "Alt+0161" },
  { glyph: "ॅ", label: "chandra-e", altCodeHint: "Alt+0166" },
  { glyph: "ऋ", label: "ri" },
  { glyph: "ॐ", label: "om" },
  { glyph: "।", label: "danda" },
  { glyph: "॥", label: "double danda" },
  { glyph: "₹", label: "rupee" },
  { glyph: "‘", label: "open single quote" },
  { glyph: "’", label: "close single quote" },
  { glyph: "“", label: "open double quote" },
  { glyph: "”", label: "close double quote" }
];
