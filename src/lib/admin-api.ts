import api from "./api";

export const getDoctors = () =>
  api.get("/api/admin/doctors");

export const getPatients = () =>
  api.get("/api/admin/patients");

export const getPharmacyStaff = () =>
  api.get("/api/admin/pharmacy-staff");

export const getReports = () =>
  api.get("/api/admin/reports");

export const activateUser = (
  id: number,
  active: boolean
) =>
  api.patch(`/api/admin/users/${id}/status?active=${active}`);

export const deleteUser = (id: number) =>
  api.delete(`/api/admin/users/${id}`);