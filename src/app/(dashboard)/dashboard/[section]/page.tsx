import { Suspense } from "react";
import { notFound } from "next/navigation";
import { dashboardLinks } from "@/config/dashboard";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { DashboardLoading } from "@/components/dashboard/dashboard-loading";
async function Section({ params }: PageProps<"/dashboard/[section]">) {
  const { section } = await params;
  if (
    section !== "failed" &&
    !dashboardLinks.some((l) => l.href === "/dashboard/" + section)
  )
    notFound();
  return <DashboardOverview key={section} />;
}
export default function Page(props: PageProps<"/dashboard/[section]">) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Section {...props} />
    </Suspense>
  );
}
