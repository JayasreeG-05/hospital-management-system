import api from "./api";

export const getDashboard = () =>
  api.get("/api/patient/dashboard");

export const getProfile = () =>
  api.get("/api/auth/me");

export const getQrPrescription = () =>
  api.get("/api/patient/qr", {
    responseType: "blob",
  });