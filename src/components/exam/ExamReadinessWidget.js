"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import { storageService } from "@/lib/storage/storageService";
import { EXAM_PRESETS } from "@/lib/exam-evaluator";

export default function ExamReadinessWidget() {
  const [attempts, setAttempts] = useState([]);
  const [selectedPreset, setSelectedPreset] = useState("ssc-chsl-ldc");

  useEffect(() => {
    let active = true;
    storageService
      .getExamAttempts()
      .then((records) => {
        if (active && Array.isArray(records)) {
          setAttempts(records);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(() => {
    const matching = attempts
      .filter((a) => a && a.examPreset === selectedPreset)
      .slice(-5);
    if (matching.length === 0) return null;

    const passedCount = matching.filter((a) => a.passed).length;
    const avgError =
      matching.reduce((sum, a) => sum + (Number(a.errorPercent) || 0), 0) / matching.length;
    const avgWpm =
      matching.reduce((sum, a) => sum + (Number(a.grossWPM) || 0), 0) / matching.length;

    return {
      total: matching.length,
      passedCount,
      avgError: Math.round(avgError * 10) / 10,
      avgWpm: Math.round(avgWpm * 10) / 10
    };
  }, [attempts, selectedPreset]);

  return (
    <Box
      className="card"
      sx={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.75rem"
        }}
      >
        <Typography component="h3" sx={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--main-color)" }}>
          Exam Readiness (Last 5 Attempts)
        </Typography>
        <Box sx={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {Object.values(EXAM_PRESETS).map((preset) => (
            <Chip
              key={preset.id}
              label={preset.shortName}
              size="small"
              clickable
              color={selectedPreset === preset.id ? "primary" : "default"}
              onClick={() => setSelectedPreset(preset.id)}
            />
          ))}
        </Box>
      </Box>

      {summary ? (
        <Typography sx={{ fontSize: "0.95rem", color: "var(--main-color)" }}>
          <strong>
            {summary.passedCount} of last {summary.total}{" "}
            {EXAM_PRESETS[selectedPreset].shortName} mocks passed
          </strong>{" "}
          (Avg Error: <strong>{summary.avgError}%</strong>, Avg Gross WPM:{" "}
          <strong>{summary.avgWpm}</strong>)
        </Typography>
      ) : (
        <Typography sx={{ fontSize: "0.9rem", color: "var(--sub-color)" }}>
          No {EXAM_PRESETS[selectedPreset].shortName} mock attempts recorded yet. Take a mock in
          Exam Mode to track your last 5 pass/fail verdicts here.
        </Typography>
      )}

      <Box sx={{ fontSize: "0.85rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <Link href="/exam" style={{ color: "var(--accent-color)", textDecoration: "underline", fontWeight: 600 }}>
          Open Exam Simulator Hub
        </Link>
        <Link href="/hindi-typing-test" style={{ color: "var(--accent-color)", textDecoration: "underline" }}>
          Hindi Typing Test
        </Link>
      </Box>
    </Box>
  );
}
