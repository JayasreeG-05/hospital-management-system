import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { useHms, type Prescription } from "@/lib/hms-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Eye, Download } from "lucide-react";

export const Route = createFileRoute("/patient/prescriptions")({
  head: () => ({ meta: [{ title: "Prescriptions — MediCare HMS" }] }),
  component: PatientRx,
});

function downloadText(rx: Prescription, doctorName: string) {
  const lines = [
    `Prescription ${rx.id}`,
    `Date: ${new Date(rx.createdAt).toLocaleString()}`,
    `Doctor: ${doctorName}`,
    `Priority: ${rx.priority}`,
    `Status: ${rx.status}`,
    "",
    "Medicines:",
    ...rx.medicines.map((m, i) => `${i + 1}. ${m.name} — ${m.dosage} • ${m.duration}${m.notes ? ` (${m.notes})` : ""}`),
    "",
    `Notes: ${rx.generalNotes || "-"}`,
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = `${rx.id}.txt`; a.click();
  URL.revokeObjectURL(url);
}

function PatientRx() {
  const { state, user } = useHms();
  const myId = user?.refId;
  const rxs = state.prescriptions.filter((r) => r.patientId === myId).slice().reverse();
  const docMap = Object.fromEntries(state.doctors.map((d) => [d.id, d.name]));
  const [view, setView] = useState<Prescription | null>(null);

  return (
    <Shell role="patient">
      <PageHeader title="Prescriptions" subtitle="All medicines prescribed to you" />
      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Doctor</TableHead><TableHead>Date</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {rxs.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-xs">{r.id}</TableCell>
                <TableCell className="font-medium">{docMap[r.doctorId] ?? "—"}</TableCell>
                <TableCell>{new Date(r.createdAt).toLocaleString()}</TableCell>
                <TableCell><Badge variant={r.priority === "IMMEDIATE" ? "destructive" : "secondary"}>{r.priority}</Badge></TableCell>
                <TableCell><Badge variant={r.status === "DISPENSED" ? "default" : "outline"}>{r.status}</Badge></TableCell>
                <TableCell className="text-right space-x-1">
                  <Button size="icon" variant="ghost" onClick={() => setView(r)}><Eye className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => downloadText(r, docMap[r.doctorId] ?? "")}><Download className="h-4 w-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
            {rxs.length === 0 && <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">No prescriptions.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Prescription {view?.id}</DialogTitle></DialogHeader>
          {view && (
            <div className="space-y-3 text-sm">
              <div className="flex gap-2">
                <Badge variant={view.priority === "IMMEDIATE" ? "destructive" : "secondary"}>{view.priority}</Badge>
                <Badge variant={view.status === "DISPENSED" ? "default" : "outline"}>{view.status}</Badge>
              </div>
              <div><span className="text-muted-foreground">Doctor:</span> {docMap[view.doctorId]}</div>
              <div><span className="text-muted-foreground">Date:</span> {new Date(view.createdAt).toLocaleString()}</div>
              <div className="border-t pt-3">
                <div className="font-medium mb-2">Medicines</div>
                <ul className="space-y-2">
                  {view.medicines.map((m, i) => (
                    <li key={i} className="rounded border p-2">
                      <div className="font-medium">{m.name}</div>
                      <div className="text-muted-foreground text-xs">{m.dosage} • {m.duration} {m.notes && `• ${m.notes}`}</div>
                    </li>
                  ))}
                </ul>
              </div>
              {view.generalNotes && <div className="border-t pt-3"><div className="font-medium">Notes</div><p className="text-muted-foreground">{view.generalNotes}</p></div>}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setView(null)}>Close</Button>
            {view && <Button onClick={() => downloadText(view, docMap[view.doctorId] ?? "")}><Download className="h-4 w-4" />Download</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Shell>
  );
}
