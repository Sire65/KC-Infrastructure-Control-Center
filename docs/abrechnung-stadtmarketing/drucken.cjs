// HTML → PDF mit dem vorinstallierten Chromium (Playwright)
const { chromium } = require("playwright");
const path = require("node:path");
(async () => {
  const b = await chromium.launch();
  const s = await b.newPage();
  for (const v of ["cd", "neutral"]) {
    await s.goto("file://" + path.join(__dirname, `verzehr-stadtmarketing-${v}.html`));
    await s.pdf({ path: path.join(__dirname, `Verzehraufstellung-Stadtmarketing-Werne-WM2026-${v === "cd" ? "Kopfbogen" : "neutral"}.pdf`), format: "A4", printBackground: true, preferCSSPageSize: true });
  }
  await b.close();
})();
