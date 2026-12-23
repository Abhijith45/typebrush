import Schema from "@/components/layout/Schema";
import { SITE_CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "Terms of Service | TypeBrush",
  description: "Read the simple Terms of Service for using TypeBrush free browser-based typing tests, exam mocks, and practice drills.",
  alternates: {
    canonical: `${SITE_URL}/terms`
  },
  openGraph: {
    title: "Terms of Service | TypeBrush",
    description: "Simple terms covering acceptable use, practice-only exam simulations, and disclaimers for TypeBrush.",
    url: `${SITE_URL}/terms`,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website"
  }
};

export default function TermsPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Terms of Service", item: `${SITE_URL}/terms` }
    ]
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <Schema data={breadcrumbSchema} />

      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Terms of Service</h1>
        <p style={{ color: "var(--text-color)", opacity: 0.85 }}>
          Last updated: December 23, 2026
        </p>
      </div>

      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem", color: "var(--accent-color)" }}>1. Acceptable use</h2>
        <p style={{ fontSize: "0.95rem", lineHeight: "1.6rem" }}>
          TypeBrush provides free browser-based typing tests and drills for personal and educational practice. Use the site through a standard web browser. Do not run automated scraping, denial-of-service scripts, or malicious code against the service.
        </p>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem" }}>2. Content and ownership</h2>
        <p style={{ fontSize: "0.95rem", lineHeight: "1.6rem" }}>
          The site design, code, UI elements, and original practice passages belong to TypeBrush. You may practice on the site and share your own exported scorecards, but you may not copy or resell the interactive test engine without written permission.
        </p>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem" }}>3. Practice simulations and warranties</h2>
        <p style={{ fontSize: "0.95rem", lineHeight: "1.6rem" }}>
          TypeBrush is provided as is without warranties of any kind. Exam presets for SSC CHSL, SSC CGL DEST, RRB NTPC, and Hindi layouts are independent practice tools and are not affiliated with SSC, RRB, or any government body. Always verify final rules and cutoffs against your official exam notification.
        </p>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem" }}>4. Optional accounts and shared devices</h2>
        <p style={{ fontSize: "0.95rem", lineHeight: "1.6rem" }}>
          Signing in with Google is optional and only used to sync your typing history across devices. If you sign in on a shared or public computer, sign out from the account menu when you finish.
        </p>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem" }}>5. Contact</h2>
        <p style={{ fontSize: "0.95rem", lineHeight: "1.6rem" }}>
          For questions about these terms, email{" "}
          <a href={`mailto:${SITE_CONTACT_EMAIL}`} style={{ color: "var(--accent-color)", textDecoration: "underline" }}>
            {SITE_CONTACT_EMAIL}
          </a>.
        </p>
      </section>
    </div>
  );
}
