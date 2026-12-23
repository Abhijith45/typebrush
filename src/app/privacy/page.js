import Schema from "@/components/layout/Schema";
import { SITE_CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "Privacy Policy | TypeBrush",
  description: "Read how TypeBrush handles local browser storage, aggregate analytics, and keystroke privacy without requiring an account.",
  alternates: {
    canonical: `${SITE_URL}/privacy`
  },
  openGraph: {
    title: "Privacy Policy | TypeBrush",
    description: "Typing tests run locally in your browser with no mandatory accounts and zero keystroke logging.",
    url: `${SITE_URL}/privacy`,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website"
  }
};

export default function PrivacyPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Privacy Policy", item: `${SITE_URL}/privacy` }
    ]
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <Schema data={breadcrumbSchema} />

      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Privacy Policy</h1>
        <p style={{ color: "var(--text-color)", opacity: 0.85 }}>
          Last updated: December 23, 2026
        </p>
      </div>

      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem", color: "var(--accent-color)" }}>Local-first typing and zero keystroke logging</h2>
        <p style={{ fontSize: "0.95rem", lineHeight: "1.6rem" }}>
          Guest typing requires no account. Keystroke validation, WPM math, mistake diffs, and saved history all run inside your web browser using local storage (IndexedDB and localStorage). We never transmit or store the text you type.
        </p>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem" }}>Optional Google Sign-In and cloud sync</h2>
        <p style={{ fontSize: "0.95rem", lineHeight: "1.6rem" }}>
          If you choose to sign in with Google to sync history across devices, Supabase stores your email address, user ID, typing scores, exam metadata, gym progress levels, bigram timing stats, and preferences in PostgreSQL with Row-Level Security. Typed passages and raw keystrokes are stripped before syncing and never leave your browser.
        </p>
        <p style={{ fontSize: "0.95rem", lineHeight: "1.6rem" }}>
          You can clear all synced cloud records anytime from the account menu using <strong>Delete my cloud records</strong>. To remove your Google login entry itself, email{" "}
          <a href={`mailto:${SITE_CONTACT_EMAIL}`} style={{ color: "var(--accent-color)", textDecoration: "underline" }}>
            {SITE_CONTACT_EMAIL}
          </a>{" "}
          from the signed-in address.
        </p>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem" }}>Analytics and cookies</h2>
        <p style={{ fontSize: "0.95rem", lineHeight: "1.6rem" }}>
          We use Google Analytics 4 to measure aggregate page visits and basic feature events such as test starts, test completions, and Hindi layout choices. We never send typed passages or individual keystrokes to analytics. We do not display targeted ads during typing sessions.
        </p>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem" }}>Contact</h2>
        <p style={{ fontSize: "0.95rem", lineHeight: "1.6rem" }}>
          Questions about this policy can be sent to{" "}
          <a href={`mailto:${SITE_CONTACT_EMAIL}`} style={{ color: "var(--accent-color)", textDecoration: "underline" }}>
            {SITE_CONTACT_EMAIL}
          </a>.
        </p>
      </section>
    </div>
  );
}
