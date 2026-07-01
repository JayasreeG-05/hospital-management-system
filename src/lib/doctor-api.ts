import api from "./api";

export const getDashboard = () =>
  api.get("/api/doctor/dashboard");

export const getTodayQueue = () =>
  api.get("/api/doctor/queue");

export const getHistory = () =>
  api.get("/api/doctor/history");

export const callNext = (id: number) =>
  api.post(`/api/doctor/queue/${id}/call-next`);

export const completeAppointment = (id: number) =>
  api.post(`/api/doctor/queue/${id}/complete`);