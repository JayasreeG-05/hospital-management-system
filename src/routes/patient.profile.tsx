import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";

export const Route = createFileRoute("/patient/profile")({
  head: () => ({ meta: [{ title: "Profile — MediCare HMS" }] }),
  component: () => {
    const { user, state } = useHms();
    const p = state.patients.find((x) => x.id === user?.refId);
    return (
      <Shell role="patient">
        <PageHeader title="Profile" subtitle="Your personal information" />
        <div className="rounded-xl border bg-card p-6 max-w-xl space-y-2">
          <div><span className="text-muted-foreground text-sm">Name:</span> <span className="font-medium">{p?.name}</span></div>
          <div><span className="text-muted-foreground text-sm">Age:</span> <span className="font-medium">{p?.age}</span></div>
          <div><span className="text-muted-foreground text-sm">Gender:</span> <span className="font-medium">{p?.gender}</span></div>
          <div><span className="text-muted-foreground text-sm">Phone:</span> <span className="font-medium">{p?.phone}</span></div>
          <div><span className="text-muted-foreground text-sm">Address:</span> <span className="font-medium">{p?.address}</span></div>
          <div><span className="text-muted-foreground text-sm">Blood Group:</span> <span className="font-medium">{p?.bloodGroup}</span></div>
        </div>
      </Shell>
    );
  },
});
