import api from "./api";

export const createAppointment = (data: any) =>
  api.post("/api/patient/appointments", data);

export const getPatientAppointments = () =>
  api.get("/api/patient/appointments");

export const cancelPatientAppointment = (id: number) =>
  api.patch(`/api/patient/appointments/${id}/cancel`);

export const getAllAppointments = () =>
  api.get("/api/admin/appointments");

export const cancelAppointment = (id: number) =>
  api.patch(`/api/admin/appointments/${id}/cancel`);