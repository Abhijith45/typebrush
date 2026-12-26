import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BottomNav from "@/components/layout/BottomNav";
import MuiThemeProvider from "@/theme/muiThemeProvider";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import AuthProvider from "@/components/auth/AuthProvider";
import { SITE_LOGO_ICONS, SITE_NAME, SITE_URL } from "@/lib/siteConfig";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Free Typing Test Online - Check Your WPM & Accuracy | TypeBrush",
    template: "%s"
  },
  description: "Take a free online typing test and check your WPM and accuracy. Practice with timed tests, paragraphs, passages, and targeted Typing Gym drills. No account required.",
  keywords: [
    "typing test",
    "online typing test",
    "typing speed test",
    "free typing test",
    "typing practice",
    "WPM test",
    "words per minute",
    "number typing test",
    "typing test for beginners",
    "10 finger typing",
    "SSC typing test",
    "typing speed check",
    "keyboard practice",
    "touch typing"
  ],
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: "Free Typing Test Online - Check Your WPM & Accuracy | TypeBrush",
    description: "Test and improve your typing speed for free. Timed tests, targeted Typing Gym drills, and personalized weak-key recommendations. No account needed.",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [{ url: SITE_LOGO_ICONS[512], width: 512, height: 512, alt: "TypeBrush logo" }]
  },
  twitter: {
    card: "summary",
    title: "Free Typing Test Online - Check Your WPM & Accuracy | TypeBrush",
    description: "Test and improve your typing speed for free. Timed tests, targeted drills, and personalized weak-key recommendations.",
    site: "@typebrush",
    images: [SITE_LOGO_ICONS[512]]
  },
  robots: {
    index: true,
    follow: true
  },
  icons: {
    icon: [
      { url: SITE_LOGO_ICONS[16], sizes: "16x16", type: "image/png" },
      { url: SITE_LOGO_ICONS[32], sizes: "32x32", type: "image/png" },
      { url: SITE_LOGO_ICONS[48], sizes: "48x48", type: "image/png" }
    ],
    shortcut: [{ url: SITE_LOGO_ICONS[32], sizes: "32x32", type: "image/png" }],
    apple: [{ url: SITE_LOGO_ICONS[180], sizes: "180x180", type: "image/png" }]
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning={true}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme') || 'dark';
                  document.documentElement.setAttribute('data-theme', theme);
                } catch (e) {}
              })();
            `
          }}
        />
      </head>
      <body>
        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>
        <GoogleAnalytics />
        <AppRouterCacheProvider>
          <MuiThemeProvider>
            <AuthProvider>
              <Header />
              <main id="main-content" tabIndex={-1}>{children}</main>
              <Footer />
              <BottomNav />
            </AuthProvider>
          </MuiThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
