export const SITE_DOMAIN = "typebrush.softics.in";
export const SITE_URL = `https://${SITE_DOMAIN}`;
export const SITE_NAME = "TypeBrush";
export const SITE_CONTACT_EMAIL = "softicsit@gmail.com";

export const RETAINED_V1_ROUTES = [
  "",
  "/typing-test",
  "/typing-speed-test",
  "/typing-gym",
  "/touch-typing",
  "/wpm-calculator",
  "/typing-practice",
  "/typing-test/1-minute",
  "/typing-test/2-minute",
  "/typing-test/5-minute",
  "/typing-test/10-minute",
  "/typing-test/number",
  "/typing-practice/english-paragraph",
  "/typing-practice/english-passage",
  "/about",
  "/privacy",
  "/terms"
];

export const V2_EXAM_ROUTES = [
  "/exam",
  "/ssc-cgl-typing-test",
  "/ssc-chsl-typing-test",
  "/rrb-ntpc-typing-test",
  "/hindi-typing-test",
  "/hindi-typing-test/mangal",
  "/hindi-typing-test/kruti-dev"
];

export const ALL_INDEXABLE_ROUTES = [...RETAINED_V1_ROUTES, ...V2_EXAM_ROUTES];
