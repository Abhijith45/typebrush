"use client";

import { useState, useEffect, useRef, useCallback, useMemo, memo, useId } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import Tooltip from "@mui/material/Tooltip";
import Alert from "@mui/material/Alert";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import { evaluateExamAttempt, getExamPreset } from "@/lib/exam-evaluator";
import { listPassages, loadPassageById } from "@/lib/passages";
import { storageService } from "@/lib/storage/storageService";
import {
  trackExamTestComplete,
  trackExamTestStart
} from "@/lib/analytics/ga";
import ExamResultReview from "./ExamResultReview";
import AppIcon from "@/components/common/AppIcon";

const MemoizedPassagePane = memo(function MemoizedPassagePane({
  text,
  fontClassName = ""
}) {
  return (
    <Box
      className={fontClassName}
      aria-label="Reference exam passage"
      sx={{
        whiteSpace: "pre-wrap",
        fontSize: "1.05rem",
        lineHeight: 1.85,
        color: "var(--main-color)",
        userSelect: "none"
      }}
    >
      {text}
    </Box>
  );
});

function formatTimer(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function ExamSimulator({
  presetId = "ssc-chsl-ldc",
  language = "en",
  layout = "qwerty",
  fontClassName = "",
  strictExamDefault = true,
  // Optional Hindi controller hooks supplied by HindiExamWorkspace (keeps English routes free of Hindi JS/font).
  hindiComposer = null,
  onImeWarning = null,
  onShiftChange = null,
  onTypedChange = null,
  TopSlotComponent = null,
  bottomSlot = null
}) {
  const preset = useMemo(() => getExamPreset(presetId), [presetId]);
  const fieldId = useId();

  const [category, setCategory] = useState("UR");
  const [deoVariant, setDeoVariant] = useState("8000-kdph");
  const [highlightOff, setHighlightOff] = useState(strictExamDefault);
  const [backspaceLocked, setBackspaceLocked] = useState(preset.backspaceLockedDefault);
  const [hideGrossWpm, setHideGrossWpm] = useState(false);

  const [manifest, setManifest] = useState([]);
  const [selectedPassageId, setSelectedPassageId] = useState("");
  const [passage, setPassage] = useState(null);
  const [loadingPassage, setLoadingPassage] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const [phase, setPhase] = useState("IDLE"); // IDLE | RUNNING | COMPLETED
  const [typedText, setTypedText] = useState("");
  const [secondsRemaining, setSecondsRemaining] = useState(preset.durationSeconds);
  const [backspaceCount, setBackspaceCount] = useState(0);
  const [evaluation, setEvaluation] = useState(null);

  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const startedAtRef = useRef(null);
  const lastKeyTimeRef = useRef(null);
  const lastKeyCharRef = useRef(null);
  const bigramBufferRef = useRef([]);
  const typedTextRef = useRef("");
  const backspaceCountRef = useRef(0);
  const backspaceLockedRef = useRef(backspaceLocked);

  useEffect(() => {
    backspaceLockedRef.current = backspaceLocked;
  }, [backspaceLocked]);

  useEffect(() => {
    typedTextRef.current = typedText;
    if (onTypedChange) onTypedChange(typedText);
  }, [typedText, onTypedChange]);

  useEffect(() => {
    backspaceCountRef.current = backspaceCount;
  }, [backspaceCount]);

  // Load metadata manifest lazily (state updates happen only inside async callbacks)
  useEffect(() => {
    let active = true;
    listPassages(language)
      .then((items) => {
        if (!active) return;
        setManifest(items);
        if (items.length > 0) {
          setSelectedPassageId(items[0].id);
        } else {
          setLoadError("No exam passages are available for this language.");
          setLoadingPassage(false);
        }
      })
      .catch(() => {
        if (active) {
          setLoadError("Failed to load exam passages. Check your connection and retry.");
          setLoadingPassage(false);
        }
      });
    return () => {
      active = false;
    };
  }, [language, reloadTick]);

  // Load active passage pack lazily when selection changes
  useEffect(() => {
    if (!selectedPassageId) return;
    let active = true;
    loadPassageById(language, selectedPassageId)
      .then((loaded) => {
        if (!active) return;
        if (!loaded) {
          setLoadError("Selected passage could not be found.");
        } else {
          setLoadError("");
          setPassage(loaded);
        }
        setLoadingPassage(false);
      })
      .catch(() => {
        if (active) {
          setLoadError("Failed to load passage content. Check your connection and retry.");
          setLoadingPassage(false);
        }
      });
    return () => {
      active = false;
    };
  }, [language, selectedPassageId, reloadTick]);

  const flushBigramsAndSaveAttempt = useCallback(
    async (result) => {
      try {
        await storageService.saveExamAttempt({
          timestamp: Date.now(),
          examPreset: result.presetId,
          language: result.language,
          layout,
          category: result.category,
          durationSec: Math.round(result.durationSeconds),
          keyDepressions: result.totalKeyDepressions,
          grossWPM: result.grossWPM,
          netWPM: result.netWPM,
          fullMistakes: result.fullMistakes,
          halfMistakes: result.halfMistakes,
          errorPercent: result.errorPercentage,
          backspaceCount: result.backspaceCount,
          backspaceLocked: result.backspaceLocked,
          passed: result.verdict === "PASS"
        });

        // Flush buffered bigram stats (capped to avoid slow batch writes on 15-min tests)
        const entries = bigramBufferRef.current.slice(0, 120);
        for (const entry of entries) {
          await storageService.upsertBigramStat(entry);
        }
      } catch (err) {
        console.warn("TypeBrush Exam: failed saving attempt locally:", err);
      }
    },
    [layout]
  );

  const finalizeExam = useCallback(
    (submittedByTimer = false) => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (!passage) return;

      const elapsedSeconds = startedAtRef.current
        ? Math.min(preset.durationSeconds, Math.max(1, (Date.now() - startedAtRef.current) / 1000))
        : preset.durationSeconds;

      const result = evaluateExamAttempt({
        presetId: preset.id,
        language,
        category,
        deoVariant: preset.id === "ssc-chsl-deo" ? deoVariant : undefined,
        referenceText: passage.text,
        typedText: typedTextRef.current,
        elapsedSeconds: submittedByTimer ? preset.durationSeconds : elapsedSeconds,
        submittedByTimer,
        backspaceCount: backspaceCountRef.current,
        backspaceLocked: backspaceLockedRef.current
      });

      setEvaluation(result);
      setPhase("COMPLETED");

      trackExamTestComplete({
        preset: result.presetId,
        language: result.language,
        layout,
        passed: result.verdict === "PASS",
        backspaceLocked: result.backspaceLocked
      });

      void flushBigramsAndSaveAttempt(result);
    },
    [
      passage,
      preset,
      language,
      category,
      deoVariant,
      layout,
      flushBigramsAndSaveAttempt
    ]
  );

  // Countdown timer
  useEffect(() => {
    if (phase !== "RUNNING") return;
    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          finalizeExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [phase, finalizeExam]);

  const startExamIfIdle = useCallback(() => {
    if (phase !== "IDLE") return;
    setPhase("RUNNING");
    startedAtRef.current = Date.now();
    trackExamTestStart({ preset: preset.id, language, layout, category });
  }, [phase, preset.id, language, layout, category]);

  const resetExam = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPhase("IDLE");
    setTypedText("");
    typedTextRef.current = "";
    setSecondsRemaining(preset.durationSeconds);
    setBackspaceCount(0);
    backspaceCountRef.current = 0;
    setEvaluation(null);
    startedAtRef.current = null;
    lastKeyTimeRef.current = null;
    lastKeyCharRef.current = null;
    bigramBufferRef.current = [];
    if (hindiComposer) {
      hindiComposer.reset();
    }
    if (onImeWarning) onImeWarning(false);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [preset.durationSeconds, hindiComposer, onImeWarning]);

  const handleQuickInsert = useCallback(
    (glyph) => {
      if (phase === "COMPLETED" || !passage) return;
      startExamIfIdle();
      if (hindiComposer) {
        const nextVal = hindiComposer.insertLiteral(glyph);
        setTypedText(nextVal);
      } else {
        setTypedText((prev) => prev + glyph);
      }
      inputRef.current?.focus();
    },
    [phase, passage, startExamIfIdle, hindiComposer]
  );

  const recordBigram = (charStr) => {
    const now = performance.now();
    if (
      charStr &&
      charStr.length === 1 &&
      lastKeyCharRef.current &&
      lastKeyTimeRef.current !== null &&
      passage
    ) {
      const latencyMs = Math.min(2000, Math.round(now - lastKeyTimeRef.current));
      const pos = typedTextRef.current.length;
      const expected = passage.text[pos];
      const isError = expected !== undefined && expected !== charStr;
      bigramBufferRef.current.push({
        pair: `${lastKeyCharRef.current}${charStr}`.toLowerCase(),
        latencyMs,
        isError
      });
    }
    lastKeyTimeRef.current = now;
    if (charStr && charStr.length === 1) {
      lastKeyCharRef.current = charStr;
    }
  };

  const handleKeyDown = (e) => {
    if (onShiftChange && e.key === "Shift") {
      onShiftChange(true);
    }

    if (phase === "COMPLETED") return;

    // Backspace Lock enforcement
    if (e.key === "Backspace" || e.key === "Delete") {
      if (backspaceLockedRef.current) {
        e.preventDefault();
        return;
      }
      setBackspaceCount((prev) => prev + 1);
    }

    // Preserve Tab for paragraph indentation rules
    if (e.key === "Tab") {
      e.preventDefault();
      startExamIfIdle();
      if (hindiComposer) {
        const res = hindiComposer.handleKey({
          code: e.code,
          key: e.key,
          shiftKey: e.shiftKey
        });
        setTypedText(res.value);
      } else {
        setTypedText((prev) => prev + "\t");
      }
      return;
    }

    // Hindi physical-key remapping
    if (hindiComposer) {
      const res = hindiComposer.handleKey({
        code: e.code,
        key: e.key,
        shiftKey: e.shiftKey,
        ctrlKey: e.ctrlKey,
        altKey: e.altKey,
        metaKey: e.metaKey,
        isComposing: e.nativeEvent?.isComposing,
        keyCode: e.keyCode
      });

      if (res.imeWarning && onImeWarning) {
        onImeWarning(true);
        return;
      }
      if (res.handled) {
        e.preventDefault();
        startExamIfIdle();
        if (res.inserted) recordBigram(res.inserted);
        setTypedText(res.value);
      }
      return;
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      startExamIfIdle();
      recordBigram(e.key);
    }
  };

  const handleKeyUp = (e) => {
    if (onShiftChange && e.key === "Shift") {
      onShiftChange(false);
    }
  };

  const handleNativeChange = (e) => {
    if (hindiComposer) return; // Hindi input is controlled via composer handleKey
    startExamIfIdle();
    setTypedText(e.target.value);
  };

  const handleNextPassage = () => {
    if (manifest.length <= 1) {
      resetExam();
      return;
    }
    const currentIdx = manifest.findIndex((m) => m.id === selectedPassageId);
    const nextIdx = (currentIdx + 1) % manifest.length;
    setLoadingPassage(true);
    setSelectedPassageId(manifest[nextIdx].id);
    resetExam();
  };

  const liveElapsedMinutes = Math.max(
    1 / 60,
    (preset.durationSeconds - secondsRemaining) / 60
  );
  const liveGrossWpm =
    phase === "IDLE" || typedText.length === 0
      ? 0
      : Math.round(typedText.length / 5 / liveElapsedMinutes);

  if (phase === "COMPLETED" && evaluation) {
    return (
      <ExamResultReview
        result={evaluation}
        layout={layout}
        passageTitle={passage?.title || ""}
        fontClassName={fontClassName}
        onRetry={resetExam}
        onNewPassage={handleNextPassage}
      />
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* Pre-Test Controls Bar */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.9rem",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0.9rem 1rem",
          backgroundColor: "var(--surface-color)",
          border: "1px solid var(--border-color)",
          borderRadius: "12px"
        }}
      >
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel
              id={`${fieldId}-category-label`}
              htmlFor={`${fieldId}-category-input`}
              sx={{ color: "var(--sub-color)", "&.Mui-focused": { color: "var(--accent-color)" } }}
            >
              Category
            </InputLabel>
            <Select
              labelId={`${fieldId}-category-label`}
              id={`${fieldId}-category`}
              inputProps={{ id: `${fieldId}-category-input` }}
              name="examCategory"
              label="Category"
              value={category}
              disabled={phase === "RUNNING"}
              onChange={(e) => setCategory(e.target.value)}
              sx={{
                color: "var(--main-color)",
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--border-color)" },
                "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--accent-color)" },
                "& .MuiSelect-icon": { color: "var(--sub-color)" }
              }}
            >
              <MenuItem value="UR">UR ({preset.maxErrorPercent.UR}%)</MenuItem>
              <MenuItem value="OBC_EWS">OBC / EWS ({preset.maxErrorPercent.OBC_EWS}%)</MenuItem>
              <MenuItem value="SC_ST">SC / ST ({preset.maxErrorPercent.SC_ST}%)</MenuItem>
            </Select>
          </FormControl>

          {preset.id === "ssc-chsl-deo" && (
            <FormControl size="small" sx={{ minWidth: 145 }}>
              <InputLabel
                id={`${fieldId}-deo-label`}
                htmlFor={`${fieldId}-deo-input`}
                sx={{ color: "var(--sub-color)", "&.Mui-focused": { color: "var(--accent-color)" } }}
              >
                Target Speed
              </InputLabel>
              <Select
                labelId={`${fieldId}-deo-label`}
                id={`${fieldId}-deo`}
                inputProps={{ id: `${fieldId}-deo-input` }}
                name="deoTargetSpeed"
                label="Target Speed"
                value={deoVariant}
                disabled={phase === "RUNNING"}
                onChange={(e) => setDeoVariant(e.target.value)}
                sx={{
                  color: "var(--main-color)",
                  "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--border-color)" },
                  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--accent-color)" },
                  "& .MuiSelect-icon": { color: "var(--sub-color)" }
                }}
              >
                <MenuItem value="8000-kdph">8,000 KDPH</MenuItem>
                <MenuItem value="15000-kdph">15,000 KDPH</MenuItem>
              </Select>
            </FormControl>
          )}

          {manifest.length > 0 && (
            <FormControl size="small" sx={{ minWidth: 210, maxWidth: 280 }}>
              <InputLabel
                id={`${fieldId}-passage-label`}
                htmlFor={`${fieldId}-passage-input`}
                sx={{ color: "var(--sub-color)", "&.Mui-focused": { color: "var(--accent-color)" } }}
              >
                Passage
              </InputLabel>
              <Select
                labelId={`${fieldId}-passage-label`}
                id={`${fieldId}-passage`}
                inputProps={{ id: `${fieldId}-passage-input` }}
                name="examPassage"
                label="Passage"
                value={selectedPassageId}
                disabled={phase === "RUNNING"}
                onChange={(e) => {
                  setLoadingPassage(true);
                  setSelectedPassageId(e.target.value);
                  resetExam();
                }}
                sx={{
                  color: "var(--main-color)",
                  "& .MuiOutlinedInput-notchedOutline": { borderColor: "var(--border-color)" },
                  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--accent-color)" },
                  "& .MuiSelect-icon": { color: "var(--sub-color)" }
                }}
              >
                {manifest.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.title} ({item.wordCount}w)
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: "0.4rem 1rem", alignItems: "center" }}>
          <FormControlLabel
            control={
              <Switch
                id={`${fieldId}-highlight-off`}
                name="highlightOff"
                size="small"
                checked={highlightOff}
                onChange={(e) => setHighlightOff(e.target.checked)}
              />
            }
            label={<Typography sx={{ fontSize: "0.8rem" }}>Highlight Off</Typography>}
          />
          <FormControlLabel
            control={
              <Switch
                id={`${fieldId}-backspace-lock`}
                name="backspaceLocked"
                size="small"
                checked={backspaceLocked}
                disabled={phase === "RUNNING"}
                onChange={(e) => setBackspaceLocked(e.target.checked)}
              />
            }
            label={<Typography sx={{ fontSize: "0.8rem" }}>Backspace Lock</Typography>}
          />
          <FormControlLabel
            control={
              <Switch
                id={`${fieldId}-hide-wpm`}
                name="hideGrossWpm"
                size="small"
                checked={hideGrossWpm}
                onChange={(e) => setHideGrossWpm(e.target.checked)}
              />
            }
            label={<Typography sx={{ fontSize: "0.8rem" }}>Hide WPM</Typography>}
          />
        </Box>
      </Box>

      {/* RRB Disclaimer Tooltip Banner */}
      {preset.showRrbDisclaimer && preset.rrbDisclaimerText && (
        <Alert
          severity="info"
          sx={{ borderRadius: "10px", fontSize: "0.85rem", py: 0.5 }}
          action={
            <Tooltip title={preset.rrbDisclaimerText} arrow>
              <span style={{ display: "inline-flex", cursor: "help", padding: "6px" }}>
                <AppIcon name="info" size={18} />
              </span>
            </Tooltip>
          }
        >
          <strong>Scoring note:</strong> Shared SSC Full/Half engine (hover info icon for official RRB 5% / 10× penalty rule).
        </Alert>
      )}

      {TopSlotComponent ? (
        <TopSlotComponent onInsert={handleQuickInsert} fontClassName={fontClassName} />
      ) : null}

      {/* Live Telemetry Bar */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          padding: "0.75rem 1rem",
          backgroundColor: "var(--surface-color)",
          border: "1px solid var(--border-color)",
          borderRadius: "12px"
        }}
      >
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
          <Chip
            label={formatTimer(secondsRemaining)}
            sx={{
              fontFamily: "var(--font-mono)",
              fontWeight: 700,
              fontSize: "1rem",
              backgroundColor: secondsRemaining <= 60 ? "rgba(239,68,68,0.14)" : "var(--accent-sec)",
              color: secondsRemaining <= 60 ? "#dc2626" : "var(--accent-color)"
            }}
          />
          <Typography sx={{ fontSize: "0.88rem", color: "var(--main-color)" }}>
            <strong>KD:</strong> {typedText.length}
          </Typography>
          {!hideGrossWpm && (
            <Typography sx={{ fontSize: "0.88rem", color: "var(--main-color)" }}>
              <strong>Gross WPM:</strong> {liveGrossWpm}
            </Typography>
          )}
          <Typography sx={{ fontSize: "0.88rem", color: "var(--main-color)" }}>
            <strong>Backspaces:</strong> {backspaceCount}
            {backspaceLocked ? " (Locked)" : ""}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: "0.5rem" }}>
          <Button
            size="small"
            variant="outlined"
            onClick={resetExam}
            sx={{
              textTransform: "none",
              color: "var(--main-color)",
              borderColor: "var(--border-color)",
              "&:hover": { borderColor: "var(--accent-color)", color: "var(--accent-color)" }
            }}
          >
            Restart
          </Button>
          <Button
            size="small"
            variant="contained"
            disabled={phase === "IDLE" && typedText.length === 0}
            onClick={() => finalizeExam(false)}
            sx={{
              textTransform: "none",
              backgroundColor: "var(--accent-color)",
              color: "var(--on-accent)",
              "&:hover": { backgroundColor: "var(--accent-hover)" },
              "&.Mui-disabled": {
                backgroundColor: "var(--sub-alt-color)",
                color: "var(--sub-color)",
                border: "1px solid var(--border-color)"
              }
            }}
          >
            Submit &amp; Evaluate
          </Button>
        </Box>
      </Box>

      {/* Split-Screen Exam Workspace */}
      {loadError ? (
        <Alert
          severity="error"
          action={
            <Button
              size="small"
              color="inherit"
              onClick={() => {
                setLoadError("");
                setLoadingPassage(true);
                setReloadTick((t) => t + 1);
              }}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Retry
            </Button>
          }
          sx={{ borderRadius: "12px" }}
        >
          {loadError}
        </Alert>
      ) : loadingPassage || !passage ? (
        <Box
          role="status"
          aria-label="Loading exam passage"
          sx={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <Skeleton variant="rounded" height={220} sx={{ borderRadius: "12px" }} />
          <Skeleton variant="rounded" height={200} sx={{ borderRadius: "12px" }} />
        </Box>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
          {/* Top Pane: Scrollable Reference Passage */}
          <Box
            sx={{
              backgroundColor: "var(--surface-color)",
              border: "1px solid var(--border-color)",
              borderRadius: "12px",
              padding: "1.1rem 1.25rem",
              maxHeight: "260px",
              overflowY: "auto"
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1, flexWrap: "wrap", gap: "0.5rem" }}>
              <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--sub-color)" }}>
                Reference passage: {passage.title} ({passage.wordCount} words)
              </Typography>
              {!highlightOff && (
                <Typography sx={{ fontSize: "0.75rem", color: "var(--accent-color)", fontWeight: 600 }}>
                  Practice feedback enabled
                </Typography>
              )}
            </Box>
            <MemoizedPassagePane text={passage.text} fontClassName={fontClassName} />
          </Box>

          {/* Bottom Pane: Plain Exam Typing Box */}
          <Box
            sx={{
              backgroundColor: "var(--surface-color)",
              border: "1px solid var(--border-color)",
              borderRadius: "12px",
              padding: "0.85rem",
              transition: "border-color 300ms cubic-bezier(0.22, 1, 0.36, 1)",
              "&:focus-within": {
                outline: "2px solid var(--accent-color)",
                outlineOffset: "2px",
                borderColor: "var(--accent-color)"
              }
            }}
          >
            <textarea
              id={`${fieldId}-exam-input`}
              name="examTypingInput"
              ref={inputRef}
              value={typedText}
              onChange={handleNativeChange}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              onPaste={(e) => e.preventDefault()}
              onDrop={(e) => e.preventDefault()}
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="off"
              autoComplete="off"
              className={fontClassName}
              aria-label="Exam typing area"
              placeholder={
                language === "hi"
                  ? "यहाँ टाइप करना शुरू करें (English US QWERTY कीबोर्ड उपयोग करें)..."
                  : "Start typing the passage above here. Timer starts on your first keystroke..."
              }
              style={{
                width: "100%",
                minHeight: "200px",
                resize: "vertical",
                border: "none",
                outline: "none",
                backgroundColor: "transparent",
                color: "var(--main-color)",
                fontSize: "1.05rem",
                lineHeight: 1.8,
                fontFamily: language === "hi" ? undefined : "var(--font-mono)"
              }}
            />
          </Box>
        </Box>
      )}

      {bottomSlot}
    </Box>
  );
}
