import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { integrationReadiness } from "@/services/providers";
vi.mock("server-only", () => ({}));
beforeEach(() => {
  for (const key of ["AUTH_SECRET", "RESEND_API_KEY", "RESEND_WEBHOOK_SECRET"])
    vi.stubEnv(key, randomUUID());
  vi.stubEnv("RESEND_FROM_EMAIL", "FitPulse <studio@example.invalid>");
  vi.stubEnv("TEST_EMAIL", "member@example.invalid");
});
afterEach(() => vi.unstubAllEnvs());
test.each([undefined, "invalid"])(
  "Twilio misconfiguration (%s) leaves Resend ready",
  (value) => {
    for (const key of [
      "TWILIO_ACCOUNT_SID",
      "TWILIO_AUTH_TOKEN",
      "TWILIO_WHATSAPP_FROM",
      "TEST_WHATSAPP",
    ])
      vi.stubEnv(key, value);
    const state = integrationReadiness();
    expect(state.config.Resend).toBe(true);
    expect(state.config.Twilio).toBe(false);
    expect(state.configIssues.Resend).toEqual([]);
    expect(JSON.stringify(state)).not.toContain("example.invalid");
    expect(JSON.stringify(state)).not.toContain(process.env.RESEND_API_KEY!);
  },
);
test.each([
  "RESEND_API_KEY",
  "RESEND_FROM_EMAIL",
  "RESEND_WEBHOOK_SECRET",
  "AUTH_SECRET",
  "TEST_EMAIL",
])("reports missing %s independently", (key) => {
  vi.stubEnv(key, " ");
  expect(integrationReadiness().configIssues.Resend).toEqual([
    { field: key, reason: "Missing" },
  ]);
  expect(integrationReadiness().config.Resend).toBe(false);
});
test("reports invalid recipient and refreshes on the next read", () => {
  vi.stubEnv("TEST_EMAIL", "invalid");
  expect(integrationReadiness().configIssues.Resend).toEqual([
    { field: "TEST_EMAIL", reason: "Invalid" },
  ]);
  vi.stubEnv("TEST_EMAIL", "fresh@example.invalid");
  expect(integrationReadiness().config.Resend).toBe(true);
});
