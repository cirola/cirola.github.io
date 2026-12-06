import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const cases = ["tienda-api", "sigiv-ferreteria", "proof-of-call"];
for (const language of ["es", "en"]) {
  const prefix = language === "en" ? "/en" : "";
  for (const path of ["/", "/cv/", ...cases.map(id => `/proyectos/${id}/`)]) {
    test(`${language} ${path} · links, accessibility and responsive layout`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      const response = await page.goto(prefix + path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("a.language")).toHaveAttribute("href", (prefix ? "" : "/en") + path);
      for (const width of [360, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
      const otherLanguage = prefix ? "es" : "en";
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(result.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
      if (path === "/cv/") {
        await page.emulateMedia({ media: "print" });
        await expect(page.locator(".print-button")).toBeHidden();
        await page.emulateMedia({ media: "screen" });
      }
      await page.locator("a.language").press("Enter");
      await expect(page.locator("html")).toHaveAttribute("lang", otherLanguage);
      expect(errors).toEqual([]);
    });
  }
  test(`${language} · project simulations`, async ({ page }) => {
    await page.goto(prefix + "/proyectos/tienda-api/#demo");
    await page.getByRole("combobox").selectOption("30");
    await expect(page.locator("[data-price]:visible")).toHaveCount(2);
    await page.getByRole("combobox").selectOption("100");
    await expect(page.locator("[data-price]:visible")).toHaveCount(0);
    await expect(page.locator("output")).toContainText("0");
    await page.goto(prefix + "/proyectos/sigiv-ferreteria/#demo");
    await page.locator("button[type=submit]").click();
    const sale = page.locator("output");
    await expect(sale).toContainText(/3.*2/);
    await page.getByRole("spinbutton").fill("4");
    await page.locator("button[type=submit]").click();
    await expect(sale).toContainText(/rechazada|rejected/);
    await expect(sale).toContainText(/3.*2/);
    await page.locator("button[type=reset]").click();
    await expect(sale).toContainText(/5.*0/);
    await page.goto(prefix + "/proyectos/proof-of-call/#demo");
    await page.locator("[data-save]").click();
    await page.getByRole("combobox").selectOption("below");
    await page.locator("[data-reveal]").click();
    await expect(page.locator("output")).toContainText(/difiere|differs/);
    await page.getByRole("combobox").selectOption("above");
    await page.locator("[data-reveal]").click();
    await expect(page.locator("output")).toContainText("110");
    await page.locator("button[type=reset]").click();
    await expect(page.locator("[data-reveal]")).toBeDisabled();
    await page.goto(prefix + "/");
    for (const title of ["Mis Tareas", "File Organizer", "Active Brain"]) {
      const entry = page.locator(".repository-list li").filter({ hasText: title });
      await entry.locator("summary").first().press("Enter");
      if (title === "Mis Tareas") {
        await entry.getByRole("checkbox").check();
        await expect(entry.getByRole("checkbox")).toBeChecked();
      } else {
        await entry.locator(".mini-demo summary").press("Enter");
        await expect(entry.locator(".mini-demo details")).toHaveAttribute("open", "");
      }
    }
  });
}
