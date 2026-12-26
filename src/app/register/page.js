import { Suspense } from "react";
import AuthCard from "@/components/auth/AuthCard";
import { SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "Create account | TypeBrush",
  description: "Create an optional TypeBrush account to sync typing scores and exam history across devices.",
  alternates: {
    canonical: `${SITE_URL}/register`
  },
  robots: {
    index: false,
    follow: false
  }
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div style={{ padding: "3rem 1rem", textAlign: "center" }}>Loading...</div>}>
      <AuthCard initialMode="register" />
    </Suspense>
  );
}
