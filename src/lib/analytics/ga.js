export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";

function isGtagReady() {
  return typeof window !== "undefined" && typeof window.gtag === "function" && Boolean(GA_MEASUREMENT_ID);
}

/**
 * Send a page view event to GA4. Safe no-op when GA4 is unconfigured or offline.
 */
export function trackPageView(url) {
  if (!isGtagReady()) return;
  window.gtag("config", GA_MEASUREMENT_ID, {
    page_path: url
  });
}

/**
 * Send a custom event to GA4. Safe no-op when GA4 is unconfigured or offline.
 */
export function trackEvent(eventName, params = {}) {
  if (!isGtagReady() || !eventName) return;
  window.gtag("event", eventName, params);
}

export function trackExamTestStart(params = {}) {
  trackEvent("exam_test_start", params);
}

export function trackExamTestComplete({
  preset,
  language,
  layout,
  passed,
  backspaceLocked
} = {}) {
  trackEvent("exam_test_complete", {
    preset,
    language,
    layout,
    passed: Boolean(passed),
    backspace_locked: Boolean(backspaceLocked)
  });
}

export function trackHindiLayoutSelected(layout) {
  trackEvent("hindi_layout_selected", { layout });
}

export function trackScorecardPdfDownloaded(params = {}) {
  trackEvent("scorecard_pdf_downloaded", params);
}

export function trackExamPassInterestClick(source = "unknown") {
  trackEvent("exam_pass_interest_click", { source });
}

export function trackAuthSignInStart() {
  trackEvent("auth_signin_start");
}

export function trackAuthSignInSuccess() {
  trackEvent("auth_signin_success");
}

export function trackAuthSyncComplete(params = {}) {
  trackEvent("auth_sync_complete", params);
}
