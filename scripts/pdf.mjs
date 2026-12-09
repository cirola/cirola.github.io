// Renders the résumé pages from dist/ into PDF files after `astro build`.
// A tiny static server is used so absolute asset paths (/_astro/...) resolve.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { chromium } from "@playwright/test";

const dist = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  let file = normalize(join(dist, decodeURIComponent(url.pathname)));
  if (!file.startsWith(normalize(dist))) return response.writeHead(403).end();
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) return response.writeHead(404).end();
  response.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(response);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const browser = await chromium.launch({ channel: process.env.CI ? "chromium" : "chrome" });
try {
  const page = await browser.newPage();
  // Print media from the start: no colour transitions from the dark screen theme.
  await page.emulateMedia({ media: "print" });
  for (const [language, path] of [["es", "/cv/"], ["en", "/en/cv/"]]) {
    await page.goto(`http://127.0.0.1:${port}${path}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const output = join(dist, `ciro-urrustarazu-cv-${language}.pdf`);
    await page.pdf({ path: output, format: "A4", printBackground: true, preferCSSPageSize: true });
    console.log(`PDF ${language}: ${output}`);
  }
} finally {
  await browser.close();
  server.close();
}
