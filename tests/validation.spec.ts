import { test, expect } from "@playwright/test";
test("template conflicts and invalid variables point to the correct field", async ({
  page,
}) => {
  await page.goto("/login");
  await page
    .getByRole("textbox", { name: "Email address" })
    .fill("admin@example.invalid");
  await page.locator("#password:visible").fill(process.env.QA_PASSWORD!);
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await expect(page).toHaveURL(/dashboard/);
  await page.goto("/dashboard/templates");
  await page.getByText("New template", { exact: true }).click();
  const form = page.locator("details[open] form").first();
  await form.locator("[name=name]").fill("Welcome to FitPulse");
  await form.locator("[name=subject]").fill("Welcome");
  for (const [body, field, status] of [
    ["Hello {{firstName}}", "name", 409],
    ["Hello {{wrongField}}", "body", 422],
  ] as const) {
    await form.locator("[name=body]").fill(body);
    const result = page.waitForResponse(
      (r) => r.url().endsWith("/workspace") && r.request().method() === "POST",
    );
    await form.locator("[type=submit]").click();
    const response = await result;
    const json = await response.json();
    await expect(form.locator("[role=alert]")).toHaveText(json.error);
    expect.soft(response.status()).toBe(status);
    expect.soft(json.field).toBe(field);
    expect
      .soft(
        await form.locator("[name=" + field + "]").getAttribute("aria-invalid"),
      )
      .toBe("true");
  }
});
