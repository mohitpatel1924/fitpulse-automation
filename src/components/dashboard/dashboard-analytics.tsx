import { CommunicationChart } from "@/components/dashboard/charts/communication-chart";
import { DeliveryChart } from "@/components/dashboard/charts/delivery-chart";

export function DashboardAnalytics() {
  return (
    <section className="grid gap-6 xl:grid-cols-3">
      <div className="min-w-0 xl:col-span-2">
        <CommunicationChart />
      </div>

      <div className="min-w-0">
        <DeliveryChart />
      </div>
    </section>
  );
}