import HindiExamWorkspace from "@/components/hindi/HindiExamWorkspace";
import ExamRouteGuide from "@/components/exam/ExamRouteGuide";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "Kruti Dev 010 Typing Test Online (Zero Install) | TypeBrush",
  description:
    "Free Kruti Dev 010 Hindi typing test online for UPSSSC, Rajasthan, Bihar, and MP exams. Muscle-memory Kruti Dev key positions rendered in clean Unicode Devanagari with Full/Half scoring.",
  alternates: {
    canonical: `${SITE_URL}/hindi-typing-test/kruti-dev`
  },
  openGraph: {
    title: "Kruti Dev 010 Typing Test Online | TypeBrush",
    description:
      "Practice Kruti Dev 010 muscle memory directly in your browser without downloading proprietary font files.",
    url: `${SITE_URL}/hindi-typing-test/kruti-dev`,
    siteName: SITE_NAME,
    locale: "hi_IN",
    type: "website"
  }
};

const CUTOFF_ROWS = [
  { track: "UPSSSC / State Clerk (Hindi)", duration: "10 min", target: "25–30 WPM", cutoff: "Per official notification" },
  { track: "Rajasthan / Bihar / MP Exams", duration: "10–15 min", target: "25–30 WPM", cutoff: "Per official notification" }
];

const FAQS = [
  {
    question: "क्या मुझे कंप्यूटर में Mangal या Kruti Dev इंस्टॉल करना होगा?",
    answer:
      "No. TypeBrush renders all 30 Hindi passages in self-hosted Noto Sans Devanagari (SIL OFL). Keep your OS keyboard on English (US) QWERTY and begin typing in the browser."
  },
  {
    question: "Why does TypeBrush render Kruti Dev 010 output in Unicode Devanagari?",
    answer:
      "TypeBrush maps physical Kruti Dev 010 key positions 1:1 to Unicode Devanagari rendered with Noto Sans Devanagari (SIL OFL). This gives you authentic Kruti Dev muscle memory without proprietary font licensing issues, garbled copy-paste, or lossy grading."
  },
  {
    question: "Does short-i matra (ि) work the same way as Kruti Dev 010?",
    answer:
      "Yes. Pressing f before a consonant places ि properly around the consonant cluster, and Shift+Z places reph (र्) accurately in Unicode order."
  },
  {
    question: "Do I need to turn on Windows Hindi typing?",
    answer:
      "No. Keep your OS keyboard on English (US) QWERTY so TypeBrush can capture physical key positions cleanly."
  }
];

export default function KrutiDevTypingPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
          Kruti Dev 010 Typing Test Online
        </h1>
        <p style={{ color: "var(--text-color)", opacity: 0.85, lineHeight: 1.65 }}>
          Practice Kruti Dev 010 muscle memory for UPSSSC, Rajasthan, Bihar, and MP typing exams
          directly in your browser with no font install required, clean Unicode grading, and instant
          Full/Half mistake reports.
        </p>
      </div>

      <HindiExamWorkspace presetId="ssc-chsl-ldc" defaultLayout="kruti-dev" />

      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <h2 style={{ fontSize: "1.25rem", margin: 0, color: "var(--accent-color)" }}>
          Fixing garbled Hindi characters
        </h2>
        <p style={{ margin: 0, fontSize: "0.95rem", lineHeight: 1.65 }}>
          If pressing English keys prints wrong letters or double matras, your operating system
          Hindi IME is probably active. Switch your taskbar keyboard back to{" "}
          <strong>English (US) QWERTY</strong>, refresh the tab, and start again. TypeBrush shows a
          warning banner whenever it detects OS IME composition.
        </p>
      </section>

      <ExamRouteGuide
        currentPath="/hindi-typing-test/kruti-dev"
        breadcrumbName="Kruti Dev 010 Typing Test"
        rulesTitle="Kruti Dev 010 Typing Practice Notes"
        rulesIntro="Key positions match Kruti Dev 010 muscle memory while text renders in open Unicode Devanagari (Noto Sans Devanagari, SIL OFL). Use the Quick Insert bar for conjuncts and Alt-code glyphs."
        cutoffRows={CUTOFF_ROWS}
        faqs={FAQS}
      />
    </div>
  );
}
