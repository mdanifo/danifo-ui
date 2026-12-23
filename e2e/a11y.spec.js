import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { DESKTOP, PHONE, heading } from "./helpers.js";

// Each page of the demo, in both themes, through axe's WCAG A and AA rules:
// contrast above all, which a palette change can break in one theme only.
const PAGES = ["/#/drawer/home", "/#/drawer/components", "/#/tabs/home", "/#/sidebar/components"];

for (const scheme of ["light", "dark"]) {
  for (const [name, device] of [["desktop", DESKTOP], ["phone", PHONE]]) {
    test.describe(`axe, ${scheme}, ${name}`, () => {
      test.use(device);
      for (const path of PAGES) {
        test(path, async ({ page }) => {
          await page.emulateMedia({ colorScheme: scheme });
          await page.goto(path);
          await expect(heading(page)).toBeVisible();
          await expect(page.locator("html")).toHaveAttribute("data-bs-theme", scheme);
          const { violations } = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();
          const report = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
          expect(report).toEqual([]);
        });
      }
    });
  }
}
