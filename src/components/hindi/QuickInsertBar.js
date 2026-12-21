"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { HINDI_SPECIAL_CHARS } from "@/lib/hindi-mapper";

export default function QuickInsertBar({ onInsert, disabled = false, fontClassName = "" }) {
  return (
    <Box
      aria-label="Quick-insert Hindi special characters"
      sx={{
        display: "flex",
        alignItems: "center",
        gap: "0.45rem",
        overflowX: "auto",
        padding: "0.5rem 0.65rem",
        backgroundColor: "var(--surface-color)",
        border: "1px solid var(--border-color)",
        borderRadius: "10px"
      }}
    >
      <Typography
        component="span"
        sx={{
          fontSize: "0.75rem",
          fontWeight: 600,
          color: "var(--sub-color)",
          whiteSpace: "nowrap",
          mr: 0.5
        }}
      >
        Quick Insert:
      </Typography>
      {HINDI_SPECIAL_CHARS.map((item) => (
        <Tooltip
          key={item.glyph}
          title={item.altCodeHint ? `${item.label} (${item.altCodeHint})` : item.label}
          arrow
        >
          <span>
            <Button
              size="small"
              variant="outlined"
              disabled={disabled}
              className={fontClassName}
              onMouseDown={(e) => {
                // Keep focus inside the typing textarea when inserting a glyph.
                e.preventDefault();
              }}
              onClick={() => onInsert(item.glyph)}
              sx={{
                minWidth: "2.15rem",
                height: "2rem",
                padding: "0 0.45rem",
                fontSize: "0.95rem",
                fontWeight: 600,
                textTransform: "none",
                color: "var(--main-color)",
                borderColor: "var(--border-color)",
                backgroundColor: "var(--sub-alt-color)",
                "&:hover": {
                  borderColor: "var(--accent-color)",
                  backgroundColor: "var(--accent-sec)"
                }
              }}
            >
              {item.glyph}
            </Button>
          </span>
        </Tooltip>
      ))}
    </Box>
  );
}
