import "dotenv/config";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { hashSync } from "bcryptjs";
const url = new URL(process.env.DATABASE_URL!);
if (
  !["localhost", "127.0.0.1"].includes(url.hostname) ||
  url.pathname !== "/fitpulse_db"
)
  throw Error("Tests require local fitpulse_db");
url.search = "?schema=fitpulse_qa";
const password = randomUUID();
Object.assign(process.env, {
  DATABASE_URL: url.href,
  AUTH_URL: "http://localhost:3197",
  ADMIN_PASSWORD_HASH: hashSync(password, 10).replaceAll(
    "$",
    String.fromCharCode(92) + "$",
  ),
  ADMIN_EMAIL: "admin@example.invalid",
  QA_PASSWORD: password,
  AUTH_SECRET: randomUUID() + randomUUID(),
  RESEND_API_KEY: "",
  RESEND_FROM_EMAIL: "",
  RESEND_WEBHOOK_SECRET: "",
  TWILIO_ACCOUNT_SID: "",
  TWILIO_WHATSAPP_FROM: "",
  TWILIO_AUTH_TOKEN: "",
  TEST_EMAIL: "",
  TEST_WHATSAPP: "",
  INNGEST_DEV: "1",
  INNGEST_EVENT_KEY: "",
  INNGEST_SIGNING_KEY: "",
});
function run(command: string, ...args: string[]) {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
run("prisma", "migrate", "deploy");
if (process.argv[2] === "unit") run("vitest", "run");
else {
  run("prisma", "db", "seed");
  run("playwright", "test");
}
