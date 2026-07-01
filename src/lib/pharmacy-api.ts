import api from "./api";

export const getPendingPrescriptions = () =>
  api.get("/api/pharmacy/prescriptions");

export const dispenseMedicine = (id: number) =>
  api.patch(`/api/pharmacy/prescriptions/${id}/dispense`);

export const getDispensedMedicines = () =>
  api.get("/api/pharmacy/history");