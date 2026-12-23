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
    question: "क्या मुझे कंप्यूटर में Mangal या Kruti Dev इंस्टॉल करना होगा?",
    answer:
      "No. TypeBrush renders all 30 Hindi passages in self-hosted Noto Sans Devanagari (SIL OFL). Keep your OS keyboard on English (US) QWERTY and begin typing in the browser."
  },
  {
    question: "How should I choose between Remington Gail and Kruti Dev 010?",
    answer:
      "Pick Mangal Remington Gail (/hindi-typing-test/mangal) if your exam specifies Unicode Mangal (SSC, CPCT, CAPF, High Courts). Pick Kruti Dev 010 (/hindi-typing-test/kruti-dev) if you trained on Kruti Dev key positions for state-level exams (UPSSSC, Rajasthan, Bihar, MP)."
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

      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.3rem", margin: 0, color: "var(--accent-color)" }}>
          कौन सा हिंदी लेआउट चुनें? (Which Hindi layout should you pick?)
        </h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-color)", textAlign: "left" }}>
                <th style={{ padding: "0.6rem 0.5rem" }}>Layout</th>
                <th style={{ padding: "0.6rem 0.5rem" }}>Used in exams</th>
                <th style={{ padding: "0.6rem 0.5rem" }}>How it behaves in TypeBrush</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--sub-alt-color)" }}>
                <td style={{ padding: "0.6rem 0.5rem", fontWeight: 600 }}>Mangal Unicode (Remington Gail)</td>
                <td style={{ padding: "0.6rem 0.5rem" }}>SSC, CPCT, CAPF, High Courts</td>
                <td style={{ padding: "0.6rem 0.5rem" }}>
                  Pressing <code>f</code> before a consonant reorders the short-i matra (ि) automatically in Unicode.
                </td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--sub-alt-color)" }}>
                <td style={{ padding: "0.6rem 0.5rem", fontWeight: 600 }}>Mangal Unicode (Inscript)</td>
                <td style={{ padding: "0.6rem 0.5rem" }}>Official government standard and select state exams</td>
                <td style={{ padding: "0.6rem 0.5rem" }}>
                  Logical Unicode key order with a Shift-aware visual keyboard guide.
                </td>
              </tr>
              <tr>
                <td style={{ padding: "0.6rem 0.5rem", fontWeight: 600 }}>Kruti Dev 010 (key positions to Unicode)</td>
                <td style={{ padding: "0.6rem 0.5rem" }}>UPSSSC, Rajasthan, Bihar, and MP state exams</td>
                <td style={{ padding: "0.6rem 0.5rem" }}>
                  Matches Kruti Dev 010 key memory while rendering text in open Unicode Devanagari (Noto Sans Devanagari).
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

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
