import { SITE_DOMAIN, SITE_URL } from "@/lib/siteConfig";

/**
 * Render shaped Hindi Unicode text cleanly to a PNG data URL via native Canvas
 * (jsPDF built-in Helvetica cannot shape Devanagari conjuncts/matras).
 */
async function renderHindiSnapshotToPng(lines) {
  if (typeof document === "undefined") return null;
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1200;
  const lineHeight = 36;
  const height = Math.max(80, lines.length * lineHeight + 36);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, width - 2, height - 2);

  ctx.fillStyle = "#0f172a";
  ctx.font = '500 22px "Noto Sans Devanagari", "Nirmala UI", sans-serif';
  ctx.textBaseline = "top";

  lines.forEach((line, idx) => {
    ctx.fillText(line, 24, 18 + idx * lineHeight, width - 48);
  });

  return { dataUrl: canvas.toDataURL("image/png"), width, height };
}

/**
 * Generate and download an A4 Exam Mode PDF Scorecard (separate from V1 generateScorecard.js).
 */
export async function generateExamScorecard({ result, candidateName = "Aspirant", layout = "qwerty", passageTitle = "" }) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const pageWidth = 210;
  const pageHeight = 297;
  const safeName = (candidateName || "Aspirant").trim() || "Aspirant";
  const fileSlug = safeName.replace(/[^a-zA-Z0-9\s-]/g, "").trim().replace(/\s+/g, "-") || "Aspirant";
  const dateLabel = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  // Background & border
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, pageWidth, pageHeight, "F");
  doc.setDrawColor(174, 74, 43); // Terracotta #AE4A2B
  doc.setLineWidth(0.6);
  doc.roundedRect(12, 12, pageWidth - 24, pageHeight - 24, 4, 4, "S");

  // Brand header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42);
  doc.text("Type", 105, 29, { align: "right" });
  doc.setTextColor(174, 74, 43);
  doc.text("Brush", 105, 29, { align: "left" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`${SITE_DOMAIN}  |  Government Exam Typing Scorecard`, 105, 36, { align: "center" });

  // Verdict badge
  const isPass = result.verdict === "PASS";
  doc.setFillColor(isPass ? 236 : 254, isPass ? 253 : 242, isPass ? 245 : 242);
  doc.setDrawColor(isPass ? 16 : 239, isPass ? 185 : 68, isPass ? 129 : 68);
  doc.roundedRect(65, 44, 80, 15, 6, 6, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(isPass ? 4 : 185, isPass ? 120 : 28, isPass ? 87 : 28);
  doc.text(`VERDICT: ${result.verdict}`, 105, 53.5, { align: "center" });

  // Meta details
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(30, 41, 59);
  let y = 72;
  const metaRows = [
    ["Candidate", safeName],
    ["Exam Preset", `${result.presetName} (${result.presetId})`],
    ["Category / Language", `${result.category.replace("_", "/")}  |  ${result.language === "hi" ? "Hindi" : "English"} (${layout})`],
    ["Date", dateLabel]
  ];
  for (const [label, value] of metaRows) {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, 24, y);
    doc.setFont("helvetica", "normal");
    doc.text(String(value), 72, y);
    y += 8;
  }

  // Metrics Grid
  y += 6;
  const cards = [
    ["Key Depressions", String(result.totalKeyDepressions)],
    ["Gross WPM", String(result.grossWPM)],
    ["Net WPM", String(result.netWPM)],
    ["Error % (Master)", `${result.errorPercentage}% (Max ${result.maxAllowedErrorPercent}%)`],
    ["Full Mistakes (1.0)", String(result.fullMistakes)],
    ["Half Mistakes (0.5)", String(result.halfMistakes)],
    ["Total Mistakes", String(result.totalMistakes)],
    ["Backspaces", `${result.backspaceCount}${result.backspaceLocked ? " (Locked)" : ""}`]
  ];

  const colW = 78;
  const rowH = 19;
  cards.forEach(([label, val], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 22 + col * (colW + 10);
    const cy = y + row * (rowH + 5);

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, cy, colW, rowH, 2.5, 2.5, "FD");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(label, x + 5, cy + 7);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(val, x + 5, cy + 14.5);
  });

  y += 4 * (rowH + 5) + 8;

  // Mistake Breakdown
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("Mistake Classification Summary", 24, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const c = result.countsByReason;
  doc.text(
    `Omissions: ${c.omission}  |  Extra: ${c.extra}  |  Repetition: ${c.repetition}  |  Spelling: ${c.spelling}  |  Substitution: ${c.substitution}`,
    24,
    y
  );
  y += 6;
  doc.text(
    `Spacing: ${c.spacing}  |  Capitalization: ${c.capitalization}  |  Punctuation: ${c.punctuation}  |  Transposition: ${c.transposition}  |  Indentation: ${c.indentation}`,
    24,
    y
  );
  y += 10;

  // Optional Hindi Unicode passage title snapshot rendered via Canvas
  if (result.language === "hi" && passageTitle) {
    const snap = await renderHindiSnapshotToPng([
      `अभ्यास गद्यांश: ${passageTitle}`,
      `लेआउट: ${layout} | कुल शब्द: ${result.totalWordsInPassage}`
    ]);
    if (snap) {
      const renderW = 162;
      const renderH = (snap.height / snap.width) * renderW;
      doc.addImage(snap.dataUrl, "PNG", 24, y, renderW, renderH);
      y += renderH + 8;
    }
  } else if (passageTitle) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(`Passage: ${passageTitle} (${result.totalWordsInPassage} words)`, 24, y);
    y += 8;
  }

  // Disclaimer note
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(100, 116, 139);
  const formulaNote =
    "Formula: Error % = (Full + 0.5 x Half) / Master Passage Words x 100. Incomplete word in progress at 00:00 is ignored.";
  doc.text(formulaNote, 24, y, { maxWidth: 162 });
  if (result.showRrbDisclaimer && result.rrbDisclaimerText) {
    y += 10;
    doc.text(result.rrbDisclaimerText, 24, y, { maxWidth: 162 });
  }

  // Footer
  doc.setFontSize(9);
  doc.setTextColor(174, 74, 43);
  doc.text(`Generated by TypeBrush (${SITE_URL})`, 105, 276, { align: "center" });

  doc.save(`TypeBrush-${result.presetId}-${fileSlug}.pdf`);
}
