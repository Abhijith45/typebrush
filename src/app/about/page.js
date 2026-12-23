import Link from "next/link";
import Schema from "@/components/layout/Schema";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "About TypeBrush: Free Online Typing Practice & Exam Prep",
  description:
    "Learn how TypeBrush works: free browser-based typing tests, SSC/RRB mocks, and Hindi layouts with local storage, no ads, and no keystroke logging.",
  alternates: {
    canonical: `${SITE_URL}/about`
  },
  openGraph: {
    title: "About TypeBrush: Free Online Typing Practice & Exam Prep",
    description:
      "Free browser-based typing tests, SSC/RRB mocks, and Hindi layouts with local storage and no keystroke logging.",
    url: `${SITE_URL}/about`,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website"
  }
};

export default function AboutPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "About", item: `${SITE_URL}/about` }
    ]
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <Schema data={breadcrumbSchema} />

      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>About TypeBrush</h1>
        <p style={{ color: "var(--text-color)", opacity: 0.85, lineHeight: 1.65 }}>
          TypeBrush is a free browser-based typing platform for daily speed practice and Indian government skill tests. You can open any test without creating an account, watching ads, or having your typed text logged.
        </p>
      </div>

      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem", color: "var(--accent-color)" }}>Why we built it</h2>
        <p style={{ fontSize: "0.95rem", lineHeight: "1.6rem" }}>
          Typing speed and accuracy directly affect clerical jobs, data entry work, and exams such as SSC CHSL, SSC CGL DEST, and RRB NTPC. Most free typing sites interrupt practice with cluttered banners, login prompts, or English-only tests that ignore official Full and Half mistake scoring.
        </p>
        <p style={{ fontSize: "0.95rem", lineHeight: "1.6rem" }}>
          We built TypeBrush to run calculations locally in your browser so tests stay fast and responsive. Your history, weak-key stats, and exam attempts stay on your device, and the text you type never leaves your browser.
        </p>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem" }}>What you can practice</h2>
        <ul style={{ paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.55rem", fontSize: "0.95rem", lineHeight: 1.6 }}>
          <li>
            Timed English tests in 1, 2, 5, and 10 minute lengths to check net WPM, accuracy, and error count.
          </li>
          <li>
            Split-screen exam mocks for SSC CHSL (LDC/JSA and DEO), SSC CGL Tier-2 DEST, and RRB NTPC with Full (1.0) and Half (0.5) mistake scoring.
          </li>
          <li>
            Hindi typing for Mangal (Remington Gail and Inscript) and Kruti Dev 010 key positions directly on an English (US) QWERTY keyboard.
          </li>
          <li>
            Numeric, date, currency, and alphanumeric code drills built for billing, accounting, and GST data entry.
          </li>
          <li>
            Untimed paragraph and passage exercises across Easy, Medium, and Hard levels.
          </li>
          <li>
            Typing Gym drills targeting weak keys, slow key pairs, symbols, and short speed bursts based on your own history.
          </li>
        </ul>
        <p style={{ fontSize: "0.95rem", lineHeight: 1.6, margin: 0, opacity: 0.9 }}>
          All scoring runs locally on your device, and guest play requires no account. If you want your history across devices, optional Google Sign-In syncs scores and progress (never typed text) via Supabase. Basic aggregate analytics (Google Analytics 4) count page visits and test completions without recording what you type. See our <Link href="/privacy" style={{ color: "var(--accent-color)", textDecoration: "underline" }}>Privacy Policy</Link> for details.
        </p>
      </section>

      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", fontSize: "0.95rem", marginTop: "0.5rem" }}>
        <span>Jump to a tool:</span>
        <Link href="/typing-test" style={{ color: "var(--accent-color)", textDecoration: "underline" }}>Typing tests</Link>
        <Link href="/exam" style={{ color: "var(--accent-color)", textDecoration: "underline" }}>Exam simulator</Link>
        <Link href="/hindi-typing-test" style={{ color: "var(--accent-color)", textDecoration: "underline" }}>Hindi typing</Link>
        <Link href="/typing-gym" style={{ color: "var(--accent-color)", textDecoration: "underline" }}>Typing Gym</Link>
        <Link href="/typing-practice" style={{ color: "var(--accent-color)", textDecoration: "underline" }}>Practice exercises</Link>
      </div>
    </div>
  );
}
