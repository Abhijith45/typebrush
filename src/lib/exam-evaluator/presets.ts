export type ExamPresetId =
  | "ssc-chsl-ldc"
  | "ssc-chsl-deo"
  | "ssc-cgl-dest"
  | "rrb-ntpc";

export type ExamCategory = "UR" | "OBC_EWS" | "SC_ST";

export type ExamLanguage = "en" | "hi";

export type DeoVariant = "8000-kdph" | "15000-kdph";

export interface ExamPreset {
  id: ExamPresetId;
  name: string;
  shortName: string;
  durationSeconds: number;
  durationMinutes: number;
  targetSpeedWpm: Record<ExamLanguage, number | null>;
  targetKeyDepressions: Record<ExamLanguage, number>;
  deoTargets?: Record<DeoVariant, number>;
  maxErrorPercent: Record<ExamCategory, number>;
  backspaceLockedDefault: boolean;
  supportedLanguages: ExamLanguage[];
  showRrbDisclaimer: boolean;
  rrbDisclaimerText?: string;
  specialRules: string[];
}

export const RRB_DISCLAIMER_TEXT =
  "Practice scoring uses the shared SSC Full/Half Mistake engine for consistency. Official RRB NTPC notices apply a 5% ignorable mistakes rule with a 10× penalty on excess mistakes when computing Net WPM.";

export const EXAM_PRESETS: Record<ExamPresetId, ExamPreset> = {
  "ssc-chsl-ldc": {
    id: "ssc-chsl-ldc",
    name: "SSC CHSL (LDC / JSA)",
    shortName: "CHSL LDC",
    durationSeconds: 600,
    durationMinutes: 10,
    targetSpeedWpm: { en: 35, hi: 30 },
    targetKeyDepressions: { en: 1750, hi: 1500 },
    maxErrorPercent: {
      UR: 7,
      OBC_EWS: 10,
      SC_ST: 10
    },
    backspaceLockedDefault: false,
    supportedLanguages: ["en", "hi"],
    showRrbDisclaimer: false,
    specialRules: ["Full/Half Mistake rules", "Master passage word count denominator"]
  },
  "ssc-chsl-deo": {
    id: "ssc-chsl-deo",
    name: "SSC CHSL (DEO)",
    shortName: "CHSL DEO",
    durationSeconds: 900,
    durationMinutes: 15,
    targetSpeedWpm: { en: null, hi: null },
    targetKeyDepressions: { en: 2000, hi: 2000 },
    deoTargets: {
      "8000-kdph": 2000,
      "15000-kdph": 3750
    },
    maxErrorPercent: {
      UR: 5,
      OBC_EWS: 7,
      SC_ST: 7
    },
    backspaceLockedDefault: false,
    supportedLanguages: ["en"],
    showRrbDisclaimer: false,
    specialRules: [
      "8,000 KDPH (~2,000 KD) or 15,000 KDPH (~3,750 KD)",
      "Full/Half Mistake rules"
    ]
  },
  "ssc-cgl-dest": {
    id: "ssc-cgl-dest",
    name: "SSC CGL Tier-2 (DEST)",
    shortName: "CGL DEST",
    durationSeconds: 900,
    durationMinutes: 15,
    targetSpeedWpm: { en: 27, hi: null },
    targetKeyDepressions: { en: 2000, hi: 2000 },
    maxErrorPercent: {
      UR: 20,
      OBC_EWS: 25,
      SC_ST: 30
    },
    backspaceLockedDefault: false,
    supportedLanguages: ["en"],
    showRrbDisclaimer: false,
    specialRules: ["~2,000 Key Depressions (English)", "Full/Half Mistake rules"]
  },
  "rrb-ntpc": {
    id: "rrb-ntpc",
    name: "RRB NTPC / State Court",
    shortName: "RRB NTPC",
    durationSeconds: 600,
    durationMinutes: 10,
    targetSpeedWpm: { en: 30, hi: 25 },
    targetKeyDepressions: { en: 1500, hi: 1250 },
    maxErrorPercent: {
      UR: 5,
      OBC_EWS: 5,
      SC_ST: 5
    },
    backspaceLockedDefault: true,
    supportedLanguages: ["en", "hi"],
    showRrbDisclaimer: true,
    rrbDisclaimerText: RRB_DISCLAIMER_TEXT,
    specialRules: [
      "Backspace Lock ON by default",
      "Shared Full/Half Mistake engine with official RRB disclaimer"
    ]
  }
};

export function getExamPreset(id: ExamPresetId): ExamPreset {
  const preset = EXAM_PRESETS[id];
  if (!preset) {
    throw new Error(`Unknown exam preset: ${String(id)}`);
  }
  return preset;
}

export function getMaxErrorPercent(preset: ExamPreset, category: ExamCategory): number {
  return preset.maxErrorPercent[category];
}

export function getTargetKeyDepressions(
  preset: ExamPreset,
  language: ExamLanguage,
  deoVariant?: DeoVariant
): number {
  if (preset.id === "ssc-chsl-deo" && deoVariant && preset.deoTargets) {
    return preset.deoTargets[deoVariant];
  }
  return preset.targetKeyDepressions[language];
}
