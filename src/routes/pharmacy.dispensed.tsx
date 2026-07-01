import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/pharmacy/dispensed")({
  head: () => ({ meta: [{ title: "Dispensed Medicines — MediCare HMS" }] }),
  component: Dispensed,
});

function Dispensed() {
  const { state } = useHms();
  const rows = state.prescriptions.filter((r) => r.status === "DISPENSED").slice().reverse();
  const patMap = Object.fromEntries(state.patients.map((p) => [p.id, p.name]));

  return (
    <Shell role="pharmacy">
      <PageHeader title="Dispensed Medicines" subtitle="Completed pharmacy history" />
      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader><TableRow><TableHead>Patient</TableHead><TableHead>Prescription</TableHead><TableHead>Dispensed</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{patMap[r.patientId] ?? "—"}</TableCell>
                <TableCell className="font-mono text-xs">{r.id}</TableCell>
                <TableCell>{r.dispensedAt ? new Date(r.dispensedAt).toLocaleString() : "—"}</TableCell>
                <TableCell><Badge>Completed</Badge></TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No dispensed prescriptions yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </Shell>
  );
}
