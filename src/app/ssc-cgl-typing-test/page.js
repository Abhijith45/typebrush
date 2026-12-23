import ExamSimulator from "@/components/exam/ExamSimulator";
import ExamRouteGuide from "@/components/exam/ExamRouteGuide";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "SSC CGL Typing Test Online (Tier-2 DEST Practice) | TypeBrush",
  description:
    "Free SSC CGL Tier-2 DEST typing test online. 15-minute English passage simulator (~2,000 key depressions) with UR 20%, OBC/EWS 25%, and SC/ST 30% Full/Half mistake evaluation.",
  alternates: {
    canonical: `${SITE_URL}/ssc-cgl-typing-test`
  },
  openGraph: {
    title: "SSC CGL Typing Test Online (Tier-2 DEST Practice) | TypeBrush",
    description:
      "Practice SSC CGL Tier-2 DEST with authentic 15-minute passages, strict Highlight-Off mode, Full/Half mistake diff, and PDF scorecards.",
    url: `${SITE_URL}/ssc-cgl-typing-test`,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website"
  }
};

const CUTOFF_ROWS = [
  { track: "SSC CGL Tier-2 DEST (UR)", duration: "15 min", target: "~2,000 KD (27 WPM)", cutoff: "20% max error" },
  { track: "SSC CGL Tier-2 DEST (OBC / EWS)", duration: "15 min", target: "~2,000 KD (27 WPM)", cutoff: "25% max error" },
  { track: "SSC CGL Tier-2 DEST (SC / ST / Others)", duration: "15 min", target: "~2,000 KD (27 WPM)", cutoff: "30% max error" }
];

const FAQS = [
  {
    question: "How many key depressions are required in SSC CGL Tier-2 DEST?",
    answer:
      "SSC CGL Tier-2 Data Entry Speed Test (DEST) requires approximately 2,000 key depressions in 15 minutes in English (~27 WPM gross speed)."
  },
  {
    question: "What is the error percentage limit for SSC CGL DEST?",
    answer:
      "For general posts, the maximum permissible error is typically 20% for UR, 25% for OBC/EWS, and 30% for all other categories (stricter cutoffs apply to certain posts such as Tax Assistant or AEO per the official notification)."
  },
  {
    question: "Is Backspace allowed in SSC CGL typing test?",
    answer:
      "Yes, Backspace is allowed during the SSC CGL DEST exam, though overusing it reduces speed. TypeBrush counts your total Backspaces even when unlocked so you can track correction overhead."
  }
];

export default function SscCglTypingTestPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
          SSC CGL Typing Test Online (Tier-2 DEST)
        </h1>
        <p style={{ color: "var(--text-color)", opacity: 0.85, lineHeight: 1.65 }}>
          Simulate the 15-minute SSC CGL Tier-2 DEST skill test with realistic government-style
          English passages (~2,000 key depressions), live highlighting turned off, category error
          cutoffs, and exact Full/Half mistake evaluation.
        </p>
      </div>

      <ExamSimulator presetId="ssc-cgl-dest" language="en" />

      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
        <h2 style={{ fontSize: "1.25rem", margin: 0, color: "var(--main-color)" }}>
          Why train below 5% error even with a 20% UR cutoff
        </h2>
        <p style={{ fontSize: "0.95rem", lineHeight: 1.65, margin: 0 }}>
          Some posts filled through SSC CGL apply stricter error rules than the baseline 20% cutoff mentioned for general eligibility. Practicing steadily under 5% error at 30 WPM or above leaves margin for nervous mistakes on test day.
        </p>
      </section>

      <ExamRouteGuide
        currentPath="/ssc-cgl-typing-test"
        breadcrumbName="SSC CGL Typing Test"
        rulesTitle="SSC CGL Tier-2 DEST Rules & Error Cutoffs"
        rulesIntro="In SSC CGL Tier-2 DEST, accuracy is evaluated against the master passage using Full (1.0) and Half (0.5) mistake penalties. Select your category above before starting to verify PASS/FAIL automatically."
        cutoffRows={CUTOFF_ROWS}
        faqs={FAQS}
      />
    </div>
  );
}
