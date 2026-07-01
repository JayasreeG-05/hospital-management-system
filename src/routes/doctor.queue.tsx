import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/doctor/queue")({
  head: () => ({ meta: [{ title: "Patient Queue — MediCare HMS" }] }),
  component: QueuePage,
});

function QueuePage() {
  const { state, user } = useHms();
  const myId = user?.refId;
  const today = new Date().toISOString().slice(0, 10);
  const queue = state.appointments.filter((a) => a.doctorId === myId && a.date === today);
  const patMap = Object.fromEntries(state.patients.map((p) => [p.id, p]));

  return (
    <Shell role="doctor">
      <PageHeader title="Patient Queue" subtitle="Patients waiting for consultation today" />
      <div className="grid gap-3 md:grid-cols-2">
        {queue.map((a) => {
          const p = patMap[a.patientId];
          return (
            <div key={a.id} className="rounded-xl border bg-card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-semibold">{p?.name ?? "Unknown"}</div>
                  <div className="text-sm text-muted-foreground">{p?.age} yrs • {p?.gender} • {p?.bloodGroup}</div>
                  <div className="text-sm text-muted-foreground mt-1">Appointment: {a.time}</div>
                </div>
                <Badge variant={a.status === "Completed" ? "default" : "secondary"}>{a.status}</Badge>
              </div>
              <div className="mt-4 flex gap-2">
                <Button asChild className="flex-1"><Link to="/doctor/prescription/create" search={{ patientId: a.patientId }}>Start Consultation</Link></Button>
              </div>
            </div>
          );
        })}
        {queue.length === 0 && <div className="text-sm text-muted-foreground">Your queue is empty today.</div>}
      </div>
    </Shell>
  );
}
