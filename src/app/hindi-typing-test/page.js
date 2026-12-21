import Link from "next/link";
import HindiExamWorkspace from "@/components/hindi/HindiExamWorkspace";
import ExamRouteGuide from "@/components/exam/ExamRouteGuide";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "Hindi Typing Test Online: Mangal (Remington Gail, Inscript) & Kruti Dev | TypeBrush",
  description:
    "Free browser-based Hindi typing test online. Practice Mangal Remington Gail, Mangal Inscript, and Kruti Dev 010 without installing fonts or switching OS keyboard layouts.",
  alternates: {
    canonical: `${SITE_URL}/hindi-typing-test`
  },
  openGraph: {
    title: "Hindi Typing Test Online: Mangal & Kruti Dev | TypeBrush",
    description:
      "Zero-install Hindi typing simulator with pre-base short-i matra reordering, quick-insert special characters, visual keyboard guide, and PDF scorecards.",
    url: `${SITE_URL}/hindi-typing-test`,
    siteName: SITE_NAME,
    locale: "hi_IN",
    type: "website"
  }
};

const CUTOFF_ROWS = [
  { track: "SSC CHSL LDC (Hindi)", duration: "10 min", target: "30 WPM (1,500 KD)", cutoff: "UR 7% | Reserved 10%" },
  { track: "RRB NTPC (Hindi)", duration: "10 min", target: "25 WPM (1,250 KD)", cutoff: "5% max (Backspace Lock ON)" },
  { track: "CPCT / High Court / State", duration: "10–15 min", target: "25–30 WPM", cutoff: "Per exam notification" }
];

const FAQS = [
  {
    question: "Do I need to install Mangal or Kruti Dev on my computer?",
    answer:
      "No. TypeBrush remaps your physical English (US) QWERTY keyboard directly inside the browser and renders Hindi using self-hosted Noto Sans Devanagari (SIL OFL)."
  },
  {
    question: "Which Hindi layout should I choose for SSC, CPCT, and state exams?",
    answer:
      "Choose Mangal Remington Gail for SSC, CPCT, CAPF, and most High Courts. Choose Mangal Inscript if your exam specifies the official Government Inscript layout. Choose Kruti Dev 010 for state-level muscle-memory practice (UPSSSC, Rajasthan, Bihar, MP)."
  },
  {
    question: "Why should I keep my OS keyboard on English (US) QWERTY?",
    answer:
      "If Windows or macOS Hindi IME is turned on simultaneously, it intercepts keystrokes before TypeBrush and causes double-conversion. Switch OS input back to English (US) QWERTY; TypeBrush warns automatically if IME composition is detected."
  }
];

export default function HindiTypingHubPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
          Hindi Typing Test Online (Mangal &amp; Kruti Dev)
        </h1>
        <p style={{ color: "var(--text-color)", opacity: 0.85, lineHeight: 1.65 }}>
          Zero-install browser Hindi typing simulator supporting Mangal Remington Gail, Mangal
          Inscript, and Kruti Dev 010 key positions, with automatic short-i matra reordering, a
          quick-insert conjunct bar, and a dynamic visual keyboard guide.
        </p>
      </div>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          gap: "1rem"
        }}
      >
        <Link href="/hindi-typing-test/mangal" className="card" style={{ textDecoration: "none", color: "inherit" }}>
          <strong style={{ color: "var(--accent-color)" }}>Mangal Typing Test</strong>
          <p style={{ margin: "0.35rem 0 0 0", fontSize: "0.85rem", color: "var(--sub-color)" }}>
            Remington Gail &amp; Inscript Unicode layouts for SSC, CPCT, CAPF &amp; High Courts.
          </p>
        </Link>
        <Link href="/hindi-typing-test/kruti-dev" className="card" style={{ textDecoration: "none", color: "inherit" }}>
          <strong style={{ color: "var(--accent-color)" }}>Kruti Dev 010 Typing Test</strong>
          <p style={{ margin: "0.35rem 0 0 0", fontSize: "0.85rem", color: "var(--sub-color)" }}>
            Kruti Dev 010 muscle-memory keys rendered in clean Unicode Devanagari.
          </p>
        </Link>
      </section>

      <HindiExamWorkspace presetId="ssc-chsl-ldc" defaultLayout="remington-gail" />

      <ExamRouteGuide
        currentPath="/hindi-typing-test"
        breadcrumbName="Hindi Typing Test"
        rulesTitle="Hindi Typing Exam Rules & Layouts"
        rulesIntro="All 30 Hindi exam passages are authored in clean NFC-normalized Unicode Devanagari and evaluated with the same Full (1.0) / Half (0.5) mistake engine as English exams."
        cutoffRows={CUTOFF_ROWS}
        faqs={FAQS}
      />
    </div>
  );
}
