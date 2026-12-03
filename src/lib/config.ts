// Demo mode shows the "quick login by role" buttons and the reset-demo tool.
// Disabled by default — set NEXT_PUBLIC_DEMO_MODE="true" to enable (dev/staging only).
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

// Release label shown on the login page and in the dashboard top bar. Bump it with each release
// that changes the workflow users see (and record that release in CHANGELOG.md).
export const APP_VERSION = "Dec 2026";
