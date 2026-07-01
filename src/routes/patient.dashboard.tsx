import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell, PageHeader, StatCard } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";
import { CalendarDays, FileText, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/patient/dashboard")({
  head: () => ({ meta: [{ title: "Patient Dashboard — MediCare HMS" }] }),
  component: PatientDashboard,
});

function PatientDashboard() {
  const { state, user } = useHms();
  const myId = user?.refId;
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = state.appointments.filter((a) => a.patientId === myId && a.date >= today && a.status !== "Completed");
  const rxs = state.prescriptions.filter((r) => r.patientId === myId);
  const latest = rxs.slice().reverse()[0];
  const docMap = Object.fromEntries(state.doctors.map((d) => [d.id, d]));
  const assignedDoctor = upcoming[0] ? docMap[upcoming[0].doctorId] : (latest ? docMap[latest.doctorId] : undefined);

  return (
    <Shell role="patient">
      <PageHeader title="Dashboard" subtitle="Your health at a glance" />
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <StatCard label="Upcoming Appointments" value={upcoming.length} icon={CalendarDays} />
        <StatCard label="Total Prescriptions" value={rxs.length} icon={FileText} tone="success" />
        <StatCard label="Assigned Doctor" value={assignedDoctor?.name?.split(" ").slice(-1)[0] ?? "—"} icon={Stethoscope} tone="warning" />
      </div>

      <div className="rounded-xl border bg-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">Latest Prescription</h3>
          <Button asChild variant="outline" size="sm"><Link to="/patient/prescriptions">View all</Link></Button>
        </div>
        {latest ? (
          <div>
            <div className="flex items-center gap-3 mb-3">
              <Badge variant={latest.priority === "IMMEDIATE" ? "destructive" : "secondary"}>{latest.priority}</Badge>
              <Badge variant={latest.status === "DISPENSED" ? "default" : "outline"}>{latest.status}</Badge>
              <span className="text-sm text-muted-foreground">{new Date(latest.createdAt).toLocaleString()}</span>
            </div>
            <div className="text-sm">By {docMap[latest.doctorId]?.name ?? "Doctor"}</div>
            <ul className="mt-2 text-sm list-disc pl-5">
              {latest.medicines.map((m, i) => <li key={i}>{m.name} — {m.dosage} • {m.duration}</li>)}
            </ul>
            <Button asChild className="mt-4"><Link to="/patient/qr">View QR for Pharmacy</Link></Button>
          </div>
        ) : <div className="text-sm text-muted-foreground">No prescriptions yet.</div>}
      </div>
    </Shell>
  );
}
