import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "admin" | "doctor" | "patient" | "pharmacy";

export interface User {
  id: string;
  username: string;
  role: Role;
  name: string;
  refId?: string; // doctor or patient id
}

export interface Doctor {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  availability: "Available" | "On Leave" | "Busy";
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  phone: string;
  address: string;
  bloodGroup: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  status: "Scheduled" | "In Progress" | "Completed" | "Cancelled";
}

export interface PrescriptionMedicine {
  name: string;
  dosage: string;
  duration: string;
  notes: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  doctorId: string;
  medicines: PrescriptionMedicine[];
  generalNotes: string;
  priority: "IMMEDIATE" | "NORMAL";
  status: "PENDING" | "DISPENSED";
  createdAt: string;
  dispensedAt?: string;
}

interface State {
  users: User[];
  doctors: Doctor[];
  patients: Patient[];
  appointments: Appointment[];
  prescriptions: Prescription[];
}

const STORAGE_KEY = "hms_state_v1";
const AUTH_KEY = "hms_auth_v1";

const seed: State = {
  users: [
    { id: "u1", username: "admin", role: "admin", name: "System Admin" },
    { id: "u2", username: "doctor", role: "doctor", name: "Dr. Sarah Khan", refId: "d1" },
    { id: "u3", username: "patient", role: "patient", name: "Ravi Kumar", refId: "p1" },
    { id: "u4", username: "pharmacy", role: "pharmacy", name: "Hospital Pharmacy" },
  ],
  doctors: [
    { id: "d1", name: "Dr. Sarah Khan", email: "sarah@hms.io", phone: "9876543210", specialization: "Cardiology", availability: "Available" },
    { id: "d2", name: "Dr. Arjun Mehta", email: "arjun@hms.io", phone: "9876511110", specialization: "General Medicine", availability: "Available" },
    { id: "d3", name: "Dr. Priya Iyer", email: "priya@hms.io", phone: "9876522220", specialization: "Pediatrics", availability: "Busy" },
  ],
  patients: [
    { id: "p1", name: "Ravi Kumar", age: 34, gender: "Male", phone: "9000000001", address: "MG Road, Bangalore", bloodGroup: "O+" },
    { id: "p2", name: "Anita Sharma", age: 28, gender: "Female", phone: "9000000002", address: "Sector 21, Delhi", bloodGroup: "A+" },
    { id: "p3", name: "Vikram Singh", age: 52, gender: "Male", phone: "9000000003", address: "Banjara Hills, Hyderabad", bloodGroup: "B-" },
  ],
  appointments: [
    { id: "a1", patientId: "p1", doctorId: "d1", date: new Date().toISOString().slice(0, 10), time: "10:00", status: "Scheduled" },
    { id: "a2", patientId: "p2", doctorId: "d1", date: new Date().toISOString().slice(0, 10), time: "11:00", status: "Scheduled" },
    { id: "a3", patientId: "p3", doctorId: "d2", date: new Date().toISOString().slice(0, 10), time: "12:30", status: "Scheduled" },
  ],
  prescriptions: [],
};

function loadState(): State {
  if (typeof window === "undefined") return seed;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed;
    return JSON.parse(raw) as State;
  } catch {
    return seed;
  }
}

function loadAuth(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

interface Ctx {
  state: State;
  user: User | null;
  login: (username: string, password: string, role: Role) => User | null;
  logout: () => void;
  setState: (updater: (s: State) => State) => void;
}

const HmsContext = createContext<Ctx | null>(null);

export function HmsProvider({ children }: { children: ReactNode }) {
  const [state, setStateRaw] = useState<State>(seed);
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setStateRaw(loadState());
    setUser(loadAuth());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, ready]);

  const setState = (updater: (s: State) => State) => setStateRaw((s) => updater(s));

  const login = (username: string, _password: string, role: Role): User | null => {
    const u = state.users.find((x) => x.username.toLowerCase() === username.toLowerCase() && x.role === role);
    if (!u) return null;
    setUser(u);
    localStorage.setItem(AUTH_KEY, JSON.stringify(u));
    return u;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(AUTH_KEY);
  };

  return (
    <HmsContext.Provider value={{ state, user, login, logout, setState }}>
      {children}
    </HmsContext.Provider>
  );
}

export function useHms() {
  const ctx = useContext(HmsContext);
  if (!ctx) throw new Error("useHms must be used inside HmsProvider");
  return ctx;
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}
