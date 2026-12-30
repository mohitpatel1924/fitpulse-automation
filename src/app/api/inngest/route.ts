import { Inngest } from "inngest";
import { serve } from "inngest/next";
import { dispatch, reconcile, sweep } from "@/services/queue";
export const { GET, POST, PUT } = handlers();
function handlers() {
  const client = new Inngest({ id: "fitpulse" });
  const clock = client.createFunction(
    { id: "schedule", triggers: [{ cron: "* * * * *" }] },
    async ({ step }) => {
      await step.run("rules", reconcile);
      const due = await step.run("due", sweep);
      if (due.length)
        await step.sendEvent(
          "dispatch",
          due.map((data) => ({ name: "fitpulse/due", data })),
        );
    },
  );
  const send = client.createFunction(
    { id: "dispatch", retries: 0, triggers: [{ event: "fitpulse/due" }] },
    async ({ event, step }) =>
      step.run("claim", () => dispatch(z.string().parse(event.data.id))),
  );
  return serve({ client, functions: [clock, send] });
}
import { z } from "zod";
