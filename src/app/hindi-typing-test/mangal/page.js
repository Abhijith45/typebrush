import HindiExamWorkspace from "@/components/hindi/HindiExamWorkspace";
import ExamRouteGuide from "@/components/exam/ExamRouteGuide";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "Hindi Typing Test Mangal Remington Gail & Inscript Online | TypeBrush",
  description:
    "Free Mangal Unicode Hindi typing test online supporting Remington Gail (pre-base short-i matra reordering) and Inscript layouts with visual keyboard guide and Full/Half mistake evaluation.",
  alternates: {
    canonical: `${SITE_URL}/hindi-typing-test/mangal`
  },
  openGraph: {
    title: "Mangal Hindi Typing Test (Remington Gail & Inscript) | TypeBrush",
    description:
      "Practice SSC, CPCT, and High Court Hindi typing in Mangal Remington Gail or Inscript directly in your browser.",
    url: `${SITE_URL}/hindi-typing-test/mangal`,
    siteName: SITE_NAME,
    locale: "hi_IN",
    type: "website"
  }
};

const CUTOFF_ROWS = [
  { track: "SSC CHSL (Hindi Remington Gail)", duration: "10 min", target: "30 WPM (1,500 KD)", cutoff: "UR 7% | Reserved 10%" },
  { track: "CPCT / High Court (Mangal)", duration: "10–15 min", target: "25–30 WPM", cutoff: "Per official notification" }
];

const FAQS = [
  {
    question: "क्या मुझे कंप्यूटर में Mangal या Kruti Dev इंस्टॉल करना होगा?",
    answer:
      "No. TypeBrush renders all 30 Hindi passages in self-hosted Noto Sans Devanagari (SIL OFL). Keep your OS keyboard on English (US) QWERTY and begin typing in the browser."
  },
  {
    question: "Does TypeBrush reorder Remington Gail short-i matra (ि) automatically?",
    answer:
      "Yes. Pressing f before a consonant (for example, f + d) automatically places ि after the consonant in Unicode Devanagari (कि), including across halant-linked conjunct clusters (f + D + ; → क्यि)."
  },
  {
    question: "How do I type conjuncts and Alt-code symbols in the browser?",
    answer:
      "Use the Quick Insert bar directly above the typing area to insert द्य, द्ध, क्र, ट्र, श्र, क्ष, त्र, ज्ञ, ः, ँ, ॅ, and other special glyphs that browsers or operating systems intercept."
  },
  {
    question: "Can I switch between Remington Gail and Inscript?",
    answer:
      "Yes. Use the layout toggle right above the workspace. The visual keyboard guide updates live and dynamically switches when you hold Shift."
  }
];

export default function MangalHindiTypingPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
          Mangal Hindi Typing Test (Remington Gail &amp; Inscript)
        </h1>
        <p style={{ color: "var(--text-color)", opacity: 0.85, lineHeight: 1.65 }}>
          Practice Mangal Unicode Hindi typing for SSC, CPCT, CAPF, and High Court exams right in
          your browser, complete with Remington Gail matra reordering, quick-insert conjuncts, and
          a live Shift-aware visual keyboard guide.
        </p>
      </div>

      <HindiExamWorkspace presetId="ssc-chsl-ldc" defaultLayout="remington-gail" />

      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.3rem", margin: 0, color: "var(--accent-color)" }}>
          Remington Gail quick key reference
        </h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-color)", textAlign: "left" }}>
                <th style={{ padding: "0.6rem 0.5rem" }}>English keys</th>
                <th style={{ padding: "0.6rem 0.5rem" }}>Output</th>
                <th style={{ padding: "0.6rem 0.5rem" }}>What happens</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--sub-alt-color)" }}>
                <td style={{ padding: "0.6rem 0.5rem" }}><code>f</code> then <code>d</code></td>
                <td style={{ padding: "0.6rem 0.5rem" }}>कि</td>
                <td style={{ padding: "0.6rem 0.5rem" }}>Short-i matra (ि) moves after the consonant automatically</td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--sub-alt-color)" }}>
                <td style={{ padding: "0.6rem 0.5rem" }}><code>f</code> then <code>D</code> then <code>;</code></td>
                <td style={{ padding: "0.6rem 0.5rem" }}>क्यि</td>
                <td style={{ padding: "0.6rem 0.5rem" }}>Short-i matra waits across halant-linked conjuncts</td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--sub-alt-color)" }}>
                <td style={{ padding: "0.6rem 0.5rem" }}><code>d</code> then <code>e</code> then <code>Shift+Z</code></td>
                <td style={{ padding: "0.6rem 0.5rem" }}>कर्म</td>
                <td style={{ padding: "0.6rem 0.5rem" }}>Reph (र्) places before the last consonant cluster</td>
              </tr>
              <tr>
                <td style={{ padding: "0.6rem 0.5rem" }}>Quick Insert bar</td>
                <td style={{ padding: "0.6rem 0.5rem" }}>द्य, द्ध, क्र, ट्र, ः, ँ, ॅ, ।</td>
                <td style={{ padding: "0.6rem 0.5rem" }}>Inserts conjuncts and symbols browsers often intercept</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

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
        currentPath="/hindi-typing-test/mangal"
        breadcrumbName="Mangal Hindi Typing Test"
        rulesTitle="Mangal Remington Gail & Inscript Guide"
        rulesIntro="Keep your OS keyboard set to English (US) QWERTY while typing. Toggle the visual keyboard on for learning, or off for strict exam simulation."
        cutoffRows={CUTOFF_ROWS}
        faqs={FAQS}
      />
    </div>
  );
}
