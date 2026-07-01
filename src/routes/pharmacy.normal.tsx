import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { PharmacyQueueTable } from "@/components/hms/PharmacyQueue";

export const Route = createFileRoute("/pharmacy/normal")({
  head: () => ({ meta: [{ title: "Prescription Queue — MediCare HMS" }] }),
  component: () => (
    <Shell role="pharmacy">
      <PageHeader title="Prescription Queue" subtitle="Standard priority prescriptions" />
      <PharmacyQueueTable priority="NORMAL" />
    </Shell>
  ),
});
