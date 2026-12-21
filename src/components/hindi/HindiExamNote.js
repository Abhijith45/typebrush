"use client";

import Alert from "@mui/material/Alert";

export default function HindiExamNote({ layout = "remington-gail" }) {
  if (layout !== "kruti-dev") return null;

  return (
    <Alert
      severity="info"
      sx={{
        borderRadius: "10px",
        fontSize: "0.85rem",
        border: "1px solid var(--border-color)"
      }}
    >
      <strong>Kruti Dev 010 Muscle-Memory Mode:</strong> Physical key positions match Kruti Dev 010
      1:1, while typed text renders in clean, accessible Unicode Devanagari (
      <code>Noto Sans Devanagari</code>, SIL OFL), with no proprietary font download or OS layout switch
      required.
    </Alert>
  );
}
