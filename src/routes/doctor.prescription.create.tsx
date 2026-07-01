import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { useHms, uid, type PrescriptionMedicine } from "@/lib/hms-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Plus, Trash2, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";

export const Route = createFileRoute("/doctor/prescription/create")({
  validateSearch: (s: Record<string, unknown>) => ({ patientId: typeof s.patientId === "string" ? s.patientId : "" }),
  head: () => ({ meta: [{ title: "Create Prescription — MediCare HMS" }] }),
  component: CreatePrescription,
});

function emptyMed(): PrescriptionMedicine { return { name: "", dosage: "", duration: "", notes: "" }; }

function CreatePrescription() {
  const { state, setState, user } = useHms();
  const navigate = useNavigate();
  const { patientId: initialPatientId } = Route.useSearch();
  const [patientId, setPatientId] = useState(initialPatientId || "");
  const [meds, setMeds] = useState<PrescriptionMedicine[]>([emptyMed()]);
  const [generalNotes, setGeneralNotes] = useState("");
  const [immediate, setImmediate] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const patient = state.patients.find((p) => p.id === patientId);

  const setMed = (i: number, patch: Partial<PrescriptionMedicine>) => {
    setMeds((m) => m.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  };

  const submit = () => {
    if (!patientId) { toast.error("Select a patient."); return; }
    if (!meds.some((m) => m.name.trim())) { toast.error("Add at least one medicine."); return; }
    const id = uid("rx");
    const rx = {
      id,
      patientId,
      doctorId: user!.refId!,
      medicines: meds.filter((m) => m.name.trim()),
      generalNotes,
      priority: (immediate ? "IMMEDIATE" : "NORMAL") as "IMMEDIATE" | "NORMAL",
      status: "PENDING" as const,
      createdAt: new Date().toISOString(),
    };
    setState((s) => {
      const appointments = s.appointments.map((a) =>
        a.patientId === patientId && a.doctorId === user!.refId && a.status !== "Completed"
          ? { ...a, status: "Completed" as const }
          : a
      );
      return { ...s, prescriptions: [...s.prescriptions, rx], appointments };
    });
    setDone(id);
    toast.success("Prescription generated successfully");
  };

  return (
    <Shell role="doctor">
      <PageHeader title="Create Prescription" subtitle="Digital prescription with QR for pharmacy dispensing" />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-xl border bg-card p-5">
            <h3 className="font-semibold mb-3">Patient</h3>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
              <SelectContent>
                {state.patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.name} ({p.age} • {p.gender})</SelectItem>)}
              </SelectContent>
            </Select>
            {patient && (
              <div className="mt-3 text-sm text-muted-foreground">
                {patient.age} yrs • {patient.gender} • Blood {patient.bloodGroup} • {patient.phone}
              </div>
            )}
          </div>

          <div className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Medicines</h3>
              <Button size="sm" variant="outline" onClick={() => setMeds((m) => [...m, emptyMed()])}><Plus className="h-4 w-4" />Add</Button>
            </div>
            <div className="space-y-3">
              {meds.map((m, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-[1.4fr_1fr_1fr_auto] items-start">
                  <Input placeholder="Medicine name" value={m.name} onChange={(e) => setMed(i, { name: e.target.value })} />
                  <Input placeholder="Dosage e.g. 1-0-1" value={m.dosage} onChange={(e) => setMed(i, { dosage: e.target.value })} />
                  <Input placeholder="Duration e.g. 5 days" value={m.duration} onChange={(e) => setMed(i, { duration: e.target.value })} />
                  <Button size="icon" variant="ghost" onClick={() => setMeds((arr) => arr.filter((_, idx) => idx !== i))}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  <Input className="sm:col-span-4" placeholder="Notes (after food, …)" value={m.notes} onChange={(e) => setMed(i, { notes: e.target.value })} />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border bg-card p-5">
            <Label className="mb-2 block">General Notes</Label>
            <Textarea rows={3} value={generalNotes} onChange={(e) => setGeneralNotes(e.target.value)} placeholder="Diagnosis summary, follow-up advice…" />
          </div>
        </div>

        <div className="space-y-5">
          <div className={"rounded-xl border-2 p-5 " + (immediate ? "border-destructive bg-destructive/5" : "bg-card")}>
            <div className="flex items-start gap-3">
              <Checkbox id="imm" checked={immediate} onCheckedChange={(v) => setImmediate(Boolean(v))} />
              <div>
                <Label htmlFor="imm" className="font-semibold cursor-pointer">Priority Medicine</Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Tick if medicine should be prioritized at pharmacy. This prescription will jump to the top of the pharmacy queue.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-card p-5">
            <h3 className="font-semibold mb-3">Generate</h3>
            <Button className="w-full" onClick={submit}><QrCode className="h-4 w-4" />Generate Prescription</Button>
            <p className="text-xs text-muted-foreground mt-2">A QR code is created and sent to the patient and pharmacy.</p>
          </div>
        </div>
      </div>

      <Dialog open={!!done} onOpenChange={(o) => !o && setDone(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Prescription Generated Successfully</DialogTitle>
            <DialogDescription>Share this QR with the patient or the in-hospital pharmacy.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-center py-4">
            {done && <div className="rounded-lg bg-white p-4 border"><QRCodeSVG value={done} size={200} /></div>}
          </div>
          <DialogFooter className="sm:justify-between">
            <Button variant="outline" onClick={() => { setDone(null); navigate({ to: "/doctor/queue" }); }}>Go To Queue</Button>
            <Button onClick={() => setDone(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Shell>
  );
}
