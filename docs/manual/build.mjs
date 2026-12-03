// Renders a paged.js edition of the manual to a dated PDF with a locally installed Chrome.
// Usage: npm install && npm run build                 → current edition (manual-th.html)
//        node build.mjs 2026-10                       → an archived edition (manual-th-2026-10.html)
// CHROME_PATH overrides the Chrome location. Each edition is kept as its own PDF.
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { chromium } from "playwright-core";

const CURRENT_EDITION = "2026-12"; // bump together with APP_VERSION (src/lib/config.ts)

const dir = path.dirname(fileURLToPath(import.meta.url));
const edition = process.argv[2] ?? CURRENT_EDITION;
const src = path.join(dir, edition === CURRENT_EDITION ? "manual-th.html" : `manual-th-${edition}.html`);
const out = path.join(dir, "..", `user-manual-th-${edition}.pdf`);
const executablePath = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

const browser = await chromium.launch({ executablePath, args: ["--allow-file-access-from-files"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.log("pageerror", e.message));
await page.goto(pathToFileURL(src).href, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.pagedDone, null, { timeout: 180000 });
console.log("pages", await page.evaluate(() => document.querySelectorAll(".pagedjs_page").length));
await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
await browser.close();
console.log("wrote", out);
