import Link from "next/link";
import ExamSimulator from "@/components/exam/ExamSimulator";
import ExamReadinessWidget from "@/components/exam/ExamReadinessWidget";
import ExamRouteGuide from "@/components/exam/ExamRouteGuide";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "Government Exam Typing Test Simulator: SSC, RRB & High Court | TypeBrush",
  description:
    "Free Indian government exam typing test simulator for SSC CGL DEST, SSC CHSL LDC/DEO, RRB NTPC, and Hindi Mangal / Kruti Dev with Full/Half mistake evaluation.",
  alternates: {
    canonical: `${SITE_URL}/exam`
  },
  openGraph: {
    title: "Government Exam Typing Test Simulator: SSC, RRB & High Court | TypeBrush",
    description:
      "Practice authentic SSC, RRB NTPC, and Hindi typing skill tests online with official Full/Half mistake evaluation and PDF scorecards.",
    url: `${SITE_URL}/exam`,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website"
  }
};

const EXAM_CARDS = [
  {
    href: "/ssc-chsl-typing-test",
    title: "SSC CHSL (LDC / JSA & DEO)",
    detail: "10 min · 35 WPM (UR 7%, Reserved 10%) or 15 min DEO"
  },
  {
    href: "/ssc-cgl-typing-test",
    title: "SSC CGL Tier-2 (DEST)",
    detail: "15 min · ~2,000 Key Depressions (UR 20% / OBC-EWS 25% / SC-ST 30%)"
  },
  {
    href: "/rrb-ntpc-typing-test",
    title: "RRB NTPC / State Court",
    detail: "10 min · 30 WPM Eng / 25 WPM Hindi · Backspace Lock ON"
  },
  {
    href: "/hindi-typing-test",
    title: "Hindi Typing (Mangal & Kruti Dev)",
    detail: "Remington Gail, Inscript & Kruti Dev 010 keymap in browser"
  }
];

const CUTOFF_ROWS = [
  { track: "SSC CHSL (LDC / JSA)", duration: "10 min", target: "35 WPM Eng / 30 WPM Hi", cutoff: "UR 7% | Reserved 10%" },
  { track: "SSC CHSL (DEO)", duration: "15 min", target: "8,000 or 15,000 KDPH", cutoff: "UR 5% | Reserved 7%" },
  { track: "SSC CGL Tier-2 (DEST)", duration: "15 min", target: "~2,000 Key Depressions", cutoff: "UR 20% | OBC/EWS 25% | SC/ST 30%" },
  { track: "RRB NTPC / State Court", duration: "10 min", target: "30 WPM Eng / 25 WPM Hi", cutoff: "5% max (configurable)" }
];

const FAQS = [
  {
    question: "How does TypeBrush evaluate Full and Half mistakes?",
    answer:
      "TypeBrush aligns your typed words against the master passage using a sequence diff algorithm so a single skipped word never cascades errors. Omissions, extra words, substitutions, spellings, and repetitions count as Full Mistakes (1.0), while spacing, capitalization, punctuation, transposition, and indentation count as Half Mistakes (0.5)."
  },
  {
    question: "Is registration or payment required for Exam Mode?",
    answer:
      "No. All exam presets, Hindi typing layouts, mistake breakdowns, and PDF scorecards work 100% client-side with zero sign-up required. Your mock history saves locally in your browser."
  },
  {
    question: "What happens if the timer reaches 00:00 while I am mid-word?",
    answer:
      "The simulator auto-submits cleanly and ignores the single partially-typed word currently in progress at 00:00. Any remaining unreached words after that point count as omissions under the master-passage denominator."
  }
];

export default function ExamHubPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
          Government Exam Typing Test Simulator
        </h1>
        <p style={{ color: "var(--text-color)", opacity: 0.85, lineHeight: 1.65 }}>
          Authentic, ad-free typing skill test simulators for SSC CGL DEST, SSC CHSL LDC/DEO, RRB
          NTPC, and Hindi exams with split-screen layout, Backspace Lock, Full/Half mistake
          evaluation, and downloadable PDF scorecards.
        </p>
      </div>

      <section
        aria-label="Exam tracks"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          gap: "1rem"
        }}
      >
        {EXAM_CARDS.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="card"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.4rem",
              textDecoration: "none",
              color: "inherit"
            }}
          >
            <strong style={{ fontSize: "1.02rem", color: "var(--accent-color)" }}>
              {card.title}
            </strong>
            <span style={{ fontSize: "0.85rem", color: "var(--sub-color)", lineHeight: 1.5 }}>
              {card.detail}
            </span>
          </Link>
        ))}
      </section>

      <ExamSimulator presetId="ssc-chsl-ldc" language="en" />

      <ExamReadinessWidget />

      {/* Worked Example */}
      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
        <h2 style={{ fontSize: "1.3rem", margin: 0, color: "var(--main-color)" }}>
          Worked example: Full and Half mistake scoring
        </h2>
        <p style={{ fontSize: "0.95rem", lineHeight: 1.6, margin: 0 }}>
          Suppose the reference sentence has 7 words:
        </p>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.9rem",
            padding: "0.9rem 1rem",
            borderRadius: "10px",
            border: "1px solid var(--border-color)",
            backgroundColor: "var(--bg-color)",
            lineHeight: 1.7
          }}
        >
          Reference: India conducts skill tests for clerical posts.
          <br />
          Typed: india conducts skill test forclerical posts.
        </div>
        <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.92rem", lineHeight: 1.65 }}>
          <li>
            <code>india</code> instead of <code>India</code> counts as a Half Mistake (0.5) because only the capital letter changed.
          </li>
          <li>
            <code>test</code> instead of <code>tests</code> counts as a Full Mistake (1.0) because a letter is missing.
          </li>
          <li>
            <code>forclerical</code> instead of <code>for clerical</code> counts as a Half Mistake (0.5) because the space is missing.
          </li>
          <li>
            Total mistakes equal 2.0 (0.5 + 1.0 + 0.5). Error percentage against the 7-word master passage is 28.57%.
          </li>
        </ul>
      </section>

      <ExamRouteGuide
        currentPath="/exam"
        breadcrumbName="Exam Hub"
        rulesIntro="All four official presets share our strict exam-mode interface: live highlighting OFF by default, copy/paste disabled, browser spellcheck off, and sequence-aligned Full/Half mistake evaluation."
        cutoffRows={CUTOFF_ROWS}
        faqs={FAQS}
      />
    </div>
  );
}
