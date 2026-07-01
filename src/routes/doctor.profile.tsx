import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";

export const Route = createFileRoute("/doctor/profile")({
  head: () => ({ meta: [{ title: "Profile — MediCare HMS" }] }),
  component: () => {
    const { user, state } = useHms();
    const d = state.doctors.find((x) => x.id === user?.refId);
    return (
      <Shell role="doctor">
        <PageHeader title="Profile" subtitle="Your professional details" />
        <div className="rounded-xl border bg-card p-6 max-w-xl space-y-2">
          <div><span className="text-muted-foreground text-sm">Name:</span> <span className="font-medium">{d?.name}</span></div>
          <div><span className="text-muted-foreground text-sm">Specialization:</span> <span className="font-medium">{d?.specialization}</span></div>
          <div><span className="text-muted-foreground text-sm">Email:</span> <span className="font-medium">{d?.email}</span></div>
          <div><span className="text-muted-foreground text-sm">Phone:</span> <span className="font-medium">{d?.phone}</span></div>
          <div><span className="text-muted-foreground text-sm">Availability:</span> <span className="font-medium">{d?.availability}</span></div>
        </div>
      </Shell>
    );
  },
});
