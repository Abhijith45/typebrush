import { Suspense } from "react";
import AuthCard from "@/components/auth/AuthCard";
import { SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "Sign in | TypeBrush",
  description: "Sign in to TypeBrush to sync your typing scores and exam history across devices.",
  alternates: {
    canonical: `${SITE_URL}/login`
  },
  robots: {
    index: false,
    follow: false
  }
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ padding: "3rem 1rem", textAlign: "center" }}>Loading...</div>}>
      <AuthCard initialMode="login" />
    </Suspense>
  );
}
