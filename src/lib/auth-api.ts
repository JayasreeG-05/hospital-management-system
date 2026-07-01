import api from "./api";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  role: "ADMIN" | "DOCTOR" | "PATIENT" | "PHARMACY";
}

export const login = (data: LoginRequest) =>
  api.post("/api/auth/login", data);

export const register = (data: RegisterRequest) =>
  api.post("/api/auth/register", data);

export const getCurrentUser = () =>
  api.get("/api/auth/me");