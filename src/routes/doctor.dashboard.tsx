import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell, PageHeader, StatCard } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";
import { Users, Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/doctor/dashboard")({
  head: () => ({ meta: [{ title: "Doctor Dashboard — MediCare HMS" }] }),
  component: DoctorDashboard,
});

function DoctorDashboard() {
  const { state, user } = useHms();
  const myId = user?.refId;
  const today = new Date().toISOString().slice(0, 10);
  const todays = state.appointments.filter((a) => a.doctorId === myId && a.date === today);
  const pending = todays.filter((a) => a.status !== "Completed").length;
  const completed = todays.filter((a) => a.status === "Completed").length;
  const patMap = Object.fromEntries(state.patients.map((p) => [p.id, p]));

  return (
    <Shell role="doctor">
      <PageHeader title="Dashboard" subtitle="Today's clinical workload" />
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <StatCard label="Today's Patients" value={todays.length} icon={Users} />
        <StatCard label="Pending Consultations" value={pending} icon={Clock} tone="warning" />
        <StatCard label="Completed Consultations" value={completed} icon={CheckCircle2} tone="success" />
      </div>

      <div className="rounded-xl border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Upcoming Patient Queue</h3>
          <Button asChild variant="outline" size="sm"><Link to="/doctor/queue">Open Queue</Link></Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {todays.slice(0, 6).map((a) => {
            const p = patMap[a.patientId];
            return (
              <div key={a.id} className="rounded-lg border p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium">{p?.name ?? "Unknown"}</div>
                  <div className="text-sm text-muted-foreground">{a.time} • {p?.age ?? "?"} yrs • {p?.gender}</div>
                </div>
                <Button asChild size="sm"><Link to="/doctor/prescription/create" search={{ patientId: a.patientId }}>Start</Link></Button>
              </div>
            );
          })}
          {todays.length === 0 && <div className="text-sm text-muted-foreground">No appointments scheduled for today.</div>}
        </div>
      </div>
    </Shell>
  );
}
