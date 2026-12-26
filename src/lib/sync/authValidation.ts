export type AuthMode = "login" | "register" | "reset";

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(raw: string): ValidationResult {
  const email = (raw || "").trim();
  if (!email) {
    return { valid: false, error: "Enter your email address." };
  }
  if (!EMAIL_RE.test(email)) {
    return { valid: false, error: "Enter a valid email address." };
  }
  return { valid: true };
}

export function validatePassword(password: string, mode: AuthMode): ValidationResult {
  if (mode === "reset") return { valid: true };
  if (!password) {
    return { valid: false, error: "Enter your password." };
  }
  if (mode === "register" && password.length < 8) {
    return { valid: false, error: "Password must be at least 8 characters." };
  }
  return { valid: true };
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string
): ValidationResult {
  if (!confirmPassword) {
    return { valid: false, error: "Confirm your password." };
  }
  if (password !== confirmPassword) {
    return { valid: false, error: "Passwords do not match." };
  }
  return { valid: true };
}

/**
 * Only allow internal relative redirect paths (blocks open redirects like https://evil.com or //evil.com).
 */
export function getSafeRedirectPath(rawNext: string | null | undefined): string {
  if (!rawNext || typeof rawNext !== "string") return "/";
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return "/";
  }
  return trimmed;
}

/**
 * Convert raw Supabase Auth error objects or messages into clear user-facing copy.
 */
export function mapAuthError(err: unknown): string {
  if (!err) return "Something went wrong. Please try again.";
  const rawMessage =
    typeof err === "string"
      ? err
      : typeof (err as { message?: unknown }).message === "string"
        ? (err as { message: string }).message
        : "";
  const code =
    typeof (err as { code?: unknown }).code === "string"
      ? (err as { code: string }).code
      : "";
  const combined = `${code} ${rawMessage}`.toLowerCase();

  if (combined.includes("provider is not enabled") || combined.includes("unsupported provider")) {
    return "Google sign-in is not enabled yet. Please use email and password.";
  }
  if (
    combined.includes("invalid login credentials") ||
    combined.includes("invalid_credentials")
  ) {
    return "Incorrect email or password.";
  }
  if (
    combined.includes("user already registered") ||
    combined.includes("user_already_exists") ||
    combined.includes("already been registered")
  ) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (combined.includes("email not confirmed") || combined.includes("email_not_confirmed")) {
    return "Please confirm your email address using the link we sent before signing in.";
  }
  if (combined.includes("rate limit") || combined.includes("over_email_send_rate_limit")) {
    return "Too many attempts right now. Wait a few minutes and try again.";
  }
  if (combined.includes("password should be at least")) {
    return "Password must be at least 8 characters.";
  }
  return rawMessage || "Something went wrong. Please try again.";
}
