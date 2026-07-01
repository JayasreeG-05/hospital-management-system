import { useState } from "react";
import { useHms, type Prescription } from "@/lib/hms-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Eye, ScanLine, PackageCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export function PharmacyQueueTable({ priority }: { priority: "IMMEDIATE" | "NORMAL" }) {
  const { state, setState } = useHms();
  const queue = state.prescriptions.filter((r) => r.priority === priority && r.status === "PENDING").slice().reverse();
  const patMap = Object.fromEntries(state.patients.map((p) => [p.id, p.name]));
  const docMap = Object.fromEntries(state.doctors.map((d) => [d.id, d.name]));
  const [view, setView] = useState<Prescription | null>(null);
  const [dispenseId, setDispenseId] = useState<string | null>(null);
  const [scanOpen, setScanOpen] = useState(false);
  const [scanInput, setScanInput] = useState("");

  const dispense = (id: string) => {
    setState((s) => ({
      ...s,
      prescriptions: s.prescriptions.map((r) => r.id === id ? { ...r, status: "DISPENSED" as const, dispensedAt: new Date().toISOString() } : r),
    }));
    toast.success("Medicine dispensed.");
    setDispenseId(null);
  };

  const onScan = () => {
    const rx = state.prescriptions.find((r) => r.id === scanInput.trim());
    if (!rx) { toast.error("No prescription found for this code."); return; }
    setScanOpen(false);
    setScanInput("");
    setView(rx);
  };

  return (
    <>
      <div className="mb-3 flex justify-end">
        <Button variant="outline" onClick={() => setScanOpen(true)}><ScanLine className="h-4 w-4" />Scan QR</Button>
      </div>
      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader><TableRow><TableHead>Patient</TableHead><TableHead>Doctor</TableHead><TableHead>Time</TableHead><TableHead>Priority</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {queue.map((r) => (
              <TableRow key={r.id} className={priority === "IMMEDIATE" ? "bg-destructive/5" : ""}>
                <TableCell className="font-medium">{patMap[r.patientId] ?? "—"}</TableCell>
                <TableCell>{docMap[r.doctorId] ?? "—"}</TableCell>
                <TableCell>{new Date(r.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</TableCell>
                <TableCell><Badge variant={priority === "IMMEDIATE" ? "destructive" : "default"} className={priority === "NORMAL" ? "bg-success text-success-foreground" : ""}>{priority}</Badge></TableCell>
                <TableCell className="text-right space-x-1">
                  <Button size="sm" variant="ghost" onClick={() => setView(r)}><Eye className="h-4 w-4" />View</Button>
                  <Button size="sm" onClick={() => setDispenseId(r.id)}><PackageCheck className="h-4 w-4" />Dispense</Button>
                </TableCell>
              </TableRow>
            ))}
            {queue.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">Queue is empty.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Prescription {view?.id}</DialogTitle>
            <DialogDescription>{view && `${patMap[view.patientId]} • Issued by ${docMap[view.doctorId]}`}</DialogDescription>
          </DialogHeader>
          {view && (
            <div className="space-y-3 text-sm">
              <div className="flex gap-2">
                <Badge variant={view.priority === "IMMEDIATE" ? "destructive" : "secondary"}>{view.priority}</Badge>
                <Badge variant={view.status === "DISPENSED" ? "default" : "outline"}>{view.status}</Badge>
              </div>
              <ul className="space-y-2">
                {view.medicines.map((m, i) => (
                  <li key={i} className="rounded border p-2">
                    <div className="font-medium">{m.name}</div>
                    <div className="text-muted-foreground text-xs">{m.dosage} • {m.duration} {m.notes && `• ${m.notes}`}</div>
                  </li>
                ))}
              </ul>
              {view.generalNotes && <div className="border-t pt-2"><div className="font-medium">Notes</div><p className="text-muted-foreground">{view.generalNotes}</p></div>}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setView(null)}>Close</Button>
            {view && view.status === "PENDING" && <Button onClick={() => { setDispenseId(view.id); setView(null); }}>Dispense</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!dispenseId} onOpenChange={(o) => !o && setDispenseId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Confirm dispense?</AlertDialogTitle><AlertDialogDescription>This will mark the prescription as DISPENSED and move it to history.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => dispenseId && dispense(dispenseId)}>Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={scanOpen} onOpenChange={setScanOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Scan QR</DialogTitle><DialogDescription>Use a scanner or paste the prescription ID from the patient's QR.</DialogDescription></DialogHeader>
          <Input placeholder="rx_xxxx" value={scanInput} onChange={(e) => setScanInput(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setScanOpen(false)}>Cancel</Button>
            <Button onClick={onScan}>Fetch</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
