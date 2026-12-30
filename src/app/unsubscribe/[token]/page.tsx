import { Suspense } from "react";
import { redirect } from "next/navigation";
import { unsubscribe } from "@/services/hooks";
export const metadata = {
  title: "Email preferences",
  robots: { index: false, follow: false },
};
async function Preferences({
  params,
  searchParams,
}: PageProps<"/unsubscribe/[token]">) {
  const { token } = await params;
  const { result } = await searchParams;
  async function confirm() {
    "use server";
    const ok = await unsubscribe(token);
    redirect(
      "/unsubscribe/" +
        encodeURIComponent(token) +
        "?result=" +
        (ok ? "done" : "invalid"),
    );
  }
  return (
    <main className="mx-auto max-w-lg space-y-6 p-10">
      <h1 className="text-3xl font-bold">FitPulse email preferences</h1>
      {result ? (
        <p>
          {result === "done"
            ? "Unsubscribed from email."
            : "This link is invalid or expired."}
        </p>
      ) : (
        <form action={confirm}>
          <button className="rounded-xl bg-primary p-4 text-primary-foreground">
            Confirm email unsubscribe
          </button>
        </form>
      )}
    </main>
  );
}
export default function Page(props: PageProps<"/unsubscribe/[token]">) {
  return (
    <Suspense fallback="Loading preferences…">
      <Preferences {...props} />
    </Suspense>
  );
}
