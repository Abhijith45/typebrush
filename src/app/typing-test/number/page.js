import Link from "next/link";
import NumberDataEntryTabs from "@/components/typing/NumberDataEntryTabs";

export const metadata = {
  title: "Number Typing Test - Practice Numeric Keypad Speed | TypeBrush",
  description: "Free number typing test online. Practice typing digit sequences, decimals, and number codes. Ideal for data entry operators, billing staff, and banking exam prep.",
  alternates: {
    canonical: "https://typebrush.softics.in/typing-test/number"
  },
  openGraph: {
    title: "Number Typing Test - Practice Numeric Keypad Speed | TypeBrush",
    description: "Free number typing test online. Practice typing digit sequences and number codes. No sign-up required.",
    url: "https://typebrush.softics.in/typing-test/number",
    siteName: "TypeBrush",
    locale: "en_US",
    type: "website"
  }
};

export default function NumberTest() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>

      <div>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Number Typing Test</h1>
        <p style={{ color: "var(--text-color)", opacity: 0.8, lineHeight: "1.6rem" }}>
          Practice typing numeric sequences, decimals, and number codes. Designed for data entry operators, billing specialists, accounting professionals, and anyone preparing for banking or government data entry exams.
        </p>
      </div>

      <div>
        <NumberDataEntryTabs duration={60} />
      </div>

      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem", margin: 0, color: "var(--accent-color)" }}>
          When to use each number drill
        </h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-color)", textAlign: "left" }}>
                <th style={{ padding: "0.55rem 0.5rem" }}>Tab</th>
                <th style={{ padding: "0.55rem 0.5rem" }}>What it practices</th>
                <th style={{ padding: "0.55rem 0.5rem" }}>Useful for</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--sub-alt-color)" }}>
                <td style={{ padding: "0.55rem 0.5rem", fontWeight: 600 }}>Pure Numpad</td>
                <td style={{ padding: "0.55rem 0.5rem" }}>Digit blocks, decimals, and rapid numeric runs</td>
                <td style={{ padding: "0.55rem 0.5rem" }}>Billing desks, inventory entry, and numeric speed checks</td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--sub-alt-color)" }}>
                <td style={{ padding: "0.55rem 0.5rem", fontWeight: 600 }}>Dates &amp; Currency</td>
                <td style={{ padding: "0.55rem 0.5rem" }}>Date formats with slashes or dashes plus Rs. and ₹ amounts</td>
                <td style={{ padding: "0.55rem 0.5rem" }}>Accounting, banking ledgers, and clerk data entry</td>
              </tr>
              <tr>
                <td style={{ padding: "0.55rem 0.5rem", fontWeight: 600 }}>Alphanumeric Codes</td>
                <td style={{ padding: "0.55rem 0.5rem" }}>Mixed letters and digits like invoice IDs and GST numbers</td>
                <td style={{ padding: "0.55rem 0.5rem" }}>GST entry, logistics tracking, and government portal forms</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <h2 style={{ fontSize: "1.25rem", color: "var(--accent-color)" }}>Why Practice Number Typing?</h2>
        <p style={{ fontSize: "0.95rem", opacity: 0.8, lineHeight: "1.6rem" }}>
          Typing numbers requires reaching away from the home row to the top number row or using the Numpad - an entirely different muscle movement than standard letter typing. Regular number typing practice builds the accuracy and speed needed for data entry jobs, banking operations, inventory management, and financial record-keeping.
        </p>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", fontSize: "0.9rem", borderTop: "1px solid var(--sub-alt-color)", paddingTop: "1rem" }}>
          <span>Try standard tests:</span>
          <Link href="/typing-test/1-minute" style={{ color: "var(--accent-color)", textDecoration: "underline" }}>1-Minute Test</Link>
          <Link href="/typing-practice" style={{ color: "var(--accent-color)", textDecoration: "underline" }}>Practice Section</Link>
        </div>
      </section>
    </div>
  );
}
