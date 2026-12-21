"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import ExamSimulator from "./ExamSimulator";

export default function SscChslWorkspace() {
  const [presetId, setPresetId] = useState("ssc-chsl-ldc");

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <Box>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={presetId}
          onChange={(_e, next) => {
            if (next) setPresetId(next);
          }}
          aria-label="SSC CHSL exam track"
          sx={{
            flexWrap: "wrap",
            "& .MuiToggleButton-root": { textTransform: "none", fontWeight: 600 }
          }}
        >
          <ToggleButton value="ssc-chsl-ldc">LDC / JSA (10 min · 35 WPM)</ToggleButton>
          <ToggleButton value="ssc-chsl-deo">DEO (15 min · 8k / 15k KDPH)</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <ExamSimulator key={presetId} presetId={presetId} language="en" />
    </Box>
  );
}
