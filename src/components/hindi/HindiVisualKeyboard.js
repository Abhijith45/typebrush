"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { getLayoutKeyMap } from "@/lib/hindi-mapper";

const KEY_ROWS = [
  [
    { code: "Backquote", label: "`" },
    { code: "Digit1", label: "1" },
    { code: "Digit2", label: "2" },
    { code: "Digit3", label: "3" },
    { code: "Digit4", label: "4" },
    { code: "Digit5", label: "5" },
    { code: "Digit6", label: "6" },
    { code: "Digit7", label: "7" },
    { code: "Digit8", label: "8" },
    { code: "Digit9", label: "9" },
    { code: "Digit0", label: "0" },
    { code: "Minus", label: "-" },
    { code: "Equal", label: "=" }
  ],
  [
    { code: "KeyQ", label: "Q" },
    { code: "KeyW", label: "W" },
    { code: "KeyE", label: "E" },
    { code: "KeyR", label: "R" },
    { code: "KeyT", label: "T" },
    { code: "KeyY", label: "Y" },
    { code: "KeyU", label: "U" },
    { code: "KeyI", label: "I" },
    { code: "KeyO", label: "O" },
    { code: "KeyP", label: "P" },
    { code: "BracketLeft", label: "[" },
    { code: "BracketRight", label: "]" },
    { code: "Backslash", label: "\\" }
  ],
  [
    { code: "KeyA", label: "A" },
    { code: "KeyS", label: "S" },
    { code: "KeyD", label: "D" },
    { code: "KeyF", label: "F" },
    { code: "KeyG", label: "G" },
    { code: "KeyH", label: "H" },
    { code: "KeyJ", label: "J" },
    { code: "KeyK", label: "K" },
    { code: "KeyL", label: "L" },
    { code: "Semicolon", label: ";" },
    { code: "Quote", label: "'" }
  ],
  [
    { code: "KeyZ", label: "Z" },
    { code: "KeyX", label: "X" },
    { code: "KeyC", label: "C" },
    { code: "KeyV", label: "V" },
    { code: "KeyB", label: "B" },
    { code: "KeyN", label: "N" },
    { code: "KeyM", label: "M" },
    { code: "Comma", label: "," },
    { code: "Period", label: "." },
    { code: "Slash", label: "/" }
  ]
];

function formatGlyph(glyph) {
  if (glyph === "__SHORT_I__") return "ि (pre)";
  if (glyph === "__REPH__") return "र्";
  return glyph;
}

export default function HindiVisualKeyboard({
  layout = "remington-gail",
  shiftActive = false,
  highlightChar = null,
  visible = true,
  fontClassName = ""
}) {
  const keyMap = getLayoutKeyMap(layout);

  let highlightedCode = null;
  if (highlightChar) {
    for (const [code, pair] of Object.entries(keyMap)) {
      const baseGlyph = pair.base === "__SHORT_I__" ? "ि" : pair.base === "__REPH__" ? "र्" : pair.base;
      const shiftGlyph = pair.shift === "__SHORT_I__" ? "ि" : pair.shift === "__REPH__" ? "र्" : pair.shift;
      if (baseGlyph === highlightChar) {
        highlightedCode = { code, needsShift: false };
        break;
      }
      if (shiftGlyph === highlightChar) {
        highlightedCode = { code, needsShift: true };
        break;
      }
    }
  }

  if (!visible) return null;

  return (
    <Box
      aria-label={`Visual keyboard guide for ${layout}`}
      sx={{
        backgroundColor: "var(--surface-color)",
        border: "1px solid var(--border-color)",
        borderRadius: "12px",
        padding: "0.75rem",
        overflowX: "auto"
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1,
          gap: "0.5rem",
          flexWrap: "wrap"
        }}
      >
        <Typography sx={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--sub-color)" }}>
          VISUAL KEYBOARD GUIDE ({shiftActive ? "SHIFT LAYER" : "BASE LAYER"})
        </Typography>
        {highlightedCode && (
          <Typography sx={{ fontSize: "0.75rem", color: "var(--accent-color)", fontWeight: 600 }}>
            Next key: {highlightedCode.needsShift ? "Shift + " : ""}
            {highlightedCode.code.replace(/^Key|^Digit/, "")}
          </Typography>
        )}
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: "0.35rem", minWidth: "640px" }}>
        {KEY_ROWS.map((row, rowIdx) => (
          <Box
            key={rowIdx}
            sx={{
              display: "flex",
              gap: "0.35rem",
              justifyContent: "center",
              pl: rowIdx === 1 ? "0.8rem" : rowIdx === 2 ? "1.4rem" : rowIdx === 3 ? "2.2rem" : 0
            }}
          >
            {row.map((keyDef) => {
              const pair = keyMap[keyDef.code];
              const displayGlyph = pair
                ? formatGlyph(shiftActive ? pair.shift : pair.base)
                : "";
              const isHighlighted = highlightedCode?.code === keyDef.code;

              return (
                <Box
                  key={keyDef.code}
                  sx={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "7px",
                    border: isHighlighted
                      ? "2px solid var(--accent-color)"
                      : "1px solid var(--border-color)",
                    backgroundColor: isHighlighted ? "var(--accent-sec)" : "var(--sub-alt-color)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    lineHeight: 1.1,
                    flexShrink: 0
                  }}
                >
                  <Typography
                    component="span"
                    sx={{ fontSize: "0.62rem", color: "var(--sub-color)", fontWeight: 600 }}
                  >
                    {keyDef.label}
                  </Typography>
                  <Typography
                    component="span"
                    className={fontClassName}
                    sx={{ fontSize: "0.95rem", color: "var(--main-color)", fontWeight: 600 }}
                  >
                    {displayGlyph}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
