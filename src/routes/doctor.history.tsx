import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/doctor/history")({
  head: () => ({ meta: [{ title: "Prescription History — MediCare HMS" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  const { state, user } = useHms();
  const myId = user?.refId;
  const rxs = state.prescriptions.filter((r) => r.doctorId === myId).slice().reverse();
  const patMap = Object.fromEntries(state.patients.map((p) => [p.id, p.name]));

  return (
    <Shell role="doctor">
      <PageHeader title="Prescription History" subtitle="All prescriptions you have issued" />
      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow><TableHead>ID</TableHead><TableHead>Patient</TableHead><TableHead>Date</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {rxs.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-xs">{r.id}</TableCell>
                <TableCell className="font-medium">{patMap[r.patientId] ?? "—"}</TableCell>
                <TableCell>{new Date(r.createdAt).toLocaleString()}</TableCell>
                <TableCell><Badge variant={r.priority === "IMMEDIATE" ? "destructive" : "secondary"}>{r.priority}</Badge></TableCell>
                <TableCell><Badge variant={r.status === "DISPENSED" ? "default" : "outline"}>{r.status}</Badge></TableCell>
              </TableRow>
            ))}
            {rxs.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">No prescriptions yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </Shell>
  );
}
