import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { useHms, uid } from "@/lib/hms-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { CalendarPlus } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/appointments")({
  head: () => ({ meta: [{ title: "Appointments — MediCare HMS" }] }),
  component: AppointmentsPage,
});

function AppointmentsPage() {
  const { state, setState } = useHms();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patientId: "", doctorId: "", date: new Date().toISOString().slice(0, 10), time: "10:00" });

  const docMap = Object.fromEntries(state.doctors.map((d) => [d.id, d.name]));
  const patMap = Object.fromEntries(state.patients.map((p) => [p.id, p.name]));

  const book = () => {
    if (!form.patientId || !form.doctorId) { toast.error("Pick a patient and a doctor."); return; }
    setState((s) => ({ ...s, appointments: [...s.appointments, { id: uid("a"), ...form, status: "Scheduled" }] }));
    toast.success("Appointment booked.");
    setOpen(false);
  };

  return (
    <Shell role="admin">
      <PageHeader
        title="Appointments"
        subtitle="Schedule and track appointments"
        actions={<Button onClick={() => setOpen(true)}><CalendarPlus className="h-4 w-4" />Create Appointment</Button>}
      />
      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Patient</TableHead><TableHead>Doctor</TableHead><TableHead>Date</TableHead><TableHead>Time</TableHead><TableHead>Status</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {state.appointments.slice().reverse().map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-medium">{patMap[a.patientId] ?? "—"}</TableCell>
                <TableCell>{docMap[a.doctorId] ?? "—"}</TableCell>
                <TableCell>{a.date}</TableCell>
                <TableCell>{a.time}</TableCell>
                <TableCell><Badge variant={a.status === "Completed" ? "default" : "secondary"}>{a.status}</Badge></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Appointment</DialogTitle>
            <DialogDescription>Assign a patient to a doctor at a specific time.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="space-y-1.5">
              <Label>Patient</Label>
              <Select value={form.patientId} onValueChange={(v) => setForm({ ...form, patientId: v })}>
                <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                <SelectContent>
                  {state.patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Doctor</Label>
              <Select value={form.doctorId} onValueChange={(v) => setForm({ ...form, doctorId: v })}>
                <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                <SelectContent>
                  {state.doctors.map((d) => <SelectItem key={d.id} value={d.id}>{d.name} — {d.specialization}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Date</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Time</Label><Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={book}>Book Appointment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Shell>
  );
}
