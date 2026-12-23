import Link from "next/link";
import Schema from "@/components/layout/Schema";
import AppIcon from "@/components/common/AppIcon";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "Free Typing Test Online: WPM, SSC, RRB & Hindi Typing | TypeBrush",
  description:
    "Check your WPM, accuracy, and weak keys in the browser. Practice 1 to 10 minute tests, SSC CHSL, SSC CGL DEST, RRB NTPC, and Hindi Mangal or Kruti Dev without signing up.",
  alternates: {
    canonical: `${SITE_URL}/`
  },
  openGraph: {
    title: "Free Typing Test Online: WPM, SSC, RRB & Hindi Typing | TypeBrush",
    description:
      "Check your WPM, accuracy, and weak keys in the browser. Practice timed tests, SSC, RRB NTPC, and Hindi typing with no account required.",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Typing Test Online: WPM, SSC, RRB & Hindi Typing | TypeBrush",
    description:
      "Check your WPM, accuracy, and weak keys in the browser. Timed tests, Typing Gym, SSC, RRB NTPC, and Hindi typing."
  }
};

const FAQS = [
  {
    question: "What is a good typing speed for jobs and exams?",
    answer:
      "Most everyday typists fall around 35 to 45 WPM. Indian government clerical tests commonly ask for 30 to 35 WPM in English or 25 to 30 WPM in Hindi. Data entry roles focus on key depressions per hour (KDPH) alongside low error percentages."
  },
  {
    question: "Do I need to create an account or install anything?",
    answer:
      "No. All tests, exam presets, Hindi layouts, and PDF scorecards run inside your browser. Your history and readiness stats stay stored locally on your device."
  },
  {
    question: "How do standard typing tests differ from exam mode?",
    answer:
      "Standard tests highlight correct and wrong letters as you type. Exam mode uses a split-screen layout with highlighting turned off, optional Backspace Lock, and word-level Full (1.0) or Half (0.5) mistake scoring against category cutoffs."
  },
  {
    question: "Can I practice Hindi typing on an English keyboard?",
    answer:
      "Yes. Keep your computer keyboard set to English (US) QWERTY. TypeBrush maps your physical keys directly to Unicode Devanagari for Mangal Remington Gail, Mangal Inscript, and Kruti Dev 010 positions."
  },
  {
    question: "How many minutes a day should I practice?",
    answer:
      "Ten to fifteen minutes daily builds steadier muscle memory than one long session each week. Reach 95% accuracy before pushing your speed higher, because heavy backspacing drags net WPM down."
  },
  {
    question: "Does TypeBrush upload the text I type?",
    answer:
      "No. Scoring, mistake diffs, and history storage run locally in your browser. Aggregate analytics track basic page visits and test completions, never the text you type."
  }
];

export default function Home() {
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description:
      "Free online typing tests, weak-key drills, Indian government exam simulators, and browser-based Hindi typing with no account required."
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer
      }
    }))
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4rem" }}>
      <Schema data={websiteSchema} />
      <Schema data={faqSchema} />

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .hero-title {
          font-size: 2.25rem;
          font-weight: 700;
          color: var(--main-color);
          line-height: 1.15;
          letter-spacing: -0.03em;
          margin: 0;
        }
        .section-title {
          font-size: 1.75rem;
          font-weight: 600;
          color: var(--main-color);
          letter-spacing: -0.02em;
          margin: 0;
        }
        @media (min-width: 768px) {
          .hero-title {
            font-size: 3rem;
          }
        }
      `
        }}
      />

      {/* Hero */}
      <section
        style={{
          textAlign: "center",
          maxWidth: "780px",
          margin: "1rem auto 0 auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.25rem"
        }}
      >
        <h1 className="hero-title">
          Type faster and cut{" "}
          <span className="highlight-emerald">avoidable exam mistakes</span>.
        </h1>

        <p
          style={{
            fontSize: "1.1rem",
            color: "var(--sub-color)",
            maxWidth: "660px",
            lineHeight: 1.65,
            margin: 0
          }}
        >
          Take a timed English test, drill weak keys in the Typing Gym, or run
          split-screen mocks for SSC, RRB NTPC, and Hindi skill tests. Everything
          opens right in your browser with no account required.
        </p>

        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            flexWrap: "wrap",
            justifyContent: "center",
            marginTop: "0.25rem"
          }}
        >
          <Link href="/typing-test/1-minute" className="cta-button">
            <AppIcon name="play_arrow" size={18} />
            Start 1-minute typing test
          </Link>
          <Link href="/exam" className="secondary-button">
            <AppIcon name="menu_book" size={18} />
            Open exam simulator
          </Link>
        </div>

        <p style={{ fontSize: "0.85rem", color: "var(--sub-color)", margin: 0 }}>
          Works in your browser. 50 English exam passages. 30 Hindi Unicode
          passages. Results save locally on your device.
        </p>

        <div className="keyboard-card" aria-hidden="true">
          <div className="keyboard-row">
            <div className="key-cap"></div>
            <div className="key-cap"></div>
            <div className="key-cap active-emerald"></div>
            <div className="key-cap"></div>
            <div className="key-cap"></div>
            <div className="key-cap"></div>
          </div>
          <div className="keyboard-row">
            <div className="key-cap"></div>
            <div className="key-cap active-teal"></div>
            <div className="key-cap"></div>
            <div className="key-cap"></div>
            <div className="key-cap"></div>
          </div>
          <div className="keyboard-row">
            <div className="key-cap" style={{ width: "90px" }}></div>
            <div className="key-cap"></div>
          </div>
        </div>
      </section>

      {/* Intent Router */}
      <section style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <h2 className="section-title">Pick what you need right now</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1.25rem"
          }}
        >
          <Link href="/typing-test" className="card" style={{ gap: "0.65rem" }}>
            <div className="icon-badge icon-badge-emerald" style={{ marginBottom: 0 }}>
              <AppIcon name="speed" size={20} />
            </div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--main-color)", margin: 0 }}>
              Quick speed check
            </h3>
            <p style={{ fontSize: "0.9rem", color: "var(--sub-color)", lineHeight: 1.55, margin: 0 }}>
              Run a 1, 2, 5, or 10 minute English test to see your net WPM,
              accuracy, and error count right after you finish.
            </p>
            <span style={{ fontSize: "0.85rem", color: "var(--accent-color)", fontWeight: 600, marginTop: "auto" }}>
              Open timed tests
            </span>
          </Link>

          <Link href="/exam" className="card" style={{ gap: "0.65rem" }}>
            <div className="icon-badge icon-badge-emerald" style={{ marginBottom: 0 }}>
              <AppIcon name="military_tech" size={20} />
            </div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--main-color)", margin: 0 }}>
              Government exam mock
            </h3>
            <p style={{ fontSize: "0.9rem", color: "var(--sub-color)", lineHeight: 1.55, margin: 0 }}>
              Practice SSC CHSL, SSC CGL DEST, and RRB NTPC in a split-screen
              layout with highlighting turned off and Full or Half mistake scoring.
            </p>
            <span style={{ fontSize: "0.85rem", color: "var(--accent-color)", fontWeight: 600, marginTop: "auto" }}>
              Launch exam simulator
            </span>
          </Link>

          <Link href="/hindi-typing-test" className="card" style={{ gap: "0.65rem" }}>
            <div className="icon-badge icon-badge-emerald" style={{ marginBottom: 0 }}>
              <AppIcon name="keyboard" size={20} />
            </div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--main-color)", margin: 0 }}>
              Hindi typing
            </h3>
            <p style={{ fontSize: "0.9rem", color: "var(--sub-color)", lineHeight: 1.55, margin: 0 }}>
              Use Mangal Remington Gail, Mangal Inscript, or Kruti Dev 010 key
              positions on a regular English keyboard without changing your system
              layout.
            </p>
            <span style={{ fontSize: "0.85rem", color: "var(--accent-color)", fontWeight: 600, marginTop: "auto" }}>
              Start Hindi typing
            </span>
          </Link>

          <Link href="/typing-test/number" className="card" style={{ gap: "0.65rem" }}>
            <div className="icon-badge icon-badge-emerald" style={{ marginBottom: 0 }}>
              <AppIcon name="calculate" size={20} />
            </div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--main-color)", margin: 0 }}>
              Data entry and numbers
            </h3>
            <p style={{ fontSize: "0.9rem", color: "var(--sub-color)", lineHeight: 1.55, margin: 0 }}>
              Build accuracy on pure numpad sequences, dates with currency values
              (Rs. and ₹), and alphanumeric codes like GST numbers and invoice IDs.
            </p>
            <span style={{ fontSize: "0.85rem", color: "var(--accent-color)", fontWeight: 600, marginTop: "auto" }}>
              Practice data entry
            </span>
          </Link>
        </div>
      </section>

      {/* Popular Timed Tests */}
      <section style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <h2 className="section-title">Popular timed tests</h2>
        <div className="grid-cards">
          <Link href="/typing-test/1-minute" className="card" style={{ gap: "0.5rem" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--accent-color)" }}>
              Sprint
            </span>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--main-color)", margin: 0 }}>
              1-minute typing test
            </h3>
            <p style={{ fontSize: "0.9rem", color: "var(--sub-color)", margin: 0 }}>
              Fast baseline check for your current WPM before longer practice.
            </p>
            <span style={{ fontSize: "0.85rem", color: "var(--accent-color)", fontWeight: 600, marginTop: "auto" }}>
              Start 1-minute test
            </span>
          </Link>

          <Link href="/typing-test/2-minute" className="card" style={{ gap: "0.5rem" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--accent-color)" }}>
              Consistency
            </span>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--main-color)", margin: 0 }}>
              2-minute typing test
            </h3>
            <p style={{ fontSize: "0.9rem", color: "var(--sub-color)", margin: 0 }}>
              Check whether your pace and accuracy stay steady past the first minute.
            </p>
            <span style={{ fontSize: "0.85rem", color: "var(--accent-color)", fontWeight: 600, marginTop: "auto" }}>
              Start 2-minute test
            </span>
          </Link>

          <Link href="/typing-test/5-minute" className="card" style={{ gap: "0.5rem" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--accent-color)" }}>
              Stamina
            </span>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--main-color)", margin: 0 }}>
              5-minute typing test
            </h3>
            <p style={{ fontSize: "0.9rem", color: "var(--sub-color)", margin: 0 }}>
              Spot accuracy dips and tired fingers that shorter tests miss.
            </p>
            <span style={{ fontSize: "0.85rem", color: "var(--accent-color)", fontWeight: 600, marginTop: "auto" }}>
              Start 5-minute test
            </span>
          </Link>

          <Link href="/typing-test/10-minute" className="card" style={{ gap: "0.5rem" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--accent-color)" }}>
              Exam length
            </span>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--main-color)", margin: 0 }}>
              10-minute typing test
            </h3>
            <p style={{ fontSize: "0.9rem", color: "var(--sub-color)", margin: 0 }}>
              Standard length for clerical skill tests and data entry assessments.
            </p>
            <span style={{ fontSize: "0.85rem", color: "var(--accent-color)", fontWeight: 600, marginTop: "auto" }}>
              Start 10-minute test
            </span>
          </Link>
        </div>
      </section>

      {/* Worked Formula Section */}
      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <h2 className="section-title">How TypeBrush measures speed and accuracy</h2>
        <p style={{ lineHeight: 1.65, margin: 0 }}>
          Standard typing tests treat 5 characters (including spaces and
          punctuation) as one word. That keeps scores fair whether a passage uses
          short words or long ones.
        </p>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.95rem",
            color: "var(--accent-color)",
            backgroundColor: "var(--bg-color)",
            padding: "1rem 1.25rem",
            borderRadius: "12px",
            border: "1px solid var(--border-color)",
            fontWeight: 600,
            overflowX: "auto"
          }}
        >
          Gross WPM = (Total Characters Typed / 5) / Time in Minutes
          <br />
          Accuracy = (Correct Characters / Total Characters Typed) × 100
        </div>
        <p style={{ lineHeight: 1.65, margin: 0 }}>
          Here is a concrete 10-minute example. Suppose you type 1,750 characters
          in 10 minutes. Dividing 1,750 by 5 gives 350 standard words. Dividing
          350 by 10 minutes gives 35 WPM, which is the English speed benchmark
          for SSC CHSL LDC and JSA. If 1,680 of those 1,750 characters are
          correct, your accuracy is 96.0%.
        </p>
        <Link
          href="/wpm-calculator"
          style={{
            color: "var(--accent-color)",
            fontWeight: 600,
            fontSize: "0.95rem",
            textDecoration: "underline",
            width: "fit-content"
          }}
        >
          Calculate custom numbers in the WPM calculator
        </Link>
      </section>

      {/* Daily Routine */}
      <section style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <h2 className="section-title">A simple daily practice routine</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1.25rem"
          }}
        >
          <div className="card" style={{ gap: "0.5rem" }}>
            <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--accent-color)" }}>
              Step 1
            </span>
            <p style={{ fontSize: "0.95rem", lineHeight: 1.6, margin: 0 }}>
              Take a short 1 or 2 minute test to record your current speed and
              spot which keys cause mistakes.
            </p>
          </div>
          <div className="card" style={{ gap: "0.5rem" }}>
            <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--accent-color)" }}>
              Step 2
            </span>
            <p style={{ fontSize: "0.95rem", lineHeight: 1.6, margin: 0 }}>
              Spend 5 minutes inside the{" "}
              <Link href="/typing-gym" style={{ color: "var(--accent-color)", textDecoration: "underline" }}>
                Typing Gym
              </Link>{" "}
              drilling weak keys, slow key pairs, or number rows.
            </p>
          </div>
          <div className="card" style={{ gap: "0.5rem" }}>
            <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--accent-color)" }}>
              Step 3
            </span>
            <p style={{ fontSize: "0.95rem", lineHeight: 1.6, margin: 0 }}>
              Finish with one 10 or 15 minute mock in Exam Mode and review the
              mistake report before closing the tab.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <h2 className="section-title">Frequently asked questions</h2>
        <div className="faq-accordion">
          {FAQS.map((faq, idx) => (
            <details key={faq.question} className="faq-item" open={idx === 0}>
              <summary className="faq-summary">
                <span>{faq.question}</span>
                <AppIcon name="expand_more" size={18} className="faq-icon" />
              </summary>
              <div className="faq-answer">{faq.answer}</div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
