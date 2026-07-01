import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";

export const Route = createFileRoute("/pharmacy/profile")({
  head: () => ({ meta: [{ title: "Profile — MediCare HMS" }] }),
  component: () => {
    const { user } = useHms();
    return (
      <Shell role="pharmacy">
        <PageHeader title="Profile" subtitle="Pharmacy account" />
        <div className="rounded-xl border bg-card p-6 max-w-xl space-y-2">
          <div><span className="text-muted-foreground text-sm">Name:</span> <span className="font-medium">{user?.name}</span></div>
          <div><span className="text-muted-foreground text-sm">Username:</span> <span className="font-medium">{user?.username}</span></div>
          <div><span className="text-muted-foreground text-sm">Role:</span> <span className="font-medium">Pharmacy</span></div>
        </div>
      </Shell>
    );
  },
});
