import SscChslWorkspace from "@/components/exam/SscChslWorkspace";
import ExamRouteGuide from "@/components/exam/ExamRouteGuide";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "SSC CHSL Typing Test 10 Minute (LDC/JSA & DEO) | TypeBrush",
  description:
    "Free SSC CHSL typing test online with Full/Half mistake calculation. Switch between LDC/JSA (10 min, 35 WPM) and DEO (15 min, 8,000/15,000 KDPH) with PDF scorecards.",
  alternates: {
    canonical: `${SITE_URL}/ssc-chsl-typing-test`
  },
  openGraph: {
    title: "SSC CHSL Typing Test 10 Minute (LDC/JSA & DEO) | TypeBrush",
    description:
      "Practice SSC CHSL LDC/JSA (10 min) and DEO (15 min) skill tests online with category cutoffs and Full/Half mistake evaluation.",
    url: `${SITE_URL}/ssc-chsl-typing-test`,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website"
  }
};

const CUTOFF_ROWS = [
  { track: "SSC CHSL LDC / JSA (UR)", duration: "10 min", target: "35 WPM Eng (1,750 KD) / 30 WPM Hi", cutoff: "7% max error" },
  { track: "SSC CHSL LDC / JSA (Reserved)", duration: "10 min", target: "35 WPM Eng (1,750 KD) / 30 WPM Hi", cutoff: "10% max error" },
  { track: "SSC CHSL DEO (UR)", duration: "15 min", target: "8,000 KDPH (~2,000 KD) or 15,000 KDPH (~3,750 KD)", cutoff: "5% max error" },
  { track: "SSC CHSL DEO (Reserved)", duration: "15 min", target: "8,000 KDPH (~2,000 KD) or 15,000 KDPH (~3,750 KD)", cutoff: "7% max error" }
];

const FAQS = [
  {
    question: "What typing speed is required for SSC CHSL LDC / JSA?",
    answer:
      "Candidates opting for English must type at 35 WPM (1,750 key depressions in 10 minutes). Hindi candidates must type at 30 WPM (1,500 key depressions in 10 minutes)."
  },
  {
    question: "How does SSC CHSL DEO differ from LDC / JSA?",
    answer:
      "DEO is a 15-minute Data Entry Speed Test targeting 8,000 KDPH (~2,000 KD) or 15,000 KDPH (~3,750 KD) depending on the department, with stricter error cutoffs (UR 5%, Reserved 7%). Use the toggle above to switch tracks."
  },
  {
    question: "Do Hindi SSC CHSL candidates have a simulator here?",
    answer:
      "Yes. Visit our Hindi Typing Test page to practice the 10-minute SSC CHSL Hindi pattern on Mangal Remington Gail or Mangal Inscript without installing OS keyboard drivers."
  }
];

export default function SscChslTypingTestPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
          SSC CHSL Typing Test (LDC / JSA &amp; DEO)
        </h1>
        <p style={{ color: "var(--text-color)", opacity: 0.85, lineHeight: 1.65 }}>
          Practice the 10-minute SSC CHSL LDC/JSA or 15-minute DEO skill test online with official
          Full/Half mistake calculation, split-screen exam mode, category cutoffs, and downloadable
          PDF scorecards.
        </p>
      </div>

      <SscChslWorkspace />

      <ExamRouteGuide
        currentPath="/ssc-chsl-typing-test"
        breadcrumbName="SSC CHSL Typing Test"
        rulesTitle="SSC CHSL Typing Test Rules & Mistake Cutoffs"
        rulesIntro="Switch cleanly between LDC/JSA and DEO above. Error percentage is calculated against the total words in the master passage, with the single partially-typed word at 00:00 ignored."
        cutoffRows={CUTOFF_ROWS}
        faqs={FAQS}
      />
    </div>
  );
}
