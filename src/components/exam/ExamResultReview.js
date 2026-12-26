"use client";

import { useState, useMemo, useId } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Tooltip from "@mui/material/Tooltip";
import Alert from "@mui/material/Alert";
import TextField from "@mui/material/TextField";
import AppIcon from "@/components/common/AppIcon";
import { generateExamScorecard } from "@/lib/scorecard/generateExamScorecard";
import { submitFeedback } from "@/services/feedbackService";
import { validateEmail } from "@/lib/sync/authValidation";
import {
  trackExamPassInterestClick,
  trackScorecardPdfDownloaded
} from "@/lib/analytics/ga";

const BADGE_STYLE = {
  correct: { bg: "transparent", border: "var(--border-color)", color: "var(--main-color)" },
  full: { bg: "var(--full-bg)", border: "var(--full-border)", color: "var(--full-text)" },
  omitted: { bg: "var(--full-bg)", border: "var(--full-border)", color: "var(--full-text)" },
  extra: { bg: "var(--accent-sec)", border: "var(--accent-border)", color: "var(--accent-color)" },
  half: { bg: "var(--half-bg)", border: "var(--half-border)", color: "var(--half-text)" },
  ignored: { bg: "var(--sub-alt-color)", border: "var(--border-color)", color: "var(--sub-color)" }
};

export default function ExamResultReview({
  result,
  layout = "qwerty",
  passageTitle = "",
  fontClassName = "",
  onRetry,
  onNewPassage
}) {
  const [filter, setFilter] = useState("all"); // "all" | "mistakes"
  const [candidateName, setCandidateName] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [interestLogged, setInterestLogged] = useState(false);
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistError, setWaitlistError] = useState("");
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false);
  const candidateNameId = useId();
  const waitlistEmailId = useId();

  const visibleTokens = useMemo(() => {
    if (filter === "mistakes") {
      return result.tokens.filter((t) => t.badge !== "correct");
    }
    return result.tokens;
  }, [result.tokens, filter]);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await generateExamScorecard({
        result,
        candidateName: candidateName.trim() || "Aspirant",
        layout,
        passageTitle
      });
      trackScorecardPdfDownloaded({ preset: result.presetId, language: result.language });
    } finally {
      setDownloading(false);
    }
  };

  const handleWaitlistSubmit = async (e) => {
    e.preventDefault();
    setWaitlistError("");
    const check = validateEmail(waitlistEmail);
    if (!check.valid) {
      setWaitlistError(check.error);
      return;
    }

    setWaitlistSubmitting(true);
    try {
      trackExamPassInterestClick(`exam-result-${result.presetId}`);
      if (process.env.NEXT_PUBLIC_FEEDBACK_API_URL) {
        await submitFeedback({
          rating: 5,
          type: "Exam Pass Waitlist",
          message: `Exam Pass waitlist signup from ${result.presetId} (${result.language})`,
          email: waitlistEmail.trim()
        });
      }
      setInterestLogged(true);
      setWaitlistEmail("");
    } catch {
      setWaitlistError("Could not save right now. Please try again.");
    } finally {
      setWaitlistSubmitting(false);
    }
  };

  const isPass = result.verdict === "PASS";
  const c = result.countsByReason;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Verdict Header */}
      <Box
        className="card"
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          border: `1px solid ${isPass ? "var(--pass-border)" : "var(--full-border)"}`
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <Chip
              label={result.verdict}
              sx={{
                fontWeight: 700,
                fontSize: "0.875rem",
                backgroundColor: isPass ? "var(--pass-bg)" : "var(--full-bg)",
                color: isPass ? "var(--pass-text)" : "var(--full-text)",
                border: `1px solid ${isPass ? "var(--pass-border)" : "var(--full-border)"}`
              }}
            />
            <Typography component="h2" sx={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--main-color)" }}>
              {result.presetName} ({result.category.replace("_", "/")})
            </Typography>
          </Box>
          <Typography sx={{ fontSize: "0.9rem", color: "var(--sub-color)", mt: 0.75 }}>
            {result.passedSpeed ? "Speed threshold met" : "Below minimum speed/KD target"} ·{" "}
            {result.passedAccuracy
              ? `Error % within ${result.maxAllowedErrorPercent}% cutoff`
              : `Error % exceeded ${result.maxAllowedErrorPercent}% cutoff`}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <Button variant="outlined" onClick={onRetry} sx={{ textTransform: "none" }}>
            Retry Same Passage
          </Button>
          <Button variant="contained" onClick={onNewPassage} sx={{ textTransform: "none", backgroundColor: "var(--accent-color)", color: "var(--on-accent)", "&:hover": { backgroundColor: "var(--accent-hover)" } }}>
            Next Passage
          </Button>
        </Box>
      </Box>

      {/* RRB Disclaimer */}
      {result.showRrbDisclaimer && result.rrbDisclaimerText && (
        <Alert severity="info" sx={{ borderRadius: "10px" }}>
          {result.rrbDisclaimerText}
        </Alert>
      )}

      {/* KPI Metrics Grid */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
          gap: "0.9rem"
        }}
      >
        {[
          { label: "Key Depressions", value: result.totalKeyDepressions, sub: `Target: ${result.minRequiredKeyDepressions}` },
          { label: "Gross WPM", value: result.grossWPM, sub: result.minRequiredSpeedWpm ? `Min: ${result.minRequiredSpeedWpm}` : "KD-based" },
          { label: "Net WPM", value: result.netWPM, sub: `${result.durationMinutes} min` },
          {
            label: "Error % (Master)",
            value: `${result.errorPercentage}%`,
            sub: `Cutoff: ${result.maxAllowedErrorPercent}%`,
            tooltip: `Master passage words: (${result.totalMistakes} ÷ ${result.totalWordsInPassage}) × 100 = ${result.errorPercentage}%. Typed-words variant: ${result.typedWordErrorPercentage}%. KD-words variant: ${result.keyDepressionErrorPercentage}%.`
          },
          { label: "Full Mistakes (1.0)", value: result.fullMistakes, sub: `Omit ${c.omission} · Extra ${c.extra + c.repetition}` },
          { label: "Half Mistakes (0.5)", value: result.halfMistakes, sub: `Space ${c.spacing} · Case ${c.capitalization}` },
          { label: "Total Mistakes", value: result.totalMistakes, sub: "Full + (Half × 0.5)" },
          { label: "Backspaces", value: result.backspaceCount, sub: result.backspaceLocked ? "Lock ON" : "Unlocked" }
        ].map((metric) => (
          <Box
            key={metric.label}
            sx={{
              backgroundColor: "var(--surface-color)",
              border: "1px solid var(--border-color)",
              borderRadius: "12px",
              padding: "0.9rem 1rem"
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
              <Typography sx={{ fontSize: "0.78rem", color: "var(--sub-color)", fontWeight: 600 }}>
                {metric.label}
              </Typography>
              {metric.tooltip && (
                <Tooltip title={metric.tooltip} arrow>
                  <span style={{ display: "inline-flex", color: "var(--accent-color)", cursor: "help" }}>
                    <AppIcon name="info" size={15} />
                  </span>
                </Tooltip>
              )}
            </Box>
            <Typography sx={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--main-color)", mt: 0.25 }}>
              {metric.value}
            </Typography>
            <Typography sx={{ fontSize: "0.74rem", color: "var(--sub-color)" }}>
              {metric.sub}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* PDF Export Bar */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.75rem",
          alignItems: "center",
          backgroundColor: "var(--surface-color)",
          border: "1px solid var(--border-color)",
          borderRadius: "12px",
          padding: "0.9rem 1rem"
        }}
      >
        <TextField
          id={candidateNameId}
          name="candidateName"
          size="small"
          label="Name on PDF Scorecard (optional)"
          value={candidateName}
          onChange={(e) => setCandidateName(e.target.value)}
          sx={{ minWidth: "240px", flex: "1 1 240px" }}
        />
        <Button
          variant="contained"
          onClick={handleDownloadPdf}
          disabled={downloading}
          sx={{
            textTransform: "none",
            backgroundColor: "var(--accent-color)",
            color: "var(--on-accent)",
            "&:hover": { backgroundColor: "var(--accent-hover)" },
            fontWeight: 600
          }}
        >
          {downloading ? "Generating PDF..." : "Download Exam Scorecard (PDF)"}
        </Button>
      </Box>

      {/* Interactive Inline Mistake Diff */}
      <Box className="card" sx={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <Typography component="h3" sx={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--main-color)" }}>
            Mistake Review ({result.totalMistakes} total mistakes)
          </Typography>
          <Box sx={{ display: "flex", gap: "0.5rem" }}>
            <Chip
              label="All Words"
              clickable
              color={filter === "all" ? "primary" : "default"}
              onClick={() => setFilter("all")}
              size="small"
            />
            <Chip
              label="Mistakes Only"
              clickable
              color={filter === "mistakes" ? "primary" : "default"}
              onClick={() => setFilter("mistakes")}
              size="small"
            />
          </Box>
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", fontSize: "0.75rem" }}>
          <Chip size="small" label="Full Mistake (1.0)" sx={{ backgroundColor: "var(--full-bg)", color: "var(--full-text)", border: "1px solid var(--full-border)" }} />
          <Chip size="small" label="Half Mistake (0.5)" sx={{ backgroundColor: "var(--half-bg)", color: "var(--half-text)", border: "1px solid var(--half-border)" }} />
          <Chip size="small" label="Omitted (1.0)" sx={{ backgroundColor: "var(--full-bg)", color: "var(--full-text)", border: "1px solid var(--full-border)" }} />
          <Chip size="small" label="Extra (1.0)" sx={{ backgroundColor: "var(--accent-sec)", color: "var(--accent-color)", border: "1px solid var(--accent-border)" }} />
          {result.ignoredFinalWord && (
            <Chip size="small" label={`Ignored at 00:00: "${result.ignoredFinalWord}"`} />
          )}
        </Box>

        <Box
          className={fontClassName}
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.4rem",
            maxHeight: "340px",
            overflowY: "auto",
            padding: "0.75rem",
            backgroundColor: "var(--bg-color)",
            border: "1px solid var(--border-color)",
            borderRadius: "10px",
            lineHeight: 1.8
          }}
        >
          {visibleTokens.length === 0 ? (
            <Typography sx={{ color: "var(--accent-color)", fontWeight: 600 }}>
              No mistakes detected. Perfect match.
            </Typography>
          ) : (
            visibleTokens.map((token, idx) => {
              const style = BADGE_STYLE[token.badge] || BADGE_STYLE.correct;
              const label =
                token.badge === "correct"
                  ? token.refWord
                  : token.badge === "omitted"
                    ? `[${token.refWord}]`
                    : token.badge === "extra"
                      ? `+${token.typedWord}`
                      : token.badge === "ignored"
                        ? `${token.typedWord} (ignored)`
                        : `${token.typedWord} ≠ ${token.refWord}`;

              return (
                <Tooltip
                  key={idx}
                  title={
                    token.badge === "correct"
                      ? "Correct"
                      : `${token.reason} (-${token.penalty})`
                  }
                  arrow
                >
                  <span
                    style={{
                      display: "inline-block",
                      padding: token.badge === "correct" ? "1px 3px" : "1px 6px",
                      borderRadius: "5px",
                      backgroundColor: style.bg,
                      border: token.badge === "correct" ? "none" : `1px solid ${style.border}`,
                      color: style.color,
                      fontSize: "0.95rem"
                    }}
                  >
                    {label}
                  </span>
                </Tooltip>
              );
            })
          )}
        </Box>
      </Box>

      {/* Non-intrusive below-the-fold V3 validation signal */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
          padding: "1rem 1.25rem",
          borderRadius: "12px",
          border: "1px dashed var(--border-color)",
          backgroundColor: "var(--surface-color)"
        }}
      >
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--main-color)" }}>
            Coming soon: TypeBrush Exam Pass
          </Typography>
          <Typography sx={{ fontSize: "0.85rem", color: "var(--sub-color)", mt: 0.25 }}>
            100+ SSC and RRB mock passages, archived PDF reports, and exam-day analytics. Cross-device sync is already free with an optional account.
          </Typography>
        </Box>
        {interestLogged ? (
          <Typography sx={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--pass-text)" }}>
            You are on the early-access list. We will email you when Exam Pass opens.
          </Typography>
        ) : (
          <Box
            component="form"
            onSubmit={handleWaitlistSubmit}
            noValidate
            sx={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "flex-start" }}
          >
            <TextField
              id={waitlistEmailId}
              name="waitlistEmail"
              type="email"
              size="small"
              label="Email for early access"
              placeholder="you@example.com"
              value={waitlistEmail}
              onChange={(e) => {
                setWaitlistEmail(e.target.value);
                if (waitlistError) setWaitlistError("");
              }}
              error={Boolean(waitlistError)}
              helperText={waitlistError || undefined}
              disabled={waitlistSubmitting}
              sx={{
                minWidth: { xs: "100%", sm: 260 },
                flex: { sm: "1 1 260px" },
                "& .MuiInputBase-input": { color: "var(--main-color)" },
                "& .MuiInputLabel-root": { color: "var(--sub-color)" },
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--border-color)" }
              }}
            />
            <Button
              type="submit"
              variant="outlined"
              size="medium"
              disabled={waitlistSubmitting}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                borderColor: "var(--accent-color)",
                color: "var(--accent-color)",
                height: "40px",
                px: 2,
                "&:hover": {
                  backgroundColor: "var(--accent-sec)",
                  borderColor: "var(--accent-hover)"
                }
              }}
            >
              {waitlistSubmitting ? "Saving..." : "Join waitlist"}
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}
