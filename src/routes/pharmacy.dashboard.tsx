import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader, StatCard } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";
import { AlertCircle, Pill, PackageCheck } from "lucide-react";

export const Route = createFileRoute("/pharmacy/dashboard")({
  head: () => ({ meta: [{ title: "Pharmacy Dashboard — MediCare HMS" }] }),
  component: PharmacyDashboard,
});

function PharmacyDashboard() {
  const { state } = useHms();
  const priority = state.prescriptions.filter((r) => r.priority === "IMMEDIATE" && r.status === "PENDING").length;
  const normal = state.prescriptions.filter((r) => r.priority === "NORMAL" && r.status === "PENDING").length;
  const dispensed = state.prescriptions.filter((r) => r.status === "DISPENSED").length;

  return (
    <Shell role="pharmacy">
      <PageHeader title="Dashboard" subtitle="Prescriptions arriving from doctors" />
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <StatCard label="Priority Prescriptions" value={priority} icon={AlertCircle} tone="destructive" />
        <StatCard label="Normal Prescriptions" value={normal} icon={Pill} />
        <StatCard label="Dispensed Medicines" value={dispensed} icon={PackageCheck} tone="success" />
      </div>
      <div className="rounded-xl border bg-card p-5">
        <p className="text-sm text-muted-foreground">Priority prescriptions are highlighted in red and always appear at the top of the Priority Queue. Open the queue to view, scan, and dispense.</p>
      </div>
    </Shell>
  );
}
