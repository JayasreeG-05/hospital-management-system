import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { PharmacyQueueTable } from "@/components/hms/PharmacyQueue";

export const Route = createFileRoute("/pharmacy/priority")({
  head: () => ({ meta: [{ title: "Priority Queue — MediCare HMS" }] }),
  component: () => (
    <Shell role="pharmacy">
      <PageHeader title="Priority Queue" subtitle="Immediate medicines — dispense first" />
      <PharmacyQueueTable priority="IMMEDIATE" />
    </Shell>
  ),
});
