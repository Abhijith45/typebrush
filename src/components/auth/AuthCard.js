"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Divider from "@mui/material/Divider";
import Box from "@mui/material/Box";
import { useAuth } from "./AuthProvider";
import {
  getSafeRedirectPath,
  validateConfirmPassword,
  validateEmail,
  validatePassword
} from "@/lib/sync/authValidation";

const inputStyle = {
  width: "100%",
  padding: "0.7rem 0.85rem",
  borderRadius: "10px",
  border: "1px solid var(--border-color)",
  backgroundColor: "var(--bg-color)",
  color: "var(--main-color)",
  fontSize: "0.95rem",
  outlineOffset: "2px"
};

const labelStyle = {
  display: "block",
  fontSize: "0.88rem",
  fontWeight: 600,
  color: "var(--main-color)",
  marginBottom: "0.35rem"
};

export default function AuthCard({ initialMode = "login" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeRedirectPath(searchParams?.get("next"));

  const {
    user,
    isConfigured,
    googleAuthEnabled,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    resetPassword
  } = useAuth();

  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();

  useEffect(() => {
    if (user) {
      router.replace(nextPath);
    }
  }, [user, nextPath, router]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFormError(null);
    setSuccessMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      setFormError(emailCheck.error);
      return;
    }

    const passwordCheck = validatePassword(password, mode);
    if (!passwordCheck.valid) {
      setFormError(passwordCheck.error);
      return;
    }

    if (mode === "register") {
      const confirmCheck = validateConfirmPassword(password, confirmPassword);
      if (!confirmCheck.valid) {
        setFormError(confirmCheck.error);
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        const res = await signInWithEmail(email, password);
        if (!res.ok) {
          setFormError(res.error);
        }
      } else if (mode === "register") {
        const res = await signUpWithEmail(email, password);
        if (!res.ok) {
          setFormError(res.error);
        } else if (res.needsEmailConfirmation) {
          setSuccessMessage(
            "Account created. Check your inbox and click the confirmation link before signing in."
          );
          setPassword("");
          setConfirmPassword("");
        }
      } else {
        const res = await resetPassword(email);
        if (!res.ok) {
          setFormError(res.error);
        } else {
          setSuccessMessage("Password reset link sent. Check your email inbox.");
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleClick = async () => {
    setFormError(null);
    setSuccessMessage(null);
    setSubmitting(true);
    try {
      const res = await signInWithGoogle();
      if (!res.ok) setFormError(res.error);
    } finally {
      setSubmitting(false);
    }
  };

  const heading =
    mode === "register"
      ? "Create a TypeBrush account"
      : mode === "reset"
        ? "Reset your password"
        : "Sign in to TypeBrush";

  const subtext =
    mode === "register"
      ? "Save typing scores, exam attempts, and gym progress across devices."
      : mode === "reset"
        ? "Enter your account email and we will send you a reset link."
        : "Sync your typing scores and exam history across devices.";

  return (
    <Box sx={{ maxWidth: 440, width: "100%", margin: "1rem auto 2rem auto" }}>
      <div
        className="card"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1.25rem",
          padding: "2rem"
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.6rem", margin: 0, color: "var(--main-color)" }}>{heading}</h1>
          <p style={{ margin: "0.4rem 0 0 0", fontSize: "0.92rem", color: "var(--sub-color)", lineHeight: 1.5 }}>
            {subtext}
          </p>
        </div>

        {!isConfigured ? (
          <Alert severity="info">
            Cloud sync is not configured on this environment. You can continue practicing as a guest and your results will save on this device.
          </Alert>
        ) : null}

        {mode !== "reset" ? (
          <div
            role="tablist"
            aria-label="Account mode"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0.4rem",
              padding: "0.25rem",
              borderRadius: "10px",
              backgroundColor: "var(--sub-alt-color)"
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => switchMode("login")}
              style={{
                padding: "0.5rem",
                borderRadius: "8px",
                border: "none",
                fontWeight: 600,
                fontSize: "0.88rem",
                backgroundColor: mode === "login" ? "var(--surface-color)" : "transparent",
                color: mode === "login" ? "var(--main-color)" : "var(--sub-color)"
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => switchMode("register")}
              style={{
                padding: "0.5rem",
                borderRadius: "8px",
                border: "none",
                fontWeight: 600,
                fontSize: "0.88rem",
                backgroundColor: mode === "register" ? "var(--surface-color)" : "transparent",
                color: mode === "register" ? "var(--main-color)" : "var(--sub-color)"
              }}
            >
              Create account
            </button>
          </div>
        ) : null}

        {formError ? <Alert severity="error">{formError}</Alert> : null}
        {successMessage ? <Alert severity="success">{successMessage}</Alert> : null}

        <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label htmlFor={emailId} style={labelStyle}>
              Email address
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={inputStyle}
              disabled={submitting || !isConfigured}
              required
            />
          </div>

          {mode !== "reset" ? (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                <label htmlFor={passwordId} style={{ ...labelStyle, marginBottom: 0 }}>
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--accent-color)",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    padding: 0
                  }}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id={passwordId}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"}
                style={inputStyle}
                disabled={submitting || !isConfigured}
                required
              />
            </div>
          ) : null}

          {mode === "register" ? (
            <div>
              <label htmlFor={confirmId} style={labelStyle}>
                Confirm password
              </label>
              <input
                id={confirmId}
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                style={inputStyle}
                disabled={submitting || !isConfigured}
                required
              />
            </div>
          ) : null}

          {mode === "login" ? (
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "-0.35rem" }}>
              <button
                type="button"
                onClick={() => switchMode("reset")}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--sub-color)",
                  fontSize: "0.82rem",
                  textDecoration: "underline",
                  padding: 0
                }}
              >
                Forgot password?
              </button>
            </div>
          ) : null}

          <Button
            type="submit"
            variant="contained"
            disabled={submitting || !isConfigured}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              fontSize: "0.95rem",
              py: 1.15,
              borderRadius: "10px",
              backgroundColor: "var(--accent-color)",
              color: "var(--on-accent)",
              "&:hover": {
                backgroundColor: "var(--accent-hover)"
              }
            }}
          >
            {submitting
              ? "Please wait..."
              : mode === "register"
                ? "Create account"
                : mode === "reset"
                  ? "Send reset link"
                  : "Sign in"}
          </Button>
        </form>

        {mode === "reset" ? (
          <button
            type="button"
            onClick={() => switchMode("login")}
            style={{
              background: "none",
              border: "none",
              color: "var(--accent-color)",
              fontSize: "0.88rem",
              fontWeight: 600,
              alignSelf: "center"
            }}
          >
            Back to sign in
          </button>
        ) : null}

        {googleAuthEnabled && mode !== "reset" && isConfigured ? (
          <>
            <Divider sx={{ borderColor: "var(--border-color)", color: "var(--sub-color)", fontSize: "0.8rem" }}>
              or
            </Divider>
            <Button
              type="button"
              variant="outlined"
              onClick={handleGoogleClick}
              disabled={submitting}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.92rem",
                py: 1,
                borderRadius: "10px",
                borderColor: "var(--border-color)",
                color: "var(--main-color)",
                "&:hover": {
                  borderColor: "var(--accent-color)",
                  backgroundColor: "var(--sub-alt-color)"
                }
              }}
            >
              Continue with Google
            </Button>
          </>
        ) : null}

        <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--sub-color)", textAlign: "center", lineHeight: 1.5 }}>
          Accounts are optional. You can always{" "}
          <Link href="/typing-test" style={{ color: "var(--accent-color)", textDecoration: "underline" }}>
            practice as a guest
          </Link>{" "}
          without signing in.
        </p>
      </div>
    </Box>
  );
}
