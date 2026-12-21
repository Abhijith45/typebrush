"use client";

import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";

export default function ImeWarningBanner({ visible = false, onDismiss = null }) {
  if (!visible) return null;

  return (
    <Alert
      severity="warning"
      onClose={onDismiss || undefined}
      role="status"
      aria-live="polite"
      sx={{
        borderRadius: "10px",
        border: "1px solid rgba(245, 158, 11, 0.4)"
      }}
    >
      <AlertTitle sx={{ fontWeight: 700 }}>Switch OS Keyboard to English (US) QWERTY</AlertTitle>
      An active OS Hindi IME or mobile composition input was detected. Turn off OS Hindi input and
      switch back to <strong>English (US) QWERTY</strong> so TypeBrush can map your physical keys
      accurately without double-conversion.
    </Alert>
  );
}
