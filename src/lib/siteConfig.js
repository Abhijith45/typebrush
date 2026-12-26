export const SITE_DOMAIN = "typebrush.softics.in";
export const SITE_URL = `https://${SITE_DOMAIN}`;
export const SITE_NAME = "TypeBrush";
export const SITE_CONTACT_EMAIL = "softicsit@gmail.com";

export const SITE_LOGO_ICONS = {
  16: "https://res.cloudinary.com/rawabhi/image/upload/v1798207008/typebrush_16px_zvzsyu.png",
  32: "https://res.cloudinary.com/rawabhi/image/upload/v1798207008/typebrush_32px_culdb6.png",
  48: "https://res.cloudinary.com/rawabhi/image/upload/v1798207007/typebrush_48px_n5tpva.png",
  180: "https://res.cloudinary.com/rawabhi/image/upload/v1798207007/typebrush_180px_n3hkes.png",
  512: "https://res.cloudinary.com/rawabhi/image/upload/v1798207008/typebrush_512px_i9k4cq.png"
};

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
