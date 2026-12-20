# TypeBrush - Production Deployment Guide

This guide documents the procedures for compiling and launching TypeBrush.

---

## 1. Production Build Commands

To build the application locally or in CI environments:
```bash
# Verify ESLint syntax compliance
npm run lint

# Compile production bundles
npm run build
```

---

## 2. Environment Variables Configuration

Ensure the following variables are declared inside `.env.local` before building:
- `NEXT_PUBLIC_FEEDBACK_API_URL`: Targets the Google Apps Script Web App API endpoint.
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`: Optional Google Analytics 4 Measurement ID (e.g., `G-XXXXXXXXXX`).

---

## 3. Post-Deployment Verification
1. Verify `https://typebrush.netlify.app/*` returns HTTP `301` to `https://typebrush.softics.in/:splat`.
2. Verify `https://typebrush.softics.in/sitemap.xml` returns valid sitemap XML content.
3. Confirm robots access triggers are allowing search crawler indexes.
4. Validate client-side feedback submission dispatches.
5. Confirm GA4 Realtime receives page views when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is configured.
