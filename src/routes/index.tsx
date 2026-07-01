import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { type Role } from "@/lib/hms-store";
import { login } from "@/lib/auth-api";
import { saveToken, saveUser } from "@/lib/auth-storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Login — MediCare HMS" },
      { name: "description", content: "Sign in to MediCare Hospital Management System." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!email || !password || !role) {
    toast.error("Please fill in all fields.");
    return;
  }

  try {
    setLoading(true);

    const response = await login({
      email: email,
      password: password,
    });

    const user = response.data.data;
    console.log("Response =", response);
    console.log("User =", user);
    console.log("Role =", user.role);

    saveToken(user.token);
    saveUser(user);

    toast.success(`Welcome ${user.fullName}`);

    switch (user.role.toUpperCase()) {
      case "ADMIN":
        console.log("Navigating to admin");
        window.location.href = "/admin/dashboard";
        break;

      case "DOCTOR":
        console.log("Navigating to doctor");
        navigate({ to: "/doctor/dashboard" });
        break;

      case "PATIENT":
        console.log("Navigating to patient");
        navigate({ to: "/patient/dashboard" });
        break;

      case "PHARMACY":
        console.log("Navigating to pharmacy");
        navigate({ to: "/pharmacy/dashboard" });
        break;
}
  } catch (err: any) {
    toast.error(
      err.response?.data?.message ?? "Login failed"
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-sidebar text-sidebar-foreground p-12">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-sidebar-primary text-sidebar-primary-foreground flex items-center justify-center">
            <Activity className="h-6 w-6" />
          </div>
          <div className="text-xl font-semibold">MediCare HMS</div>
        </div>
        <div>
          <h1 className="text-4xl font-semibold leading-tight">Care, coordinated.</h1>
          <p className="mt-4 text-sidebar-foreground/80 max-w-md">
            One platform connecting administrators, doctors, patients and the
            in-hospital pharmacy — with digital prescriptions, QR dispensing,
            and priority routing for urgent medication.
          </p>
        </div>
        <div className="text-xs opacity-60">© {new Date().getFullYear()} MediCare HMS</div>
      </div>

      <div className="flex items-center justify-center p-6 md:p-12">
        <form onSubmit={onSubmit} className="w-full max-w-md space-y-5">
          <div className="lg:hidden flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
              <Activity className="h-6 w-6" />
            </div>
            <div className="text-xl font-semibold">MediCare HMS</div>
          </div>
          <div>
            <h2 className="text-2xl font-semibold">Sign in</h2>
            <p className="text-sm text-muted-foreground">Choose your role and enter your credentials.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@gmail.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Select value={role} onValueChange={(v) => setRole(v as Role)}>
              <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="doctor">Doctor</SelectItem>
                <SelectItem value="patient">Patient</SelectItem>
                <SelectItem value="pharmacy">Pharmacy</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Signing in…</> : "Login"}
          </Button>

        </form>
      </div>
    </div>
  );
}
