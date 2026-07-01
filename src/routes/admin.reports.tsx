import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";
import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/reports")({
  head: () => ({ meta: [{ title: "Reports — MediCare HMS" }] }),
  component: ReportsPage,
});

function ReportsPage() {
  const { state } = useHms();

  const generate = (kind: string, rows: string[][]) => {
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${kind}-report.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success(`${kind} report downloaded.`);
  };

  const doctorRpt = () => generate("doctor", [["ID", "Name", "Specialization", "Availability"], ...state.doctors.map((d) => [d.id, d.name, d.specialization, d.availability])]);
  const patientRpt = () => generate("patient", [["ID", "Name", "Age", "Gender", "Phone", "Blood"], ...state.patients.map((p) => [p.id, p.name, String(p.age), p.gender, p.phone, p.bloodGroup])]);
  const apptRpt = () => {
    const docMap = Object.fromEntries(state.doctors.map((d) => [d.id, d.name]));
    const patMap = Object.fromEntries(state.patients.map((p) => [p.id, p.name]));
    generate("appointment", [["ID", "Patient", "Doctor", "Date", "Time", "Status"], ...state.appointments.map((a) => [a.id, patMap[a.patientId] ?? "—", docMap[a.doctorId] ?? "—", a.date, a.time, a.status])]);
  };

  const cards = [
    { title: "Doctor Report", desc: "All doctors, specializations and availability.", action: doctorRpt },
    { title: "Patient Report", desc: "Full patient registry.", action: patientRpt },
    { title: "Appointment Report", desc: "All scheduled and past appointments.", action: apptRpt },
  ];

  return (
    <Shell role="admin">
      <PageHeader title="Reports" subtitle="Generate and download operational reports" />
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((c) => (
          <div key={c.title} className="rounded-xl border bg-card p-5">
            <h3 className="font-semibold">{c.title}</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-4">{c.desc}</p>
            <Button onClick={c.action}><FileDown className="h-4 w-4" />Generate</Button>
          </div>
        ))}
      </div>
    </Shell>
  );
}
