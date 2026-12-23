import ExamSimulator from "@/components/exam/ExamSimulator";
import ExamRouteGuide from "@/components/exam/ExamRouteGuide";
import { RRB_DISCLAIMER_TEXT } from "@/lib/exam-evaluator";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "RRB NTPC Typing Test Online (Backspace Lock Mode) | TypeBrush",
  description:
    "Free RRB NTPC & State Court typing test online with Backspace Lock enabled by default. 10-minute 30 WPM simulator with Full/Half mistake evaluation and transparent RRB rule note.",
  alternates: {
    canonical: `${SITE_URL}/rrb-ntpc-typing-test`
  },
  openGraph: {
    title: "RRB NTPC Typing Test Online (Backspace Lock Mode) | TypeBrush",
    description:
      "Practice RRB NTPC typing skill test without Backspace. 10-minute exam simulator with 5% cutoff and downloadable PDF scorecard.",
    url: `${SITE_URL}/rrb-ntpc-typing-test`,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website"
  }
};

const CUTOFF_ROWS = [
  { track: "RRB NTPC (English)", duration: "10 min", target: "30 WPM (1,500 KD)", cutoff: "5% max error (Backspace Lock ON)" },
  { track: "RRB NTPC (Hindi)", duration: "10 min", target: "25 WPM (1,250 KD)", cutoff: "5% max error (Backspace Lock ON)" }
];

const FAQS = [
  {
    question: "Is Backspace disabled in the RRB NTPC typing skill test?",
    answer:
      "In RRB NTPC and several State High Court typing tests, editing/Backspace is disabled or restricted. TypeBrush enables Backspace Lock by default on this page so you can train accurately without relying on corrections."
  },
  {
    question: "How does TypeBrush score RRB NTPC compared to the official notice?",
    answer: RRB_DISCLAIMER_TEXT
  },
  {
    question: "What speed is required to qualify for RRB NTPC typing posts?",
    answer:
      "Candidates must achieve at least 30 WPM in English or 25 WPM in Hindi within 10 minutes on a personal computer without editing tools or spellcheck."
  }
];

export default function RrbNtpcTypingTestPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
          RRB NTPC Typing Test Online (Backspace Lock)
        </h1>
        <p style={{ color: "var(--text-color)", opacity: 0.85, lineHeight: 1.65 }}>
          Train for RRB NTPC and State Court typing skill tests with Backspace Lock enabled by
          default, live highlighting turned off, spellcheck blocked, and instant mistake review.
        </p>
      </div>

      <ExamSimulator presetId="rrb-ntpc" language="en" />

      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <h2 style={{ fontSize: "1.25rem", margin: 0, color: "var(--main-color)" }}>
          Building accuracy without Backspace
        </h2>
        <p style={{ fontSize: "0.95rem", lineHeight: 1.65, margin: 0 }}>
          Start with one 2-minute session at roughly 80% of your usual speed and aim for clean keystrokes. When a typo happens, move directly to the next word instead of stopping to stare at the mistake. Once you finish three consecutive 10-minute mocks under 5% error, begin raising your pace.
        </p>
      </section>

      <ExamRouteGuide
        currentPath="/rrb-ntpc-typing-test"
        breadcrumbName="RRB NTPC Typing Test"
        rulesTitle="RRB NTPC Typing Rules & Disclaimer"
        rulesIntro={RRB_DISCLAIMER_TEXT}
        cutoffRows={CUTOFF_ROWS}
        faqs={FAQS}
      />
    </div>
  );
}
