"use client";

import { useEffect, useState, useMemo } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Tooltip from "@mui/material/Tooltip";
import { storageService } from "@/lib/storage/storageService";

function heatColor(errorRate, avgLatencyMs) {
  if (errorRate >= 0.25 || avgLatencyMs >= 450) return "rgba(239, 68, 68, 0.22)";
  if (errorRate >= 0.1 || avgLatencyMs >= 280) return "rgba(245, 158, 11, 0.2)";
  return "rgba(16, 185, 129, 0.16)";
}

export default function BigramHeatmap() {
  const [stats, setStats] = useState([]);

  useEffect(() => {
    let active = true;
    storageService
      .getBigramStats()
      .then((records) => {
        if (active && Array.isArray(records)) {
          setStats(records);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const topPairs = useMemo(() => {
    return [...stats]
      .filter((s) => s && s.pair && s.attempts > 0)
      .sort((a, b) => {
        const scoreA = (a.errors / a.attempts) * 1000 + (a.avgLatencyMs || 0);
        const scoreB = (b.errors / b.attempts) * 1000 + (b.avgLatencyMs || 0);
        return scoreB - scoreA;
      })
      .slice(0, 18);
  }, [stats]);

  return (
    <Box className="card" sx={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
      <Typography component="h3" sx={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--main-color)" }}>
        Key-Pair Speed & Error Heatmap
      </Typography>

      {topPairs.length === 0 ? (
        <Typography sx={{ fontSize: "0.9rem", color: "var(--sub-color)" }}>
          Complete an Exam Mode mock to populate your slowest and highest-error key pairs here.
        </Typography>
      ) : (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {topPairs.map((item) => {
            const errorRate = item.errors / item.attempts;
            return (
              <Tooltip
                key={item.pair}
                title={`Attempts: ${item.attempts} · Errors: ${item.errors} (${Math.round(errorRate * 100)}%) · Avg latency: ${item.avgLatencyMs}ms`}
                arrow
              >
                <Box
                  sx={{
                    padding: "0.45rem 0.65rem",
                    borderRadius: "8px",
                    border: "1px solid var(--border-color)",
                    backgroundColor: heatColor(errorRate, item.avgLatencyMs),
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    color: "var(--main-color)"
                  }}
                >
                  {item.pair} · {item.avgLatencyMs}ms
                </Box>
              </Tooltip>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
