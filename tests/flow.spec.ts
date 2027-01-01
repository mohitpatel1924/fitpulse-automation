import { test, expect, type Page } from "@playwright/test";
import { randomUUID, randomBytes, createHash } from "node:crypto";
import { Client } from "pg";
async function capture(page: Page, section: string) {
  if (process.env.QA_RECORD === "1")
    await page.screenshot({
      path: "recordings/work/" + section + ".png",
      animations: "disabled",
    });
}
test("public SEO, access control and invalid callbacks", async ({
  page,
  request,
}) => {
  for (const path of [
    "/",
    "/about",
    "/features",
    "/contact",
    "/integrations",
  ]) {
    const html = await (await request.get(path)).text();
    expect(html).toMatch(/<h1[ >]/);
    expect(html).toContain('name="description"');
    expect(html).toMatch(/<title>[^<]+<\/title>/);
    await page.goto(path);
    for (const width of [390, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      ).toBeLessThanOrEqual(width + 1);
    }
    await capture(page, path.slice(1) || "home");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
  }
  for (const path of ["/sitemap.xml", "/robots.txt", "/api/inngest"])
    expect((await request.get(path)).ok()).toBeTruthy();
  expect((await request.get("/api/admin/workspace")).status()).toBe(401);
  for (const provider of ["resend", "twilio"])
    expect(
      (await request.post("/api/hooks/" + provider, { data: {} })).status(),
    ).toBe(403);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/login/);
});
test("administrator sandbox journey", async ({ page }) => {
  if (new URL(process.env.DATABASE_URL!).search !== "?schema=fitpulse_qa")
    throw Error();
  const code = "qa" + randomUUID().slice(0, 8);
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  await page.goto("/login");
  await capture(page, "login");
  await page
    .getByRole("textbox", { name: "Email address" })
    .fill("admin@example.invalid");
  await page.locator("#password:visible").fill(process.env.QA_PASSWORD!);
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await expect(page).toHaveURL(/dashboard/, { timeout: 12000 });
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await capture(page, "overview");
  const go = async (section: string) => {
    await page.goto("/dashboard/" + section);
    await page.locator(".workspace").waitFor({ timeout: 5000 });
  };
  const form = page.locator("details[open] form").first();
  const field = (name: string) => form.locator('[name="' + name + '"]');
  async function save() {
    const response = page.waitForResponse(
      (r) => r.request().method() === "POST" && r.url().endsWith("/workspace"),
    );
    await form.locator("button[type=submit]").click();
    expect((await response).status()).toBe(200);
  }
  expect(
    (
      await page.request.post("/api/admin/workspace", {
        headers: { Origin: "https://example.invalid" },
        data: { action: "branch" },
      })
    ).status(),
  ).toBe(403);
  await go("branches");
  await page.getByText("New branch", { exact: true }).click();
  await field("name").fill("Riverside Yoga " + code);
  await field("code").fill(code);
  await save();
  await go("members");
  await page.getByText("New member", { exact: true }).click();
  await field("firstName").fill("Anaya");
  await field("code").fill(code);
  await field("email").fill(code + "@example.invalid");
  await field("branchId").selectOption({ label: "Riverside Yoga " + code });
  await save();
  await capture(page, "members");
  await go("consent");
  await page.locator("[name=search]").fill(code);
  page.on("dialog", (dialog) => dialog.accept());
  const granted = page.waitForResponse(
    (r) => r.request().method() === "POST" && r.url().endsWith("/workspace"),
  );
  await page.getByRole("button", { name: "Grant EMAIL" }).click();
  expect((await granted).status()).toBe(200);
  await capture(page, "consent");
  await go("templates");
  await page.getByText("New template", { exact: true }).click();
  await field("name").fill(code);
  await field("subject").fill(code);
  await field("status").selectOption("ACTIVE");
  await field("body").fill(
    "Hello {{firstName}}, welcome to {{branchName}}. See you in the studio!",
  );
  await expect(
    page.locator("details[open] aside").filter({ hasText: "Hello Alex" }),
  ).toBeVisible();
  await capture(page, "templates");
  await save();
  await go("scheduled");
  const schedule = page.locator("form").first();
  await schedule.locator("[name=memberId]").selectOption({
    value:
      (await schedule
        .locator("[name=memberId] option")
        .filter({ hasText: code })
        .getAttribute("value")) ?? "",
  });
  await schedule
    .locator("[name=templateId]")
    .selectOption({ label: code + " · EMAIL" });
  await schedule.locator("[name=scheduledAt]").fill("2020-05-20T12:00");
  await schedule.getByRole("button", { name: "Schedule" }).click();
  await expect(schedule.getByRole("alert")).toContainText("future");
  await schedule.locator("[name=scheduledAt]").fill("2032-05-20T12:00");
  await capture(page, "scheduled");
  await schedule.getByRole("button", { name: "Schedule" }).click();
  await expect(schedule.getByRole("status")).toContainText(
    "Delivery is currently blocked",
  );
  await page.locator("[name=search]").fill(code);
  await expect(
    page.getByRole("heading", { name: code, exact: true }),
  ).toBeVisible();
  for (const section of [
    "automations",
    "integrations",
    "analytics",
    "messages",
    "failed",
    "campaigns",
  ]) {
    await go(section);
    await expect(page.locator(".workspace h1")).toBeVisible();
    await capture(page, "admin-" + section);
    if (section === "integrations") {
      const readiness = page
        .locator(".workspace p")
        .filter({ hasText: "Resend ·" });
      await expect(readiness).toContainText("Missing configuration");
      await expect(readiness).toContainText("Missing · TEST_EMAIL");
      const response = await page.request.get("/api/admin/workspace");
      expect(response.headers()["cache-control"]).toContain("no-store");
      const { config, configIssues } = await response.json();
      expect(config.Resend).toBe(false);
      expect(configIssues.Resend).toContainEqual({
        field: "TEST_EMAIL",
        reason: "Missing",
      });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await go("members");
  expect(
    await page
      .locator(".workspace")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);
  await page.setViewportSize({ width: 1440, height: 900 });
  const p = new Client({ connectionString: process.env.DATABASE_URL });
  await p.connect();
  const token = randomBytes(32).toString("hex");
  const result = await p.query(
    `INSERT INTO fitpulse_qa."UnsubscribeToken" (id,"tokenHash","consentId","expiresAt","updatedAt") SELECT $1,$2,c.id,now()+interval '2 minutes',now() FROM fitpulse_qa."Consent" c JOIN fitpulse_qa."Member" m ON m.id=c."memberId" WHERE m.code=$3 and c.channel='EMAIL' RETURNING "consentId"`,
    [randomUUID(), createHash("sha256").update(token).digest("hex"), code],
  );
  const native = await page
    .context()
    .browser()!
    .newPage({ javaScriptEnabled: false });
  const link = new URL("/unsubscribe/" + token, page.url()).href;
  expect(
    (
      await page.request.post(link, {
        headers: { Origin: "https://example.invalid" },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await page.request.get("/unsubscribe/" + "0".repeat(64) + "?confirmed")
    ).status(),
  ).toBe(410);
  const response = await native.goto(link + "?confirmed");
  expect(response?.headers()["referrer-policy"]).toBe("strict-origin");
  expect(
    (
      await p.query('SELECT granted FROM fitpulse_qa."Consent" WHERE id=$1', [
        result.rows[0].consentId,
      ])
    ).rows[0].granted,
  ).toBe(true);
  await capture(native, "confirm");
  await native
    .getByRole("button", { name: "Confirm email unsubscribe" })
    .click();
  await expect(native.getByText("Unsubscribed from email.")).toBeVisible();
  await capture(native, "done");
  await native.close();
  await page.goto(link);
  await page.getByRole("button", { name: "Confirm email unsubscribe" }).click();
  await expect(page.getByText("Unsubscribed from email.")).toBeVisible();
  await p.end();
  await go("settings");
  await page
    .locator(".workspace")
    .getByRole("button", { name: "Sign Out" })
    .click();
  await expect(page).toHaveURL(/login/);
});

test("keyboard navigation, theme switching and reduced-motion mobile menu", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByText("Skip to content", { exact: true }),
  ).toBeFocused();
  const toggle = page.getByRole("button", {
    name: "Toggle light and dark mode",
  });
  await toggle.focus();
  const dark = await page
    .locator("html")
    .evaluate((el) => el.classList.contains("dark"));
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveClass(
    dark ? /\blight\b/ : /\bdark\b/,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close menu" }).click();
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toBeHidden();
});
