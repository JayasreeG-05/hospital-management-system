import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell, PageHeader, StatCard } from "@/components/hms/Shell";
import { useHms } from "@/lib/hms-store";
import { useEffect, useState } from "react";
import { getReports } from "@/lib/admin-api";

import {
  Stethoscope,
  Users,
  CalendarDays,
  UserCheck,
  Plus,
  CalendarPlus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [{ title: "Admin Dashboard — MediCare HMS" }],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  // Keep mock data for now
  const { state } = useHms();

  // Backend dashboard report
  const [reports, setReports] = useState<any>(null);

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports() {
    try {
      const res = await getReports();
      setReports(res.data.data);
    } catch (err) {
      console.error(err);
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  const todays = state.appointments.filter(
    (a) => a.date === today
  );

  const available = state.doctors.filter(
    (d) => d.availability === "Available"
  ).length;

  const docMap = Object.fromEntries(
    state.doctors.map((d) => [d.id, d.name])
  );

  const patMap = Object.fromEntries(
    state.patients.map((p) => [p.id, p.name])
  );

  return (
    <Shell role="admin">
      <PageHeader
        title="Dashboard"
        subtitle="Overview of hospital operations"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-6">

        <StatCard
          label="Total Doctors"
          value={reports?.totalDoctors ?? 0}
          icon={Stethoscope}
        />

        <StatCard
          label="Total Patients"
          value={reports?.totalPatients ?? 0}
          icon={Users}
          tone="success"
        />

        <StatCard
          label="Today's Appointments"
          value={reports?.appointmentsToday ?? 0}
          icon={CalendarDays}
          tone="warning"
        />

        <StatCard
          label="Available Doctors"
          value={available}
          icon={UserCheck}
          tone="success"
        />
      </div>

      {/* Keep the rest exactly as it is for now */}

      <div className="grid gap-4 lg:grid-cols-3 mb-6">
        <div className="rounded-xl border bg-card p-5 lg:col-span-1">
          <h3 className="font-semibold mb-3">Quick Actions</h3>

          <div className="grid gap-2">
            <Button asChild>
              <Link to="/admin/doctors">
                <Plus className="h-4 w-4" />
                Add Doctor
              </Link>
            </Button>

            <Button asChild variant="secondary">
              <Link to="/admin/patients">
                <Plus className="h-4 w-4" />
                Add Patient
              </Link>
            </Button>

            <Button asChild variant="outline">
              <Link to="/admin/appointments">
                <CalendarPlus className="h-4 w-4" />
                Create Appointment
              </Link>
            </Button>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 lg:col-span-2">
          <h3 className="font-semibold mb-3">Recent Patients</h3>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Blood</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {state.patients
                .slice(-5)
                .reverse()
                .map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>{p.age}</TableCell>
                    <TableCell>{p.phone}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {p.bloodGroup}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <h3 className="font-semibold mb-3">
          Recent Appointments
        </h3>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patient</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {state.appointments
              .slice(-8)
              .reverse()
              .map((a) => (
                <TableRow key={a.id}>
                  <TableCell>
                    {patMap[a.patientId] ?? "—"}
                  </TableCell>

                  <TableCell>
                    {docMap[a.doctorId] ?? "—"}
                  </TableCell>

                  <TableCell>{a.date}</TableCell>

                  <TableCell>{a.time}</TableCell>

                  <TableCell>
                    <Badge
                      variant={
                        a.status === "Completed"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {a.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>
    </Shell>
  );
}