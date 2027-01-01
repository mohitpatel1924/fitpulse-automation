import { db } from "@/lib/db/prisma";
import { unsubscribe } from "@/services/hooks";
import { hash } from "@/services/providers";

type Context = RouteContext<"/unsubscribe/[token]">;
const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};

function preferences(state: "confirm" | "done" | "invalid") {
  const content =
    state === "confirm"
      ? '<form method="post"><button>Confirm email unsubscribe</button></form>'
      : state === "done"
        ? "<p>Unsubscribed from email.</p>"
        : "<p>This link is invalid or expired.</p>";
  return new Response(
    `<!doctype html><html lang="en"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Email preferences | FitPulse</title>
    <style>
      body{color-scheme:light dark;background:Canvas;color:CanvasText;font:1rem/1.5 system-ui}
      main{margin:auto;max-width:27rem;padding:2.5rem}
      h1{font-size:1.5rem;margin:0 0 1.5rem}
      button{font:inherit;background:CanvasText;color:Canvas;border:0;border-radius:.875rem;padding:1rem;cursor:pointer}
    </style></head><body><main><h1>FitPulse email preferences</h1>${content}</main></body></html>`,
    {
      headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
      status: state === "invalid" ? 410 : 200,
    },
  );
}

export async function GET(request: Request, { params }: Context) {
  const { token } = await params;
  if (!/^[a-f0-9]{64}$/.test(token)) return preferences("invalid");
  const link = await db().unsubscribeToken.findUnique({
    where: { tokenHash: hash(token) },
    include: { consent: true },
  });
  if (
    !link ||
    link.expiresAt <= new Date() ||
    link.consent.channel !== "EMAIL" ||
    (link.consent.grantedAt && link.consent.grantedAt > link.createdAt)
  )
    return preferences("invalid");
  const confirmed = new URL(request.url).searchParams.has("confirmed");
  return preferences(
    confirmed && link.usedAt && !link.consent.granted ? "done" : "confirm",
  );
}

export async function POST(request: Request, { params }: Context) {
  const origin = request.headers.get("origin");
  const trusted = [process.env.NEXT_PUBLIC_SITE_URL, process.env.AUTH_URL].some(
    (value) => {
      if (!value || !URL.canParse(value)) return false;
      const url = new URL(value);
      return origin === url.origin && request.headers.get("host") === url.host;
    },
  );
  if (!trusted) return new Response(null, { status: 403, headers });
  const { token } = await params;
  if (!(await unsubscribe(token))) return preferences("invalid");
  return new Response(null, {
    status: 303,
    headers: { ...headers, Location: "/unsubscribe/" + token + "?confirmed" },
  });
}
