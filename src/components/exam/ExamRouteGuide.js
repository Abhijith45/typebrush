import Link from "next/link";
import AppIcon from "@/components/common/AppIcon";
import { SITE_URL } from "@/lib/siteConfig";

const FULL_MISTAKES = [
  "Omission of a word or figure (including unreached tail words left untyped at 00:00).",
  "Substitution of a wrong word or figure.",
  "Addition of an extra word not present in the passage.",
  "Spelling error (wrong, omitted, added, or transposed letters inside a word).",
  "Repetition of a word."
];

const HALF_MISTAKES = [
  "Spacing error (merged words like \"inthe\" or split words like \"ty ping\").",
  "Capitalization-only mismatch (e.g., \"India\" typed as \"india\").",
  "Punctuation error (missing, extra, or wrong mark on a correctly spelled word).",
  "Transposition of two adjacent words (e.g., \"is it\" typed as \"it is\").",
  "Paragraph indentation error (multiple spaces instead of Tab where required)."
];

const SIBLING_LINKS = [
  { href: "/exam", label: "Exam Hub" },
  { href: "/ssc-chsl-typing-test", label: "SSC CHSL Typing Test" },
  { href: "/ssc-cgl-typing-test", label: "SSC CGL DEST Test" },
  { href: "/rrb-ntpc-typing-test", label: "RRB NTPC Typing Test" },
  { href: "/hindi-typing-test", label: "Hindi Typing Test" },
  { href: "/hindi-typing-test/mangal", label: "Mangal (Remington / Inscript)" },
  { href: "/hindi-typing-test/kruti-dev", label: "Kruti Dev 010 Test" }
];

export default function ExamRouteGuide({
  currentPath,
  breadcrumbName,
  rulesTitle = "Official Exam Rules & Error Formula",
  rulesIntro,
  cutoffRows = [],
  formulaNote = "Error % = ((Full Mistakes + 0.5 × Half Mistakes) ÷ Master Passage Words) × 100. The single partially-typed word in progress at 00:00 is ignored.",
  faqs = []
}) {
  const faqSchema =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer
            }
          }))
        }
      : null;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL
      },
      {
        "@type": "ListItem",
        position: 2,
        name: breadcrumbName,
        item: `${SITE_URL}${currentPath}`
      }
    ]
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      {/* Rules & Cutoff Table */}
      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <h2 style={{ fontSize: "1.35rem", color: "var(--accent-color)", margin: 0 }}>
          {rulesTitle}
        </h2>
        {rulesIntro && (
          <p style={{ fontSize: "0.95rem", lineHeight: 1.65, margin: 0, opacity: 0.9 }}>
            {rulesIntro}
          </p>
        )}
        <p
          style={{
            fontSize: "0.9rem",
            lineHeight: 1.6,
            margin: 0,
            padding: "0.75rem 1rem",
            backgroundColor: "var(--sub-alt-color)",
            borderRadius: "8px",
            border: "1px solid var(--border-color)"
          }}
        >
          <strong>Evaluation Formula:</strong> {formulaNote}
        </p>

        {cutoffRows.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.9rem",
                minWidth: "520px"
              }}
            >
              <thead>
                <tr style={{ borderBottom: "2px solid var(--border-color)", textAlign: "left" }}>
                  <th style={{ padding: "0.6rem" }}>Track / Preset</th>
                  <th style={{ padding: "0.6rem" }}>Duration</th>
                  <th style={{ padding: "0.6rem" }}>Target Speed / KD</th>
                  <th style={{ padding: "0.6rem" }}>Max Error Cutoff</th>
                </tr>
              </thead>
              <tbody>
                {cutoffRows.map((row) => (
                  <tr key={row.track} style={{ borderBottom: "1px solid var(--border-color)" }}>
                    <td style={{ padding: "0.6rem", fontWeight: 600 }}>{row.track}</td>
                    <td style={{ padding: "0.6rem" }}>{row.duration}</td>
                    <td style={{ padding: "0.6rem" }}>{row.target}</td>
                    <td style={{ padding: "0.6rem" }}>{row.cutoff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "1rem"
          }}
        >
          <div>
            <h3 style={{ fontSize: "1rem", margin: "0 0 0.5rem 0", color: "var(--main-color)" }}>
              Full Mistakes (1.0 each)
            </h3>
            <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.9rem", lineHeight: 1.65 }}>
              {FULL_MISTAKES.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 style={{ fontSize: "1rem", margin: "0 0 0.5rem 0", color: "var(--main-color)" }}>
              Half Mistakes (0.5 each)
            </h3>
            <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.9rem", lineHeight: 1.65 }}>
              {HALF_MISTAKES.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Zero-JS FAQ Accordion */}
      {faqs.length > 0 && (
        <section className="card" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <h2 style={{ fontSize: "1.3rem", margin: "0 0 0.25rem 0", color: "var(--main-color)" }}>
            Frequently Asked Questions
          </h2>
          {faqs.map((faq) => (
            <details key={faq.question} className="faq-item">
              <summary className="faq-summary">
                <span>{faq.question}</span>
                <AppIcon name="expand_more" size={18} className="faq-icon" />
              </summary>
              <div className="faq-answer">{faq.answer}</div>
            </details>
          ))}
        </section>
      )}

      {/* Contextual Internal Links */}
      <nav
        aria-label="Related exam and Hindi typing tests"
        className="card"
        style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem 1.25rem", alignItems: "center", fontSize: "0.9rem" }}
      >
        <span style={{ fontWeight: 700, color: "var(--main-color)" }}>Explore more:</span>
        {SIBLING_LINKS.filter((link) => link.href !== currentPath).map((link) => (
          <Link
            key={link.href}
            href={link.href}
            style={{ color: "var(--accent-color)", textDecoration: "underline" }}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
