import { expect, test } from "@playwright/test";

test.describe("DuyNote Cloud SaaS E2E", () => {
  test("landing page renders cleanly, toggles currency, FAQ, and legal pages", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "load" });
    await expect(page.getByText("Habla. Apunta.")).toBeVisible();

    // Ensure mathematical grid lines are gone
    const gridCount = await page.locator(".bg-grid-architectural").count();
    expect(gridCount).toBe(0);

    // Pricing currency toggle CLP <-> USD scoped to #precios
    const pricing = page.locator("#precios");
    const usdButton = pricing.getByRole("button", {
      name: /Internacional \(USD\)/i,
    });
    await usdButton.scrollIntoViewIfNeeded();
    await usdButton.click();
    await expect(pricing.getByText("US$14")).toBeVisible();

    const clpButton = pricing.getByRole("button", {
      name: /Chile \(CLP \$\)/i,
    });
    await clpButton.click();
    await expect(pricing.getByText("$12.990")).toBeVisible();

    // FAQ accordion opens item 2
    const faq2 = page.getByRole("button", {
      name: /¿Qué medios de pago aceptan en Chile/i,
    });
    await faq2.scrollIntoViewIfNeeded();
    await faq2.click();
    await expect(faq2).toHaveAttribute("aria-expanded", "true");

    // Legal pages load
    await page.goto("/privacidad", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /Política de Privacidad/i })
    ).toBeVisible();

    await page.goto("/terminos", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /Términos y Condiciones/i })
    ).toBeVisible();
  });

  test("mock login, notes workspace, and billing page work end-to-end", async ({
    page,
  }) => {
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.getByLabel("Correo electrónico").fill("e2e@duynote.cl");
    await page.getByRole("button", { name: /Entrar a DuyNote/i }).click();

    await page.waitForURL("**/notes", { timeout: 35_000 });
    await expect(page.getByText("Carpetas")).toBeVisible();

    // Billing page humanized copy (no engineering jargon)
    await page.goto("/billing", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /Tu Plan y Consumo Mensual/i })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Suscribirme con Mercado Pago/i })
    ).toBeVisible();

    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toContain("usage_ledger");
    expect(bodyText).not.toContain("Reveniu");
    expect(bodyText).not.toContain("Lemon Squeezy");
  });
});
