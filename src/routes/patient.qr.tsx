import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { QRCodeSVG } from "qrcode.react";
import { Download, Maximize2 } from "lucide-react";

export const Route = createFileRoute("/patient/qr")({
  head: () => ({ meta: [{ title: "QR Prescription — MediCare HMS" }] }),
  component: QrPage,
});

function QrPage() {
  const { state, user } = useHms();
  const myId = user?.refId;
  const rx = state.prescriptions.filter((r) => r.patientId === myId).slice().reverse()[0];
  const [full, setFull] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const downloadQr = () => {
    if (!rx) return;
    const svg = containerRef.current?.querySelector("svg");
    if (!svg) return;
    const data = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([data], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${rx.id}.svg`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Shell role="patient">
      <PageHeader title="QR Prescription" subtitle="Show this QR at the in-hospital pharmacy" />
      {rx ? (
        <div className="rounded-xl border bg-card p-6 max-w-md">
          <div className="flex items-center gap-2 mb-4">
            <Badge variant={rx.priority === "IMMEDIATE" ? "destructive" : "secondary"}>{rx.priority}</Badge>
            <Badge variant={rx.status === "DISPENSED" ? "default" : "outline"}>{rx.status}</Badge>
          </div>
          <div ref={containerRef} className="flex justify-center bg-white rounded-lg p-6 border">
            <QRCodeSVG value={rx.id} size={220} />
          </div>
          <div className="text-center text-sm text-muted-foreground mt-3 font-mono">{rx.id}</div>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={downloadQr}><Download className="h-4 w-4" />Download QR</Button>
            <Button className="flex-1" onClick={() => setFull(true)}><Maximize2 className="h-4 w-4" />Full Screen</Button>
          </div>
        </div>
      ) : <div className="text-sm text-muted-foreground">No prescriptions yet.</div>}

      <Dialog open={full} onOpenChange={setFull}>
        <DialogContent className="max-w-2xl">
          <div className="flex flex-col items-center gap-4 py-4">
            {rx && <div className="bg-white p-6 rounded"><QRCodeSVG value={rx.id} size={420} /></div>}
            <div className="font-mono text-sm">{rx?.id}</div>
          </div>
        </DialogContent>
      </Dialog>
    </Shell>
  );
}
