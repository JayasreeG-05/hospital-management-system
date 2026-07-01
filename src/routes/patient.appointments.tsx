import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/patient/appointments")({
  head: () => ({ meta: [{ title: "My Appointments — MediCare HMS" }] }),
  component: PatientAppointments,
});

function PatientAppointments() {
  const { state, user } = useHms();
  const myId = user?.refId;
  const today = new Date().toISOString().slice(0, 10);
  const all = state.appointments.filter((a) => a.patientId === myId);
  const upcoming = all.filter((a) => a.date >= today && a.status !== "Completed");
  const past = all.filter((a) => a.date < today || a.status === "Completed");
  const docMap = Object.fromEntries(state.doctors.map((d) => [d.id, d.name]));

  const Section = ({ title, rows }: { title: string; rows: typeof all }) => (
    <div className="rounded-xl border bg-card overflow-hidden">
      <div className="px-5 py-3 border-b font-semibold">{title}</div>
      <Table>
        <TableHeader><TableRow><TableHead>Doctor</TableHead><TableHead>Date</TableHead><TableHead>Time</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
        <TableBody>
          {rows.map((a) => (
            <TableRow key={a.id}>
              <TableCell className="font-medium">{docMap[a.doctorId] ?? "—"}</TableCell>
              <TableCell>{a.date}</TableCell>
              <TableCell>{a.time}</TableCell>
              <TableCell><Badge variant={a.status === "Completed" ? "default" : "secondary"}>{a.status}</Badge></TableCell>
            </TableRow>
          ))}
          {rows.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No appointments.</TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <Shell role="patient">
      <PageHeader title="Appointments" subtitle="Your upcoming and past visits" />
      <div className="grid gap-4">
        <Section title="Upcoming" rows={upcoming} />
        <Section title="Past" rows={past} />
      </div>
    </Shell>
  );
}
