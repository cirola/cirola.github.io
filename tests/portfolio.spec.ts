import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const cases = ["tienda-api", "sigiv-ferreteria", "proof-of-call"];
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectAccessible(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
}

for (const language of ["es", "en"]) {
  const prefix = language === "en" ? "/en" : "";
  const otherLanguage = prefix ? "es" : "en";

  for (const path of ["/", "/cv/", ...cases.map((id) => `/proyectos/${id}/`)]) {
    test(`${language} ${path} · layout, accessibility in both themes, language switch`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const response = await page.goto(prefix + path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("a.language")).toHaveAttribute("href", (prefix ? "" : "/en") + path);
      for (const width of [360, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow at ${width}px`).toBe(true);
      }
      await expectAccessible(page);
      await page.locator(".theme-toggle").click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      await expectAccessible(page);
      await page.locator("a.language").press("Enter");
      await expect(page.locator("html")).toHaveAttribute("lang", otherLanguage);
      await expect(page.locator("html"), "theme persists across pages").toHaveAttribute("data-theme", "light");
      expect(errors).toEqual([]);
    });
  }

  test(`${language} · résumé has dates, contact, PDF and print layout`, async ({ page, request }) => {
    await page.goto(prefix + "/cv/");
    await expect(page.locator(".entry-date").first()).toContainText(/2022.*2023/);
    await expect(page.locator(".resume-contact")).toContainText("@");
    const pdf = page.locator(`a[href="/ciro-urrustarazu-cv-${language}.pdf"]`).first();
    await expect(pdf).toHaveAttribute("download", "");
    const file = await request.get(`/ciro-urrustarazu-cv-${language}.pdf`);
    expect(file.status()).toBe(200);
    expect((await file.body()).subarray(0, 5).toString()).toBe("%PDF-");
    await expect(page.locator(".print-button")).toBeVisible();
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".resume-toolbar")).toBeHidden();
    await expect(page.locator(".site-header")).toBeHidden();
  });

  test(`${language} · home tells one story and links every project`, async ({ page }) => {
    await page.goto(prefix + "/");
    await expect(page.locator(".project")).toHaveCount(3);
    await expect(page.locator(".repo")).toHaveCount(3);
    await expect(page.locator(".service")).toHaveCount(3);
    await expect(page.locator(".timeline > li")).toHaveCount(2);
    await expect(page.locator('a[href^="mailto:"]').first()).toBeVisible();
    const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    expect(jsonLd["@type"]).toBe("Person");
    for (const href of await page.locator("a[href]").evaluateAll((links) => links.map((link) => link.getAttribute("href")!))) {
      expect(href, href).toMatch(/^(\/|#|https:\/\/(github\.com\/cirola|www\.linkedin\.com\/in\/cirourrustarazu)|mailto:)/);
    }
    await page.locator(".project a.stretched").first().click();
    await expect(page).toHaveURL(new RegExp(`${prefix}/proyectos/tienda-api/$`));
  });

  test(`${language} · API console follows the repository rules`, async ({ page }) => {
    await page.goto(prefix + "/proyectos/tienda-api/#demo");
    const status = page.locator("[data-status]");
    await page.locator('[data-preset="filter"]').click();
    await expect(status).toHaveText(/200 OK/);
    const body = JSON.parse((await page.locator("[data-body]").textContent()) ?? "{}");
    expect(body.total).toBe(7);
    expect(body.items.map((item: { price: number }) => item.price)).toEqual([32, 36, 42, 55, 79]);
    await page.locator('[data-preset="unauthenticated"]').click();
    await expect(status).toHaveText(/401/);
    await expect(page.locator("[data-headers]")).toContainText("WWW-Authenticate: Bearer");
    await page.locator('[data-preset="forbidden"]').click();
    await expect(status).toHaveText(/403/);
    await page.locator('[data-preset="invalid"]').click();
    await expect(status).toHaveText(/422/);
    await expect(page.locator("[data-body]")).toContainText("greater_than");
    await page.locator('[data-preset="created"]').click();
    await expect(status).toHaveText(/201 Created/);
    await expect(page.locator("[data-body]")).toContainText('"id": 10');
    await page.getByLabel("Admin").check();
    await page.locator("select[name=endpoint]").selectOption("delete");
    await page.locator("input[name=product_id]").fill("10");
    await page.locator(".request button[type=submit]").click();
    await expect(status).toHaveText(/204/);
    await page.locator(".request button[type=submit]").click();
    await expect(status).toHaveText(/404/);
    await page.locator("select[name=endpoint]").selectOption("search");
    await page.locator("input[name=q]").fill("monitor");
    await page.locator(".request button[type=submit]").click();
    await expect(page.locator("[data-curl]")).toContainText("/api/products/search?q=monitor");
    expect(JSON.parse((await page.locator("[data-body]").textContent()) ?? "[]")).toHaveLength(3);
  });

  test(`${language} · point of sale commits or rolls back the whole sale`, async ({ page }) => {
    await page.goto(prefix + "/proyectos/sigiv-ferreteria/#demo");
    const drill = page.locator('tr[data-product="101"]');
    const log = page.locator("[data-log]");
    const result = page.locator("[data-result]");
    await expect(page.locator("[data-confirm]")).toBeDisabled();
    await drill.locator("input").fill("2");
    await drill.locator("[data-add]").click();
    await page.locator("[data-confirm]").click();
    await expect(log.locator("li.commit")).toHaveCount(1);
    await expect(result).toHaveAttribute("data-state", "ok");
    await expect(drill.locator("[data-stock-value]")).toHaveText("3");
    // More units than available: rollback, stock untouched.
    await drill.locator("input").fill("4");
    await drill.locator("[data-add]").click();
    await page.locator("[data-confirm]").click();
    await expect(log.locator("li.rollback")).toHaveCount(1);
    await expect(drill.locator("[data-stock-value]")).toHaveText("3");
    await page.locator("[data-remove]").click();
    // Credit limit: 2 × 89.900 + 45.000 > 200.000 on the customer account.
    await drill.locator("input").fill("2");
    await drill.locator("[data-add]").click();
    await page.locator("select[name=customer]").selectOption("1");
    await page.locator("select[name=payment]").selectOption("CTA_CTE");
    await page.locator("[data-confirm]").click();
    await expect(log.locator("li.rollback")).toHaveCount(1);
    await expect(log).toContainText("movimientos_cc");
    await expect(drill.locator("[data-stock-value]")).toHaveText("3");
    // Simulated database failure on the last statement still rolls back.
    await page.locator("[data-remove]").click();
    await page.locator('tr[data-product="102"] [data-add]').click();
    await page.locator("input[name=fail]").check();
    await page.locator("[data-confirm]").click();
    await expect(log).toContainText("ERROR 1205");
    await expect(page.locator('tr[data-product="102"] [data-stock-value]')).toHaveText("12");
    await expect(page.locator("[data-history] tr")).toHaveCount(4);
    await page.locator(".pos [data-reset]").click();
    await expect(drill.locator("[data-stock-value]")).toHaveText("5");
  });

  test(`${language} · commit-reveal registry verifies the hash`, async ({ page }) => {
    await page.goto(prefix + "/proyectos/proof-of-call/#demo");
    const output = page.locator("[data-output]");
    await expect(page.locator("[data-real]")).toHaveText("50%");
    await expect(page.locator("[data-cherry]")).toHaveText("100%");
    await page.locator("[data-commit] button[type=submit]").click();
    await expect(page.locator("[data-hash]")).toHaveText(/^0x[0-9a-f]{64}$/);
    await expect(page.locator("[data-ledger] tr")).toHaveCount(3);
    await page.locator("#reveal-target").fill("3000");
    await page.locator("[data-reveal-form] button[type=submit]").click();
    await expect(output).toContainText("CommitmentMismatch");
    await page.locator("#reveal-target").fill("3400");
    await page.locator("[data-reveal-form] button[type=submit]").click();
    await expect(output).toHaveAttribute("data-state", "ok");
    await expect(page.locator("[data-real]")).toHaveText("67%");
    await page.locator("[data-commit] button[type=submit]").click();
    await page.locator("[data-forfeit]").click();
    await expect(page.locator("[data-real]")).toHaveText("50%");
    await expect(page.locator("[data-cherry]")).toHaveText("100%");
    await page.locator(".registry [data-reset]").click();
    await expect(page.locator("[data-ledger] tr")).toHaveCount(2);
  });

  test(`${language} · unknown address shows the custom 404`, async ({ page }) => {
    const response = await page.goto(`${prefix}/no-existe/`);
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveText("404");
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator("[data-path]")).toHaveText(`${prefix}/no-existe/`);
    await expect(page.locator("[data-home]")).toHaveAttribute("href", prefix ? "/en/" : "/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expectAccessible(page);
  });
}
