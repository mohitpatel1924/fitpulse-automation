import { afterAll, expect, test, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db/prisma";
import { email, phone, fields, variables, render } from "@/lib/messages";
import { workspaceError } from "@/lib/workspace-error";
import { manage } from "@/services/admin";
import { schedule } from "@/services/queue";
vi.mock("server-only", () => ({}));
if (new URL(process.env.DATABASE_URL!).search !== "?schema=fitpulse_qa")
  throw Error("Wrong schema");
const p = db();
afterAll(() => p.$disconnect());
test("all supported variables render in order with optional whitespace", () => {
  const values = Object.fromEntries(fields.map((f) => [f, "value-" + f]));
  const body = fields.map((f) => "{{ " + f + " }}").join(" ");
  expect(variables(body + " {{firstName}}")).toEqual(fields);
  expect(render(body, values)).toBe(Object.values(values).join(" "));
  expect(() => variables("{{firstName}")).toThrow("double braces");
  expect(() => render("{{firstName}}", {})).toThrow("firstName");
  expect(() => render("{{membershipPlan}}", {})).toThrow("active membership");
  expect(() => render("{{classTime}}", {})).toThrow("booking");
});
test("contacts normalize before validation and duplicate checks", () => {
  expect(email.parse("  TEST@Example.invalid ")).toBe("test@example.invalid");
  expect(phone.parse(" +1 (415) 555-0134 ")).toBe("+14155550134");
  expect(phone.safeParse("+123").success).toBe(false);
  expect(phone.safeParse("1234567890").success).toBe(false);
});
test("database failures are safe and specific", () => {
  expect(
    workspaceError({ code: "P2002", meta: { modelName: "Member" } }),
  ).toMatchObject({ field: "code", status: 409 });
  expect(
    workspaceError({ code: "P2002", meta: { modelName: "Branch" } }),
  ).toMatchObject({ field: "code", status: 409 });
  expect(workspaceError(Error("DATABASE_URL required")).status).toBe(503);
  expect(workspaceError({ code: "P2025" }).status).toBe(409);
});
test("schedule and management errors identify the failing input without committing fixtures", async () => {
  const rollback = Error("rollback");
  await expect(
    p.$transaction(async (tx) => {
      const code = randomUUID();
      const { id: branchId } = await tx.branch.create({
        data: { code, name: "Studio", active: false, timeZone: "UTC" },
      });
      const member = {
        action: "member",
        branchId,
        email: code + "@example.invalid",
        phone: "",
        code,
        status: "ACTIVE",
        firstName: "Sam",
        lastName: "",
      };
      await expect(manage(tx, member)).rejects.toMatchObject({
        field: "branchId",
      });
      await tx.branch.update({
        where: { id: branchId },
        data: { active: true },
      });
      await expect(manage(tx, { ...member, email: "" })).rejects.toMatchObject({
        field: "email",
      });
      const { id: memberId } = await manage(tx, member);
      await expect(
        manage(tx, {
          ...member,
          email: " " + member.email.toUpperCase() + " ",
          code: randomUUID(),
        }),
      ).rejects.toMatchObject({ field: "email", status: 409 });
      const template = {
        action: "template",
        name: code,
        body: "Welcome {{firstName}}",
        channel: "EMAIL",
        subject: "Hi",
        status: "DRAFT",
        providerTemplateId: "",
      };
      await expect(
        manage(tx, { ...template, subject: "  " }),
      ).rejects.toMatchObject({ field: "subject" });
      await expect(
        manage(tx, { ...template, subject: "{{unsubscribeUrl}}" }),
      ).rejects.toMatchObject({ field: "subject" });
      await expect(
        manage(tx, {
          ...template,
          channel: "WHATSAPP",
          body: "{{unsubscribeUrl}}",
        }),
      ).rejects.toMatchObject({ field: "body" });
      const { id: templateId } = await manage(tx, template);
      const input = {
        memberId,
        templateId,
        key: randomUUID(),
        scheduledAt: new Date(Date.now() + 3600000).toISOString(),
      };
      await expect(schedule(tx, input)).rejects.toMatchObject({
        field: "templateId",
      });
      await tx.template.update({
        where: { id: templateId },
        data: { status: "ACTIVE" },
      });
      await tx.member.update({
        where: { id: memberId },
        data: { status: "INACTIVE" },
      });
      await expect(schedule(tx, input)).rejects.toMatchObject({
        field: "memberId",
      });
      await tx.member.update({
        where: { id: memberId },
        data: { status: "ACTIVE" },
      });
      await tx.branch.update({
        where: { id: branchId },
        data: { active: false },
      });
      await expect(schedule(tx, input)).rejects.toMatchObject({
        field: "memberId",
        message: expect.stringContaining("branch"),
      });
      throw rollback;
    }),
  ).rejects.toBe(rollback);
});
