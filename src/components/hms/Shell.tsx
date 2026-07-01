import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";
import { getUser, logout } from "@/lib/auth-storage";
import { useHms, type Role } from "@/lib/hms-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarDays,
  FileText,
  User as UserIcon,
  LogOut,
  ListOrdered,
  History,
  QrCode,
  Pill,
  AlertCircle,
  ClipboardCheck,
  Activity,
} from "lucide-react";

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
}

const NAVS: Record<Role, NavItem[]> = {
  admin: [
    { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Doctors", to: "/admin/doctors", icon: Stethoscope },
    { label: "Patients", to: "/admin/patients", icon: Users },
    { label: "Appointments", to: "/admin/appointments", icon: CalendarDays },
    { label: "Reports", to: "/admin/reports", icon: FileText },
    { label: "Profile", to: "/admin/profile", icon: UserIcon },
  ],
  doctor: [
    { label: "Dashboard", to: "/doctor/dashboard", icon: LayoutDashboard },
    { label: "Patient Queue", to: "/doctor/queue", icon: ListOrdered },
    { label: "Create Prescription", to: "/doctor/prescription/create", icon: ClipboardCheck },
    { label: "Prescription History", to: "/doctor/history", icon: History },
    { label: "Profile", to: "/doctor/profile", icon: UserIcon },
  ],
  patient: [
    { label: "Dashboard", to: "/patient/dashboard", icon: LayoutDashboard },
    { label: "Appointments", to: "/patient/appointments", icon: CalendarDays },
    { label: "Prescriptions", to: "/patient/prescriptions", icon: FileText },
    { label: "QR Prescription", to: "/patient/qr", icon: QrCode },
    { label: "Profile", to: "/patient/profile", icon: UserIcon },
  ],
  pharmacy: [
    { label: "Dashboard", to: "/pharmacy/dashboard", icon: LayoutDashboard },
    { label: "Priority Queue", to: "/pharmacy/priority", icon: AlertCircle },
    { label: "Prescription Queue", to: "/pharmacy/normal", icon: Pill },
    { label: "Dispensed Medicines", to: "/pharmacy/dispensed", icon: History },
    { label: "Profile", to: "/pharmacy/profile", icon: UserIcon },
  ],
};

const ROLE_LABEL: Record<Role, string> = {
  admin: "Administrator",
  doctor: "Doctor",
  patient: "Patient",
  pharmacy: "Pharmacy",
};

export function Shell({ role, children }: { role: Role; children: ReactNode }) {
  const { state } = useHms();
  const user = getUser();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [openLogout, setOpenLogout] = useState(false);

  const mismatched =
  !user || user.role.toLowerCase() !== role;

  useEffect(() => {
    if (mismatched) navigate({ to: "/" });
  }, [mismatched, navigate]);

  if (mismatched || !user) return null;

  const nav = NAVS[role];

  return (
    <div className="flex min-h-screen w-full bg-background">
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
        <div className="flex items-center gap-2 px-5 py-5 border-b border-sidebar-border">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="font-semibold text-sm">MediCare HMS</div>
            <div className="text-xs opacity-70">{ROLE_LABEL[role]}</div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {nav.map((item) => {
            const active = pathname === item.to || pathname.startsWith(item.to + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors " +
                  (active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground")
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <button
            onClick={() => setOpenLogout(true)}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between border-b bg-card px-4 md:px-8 py-3">
          <div>
            <div className="text-xs text-muted-foreground">{ROLE_LABEL[role]} Portal</div>
            <div className="text-lg font-semibold">Welcome, {user.fullName}</div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <div className="text-sm font-medium">{user.fullName}</div>
              <div className="text-xs text-muted-foreground">@{user.email}</div>
            </div>
            <div className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
              {user.fullName.charAt(0)}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden">{children}</main>
      </div>

      <Dialog open={openLogout} onOpenChange={setOpenLogout}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Logout?</DialogTitle>
            <DialogDescription>You will be returned to the login page.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenLogout(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => {
               logout();
                navigate({ to: "/" });
              }}
            >
              Logout
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, tone = "primary" }: { label: string; value: string | number; icon: typeof LayoutDashboard; tone?: "primary" | "success" | "warning" | "destructive" }) {
  const toneClass =
    tone === "success" ? "bg-success/10 text-success" :
    tone === "warning" ? "bg-warning/15 text-warning-foreground" :
    tone === "destructive" ? "bg-destructive/10 text-destructive" :
    "bg-primary/10 text-primary";
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-muted-foreground">{label}</div>
          <div className="text-3xl font-semibold mt-1">{value}</div>
        </div>
        <div className={"h-11 w-11 rounded-lg flex items-center justify-center " + toneClass}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
