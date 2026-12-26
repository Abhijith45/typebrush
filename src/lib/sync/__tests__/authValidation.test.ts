import { describe, expect, it } from "vitest";
import {
  getSafeRedirectPath,
  mapAuthError,
  validateConfirmPassword,
  validateEmail,
  validatePassword
} from "../authValidation";

describe("authValidation", () => {
  it("validates email addresses cleanly", () => {
    expect(validateEmail("")).toEqual({ valid: false, error: "Enter your email address." });
    expect(validateEmail("not-an-email").valid).toBe(false);
    expect(validateEmail("  user@example.com  ")).toEqual({ valid: true });
  });

  it("enforces password rules by mode", () => {
    expect(validatePassword("", "login").valid).toBe(false);
    expect(validatePassword("abc", "login").valid).toBe(true);
    expect(validatePassword("short", "register").valid).toBe(false);
    expect(validatePassword("longenough", "register").valid).toBe(true);
    expect(validatePassword("", "reset").valid).toBe(true);
  });

  it("detects password confirmation mismatch", () => {
    expect(validateConfirmPassword("secret123", "").valid).toBe(false);
    expect(validateConfirmPassword("secret123", "secret124").valid).toBe(false);
    expect(validateConfirmPassword("secret123", "secret123").valid).toBe(true);
  });

  it("blocks open redirect URLs and permits safe relative paths", () => {
    expect(getSafeRedirectPath("/exam")).toBe("/exam");
    expect(getSafeRedirectPath("/hindi-typing-test/mangal")).toBe("/hindi-typing-test/mangal");
    expect(getSafeRedirectPath("https://evil.com")).toBe("/");
    expect(getSafeRedirectPath("//evil.com/login")).toBe("/");
    expect(getSafeRedirectPath("/\\evil.com")).toBe("/");
    expect(getSafeRedirectPath(null)).toBe("/");
  });

  it("maps raw Supabase errors into clear messages", () => {
    expect(
      mapAuthError({ code: "validation_failed", message: "Unsupported provider: provider is not enabled" })
    ).toContain("Google sign-in is not enabled yet");
    expect(mapAuthError({ message: "Invalid login credentials" })).toBe("Incorrect email or password.");
    expect(mapAuthError({ message: "User already registered" })).toContain("already exists");
    expect(mapAuthError({ message: "Email not confirmed" })).toContain("confirm your email");
    expect(mapAuthError({ code: "over_email_send_rate_limit", message: "rate limit" })).toContain(
      "Too many attempts"
    );
    expect(mapAuthError(null)).toBe("Something went wrong. Please try again.");
  });
});
