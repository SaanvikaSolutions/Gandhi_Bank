import API from "../api/api";

// Fetch all auditor reports
export const getAuditorsReports = () =>
  API.get("/auditors-reports");

// Create a new auditor report (Requires Admin Auth, Multipart Form Data)
export const createAuditorsReport = (data: FormData) =>
  API.post("/auditors-reports", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

export const updateAuditorsReport = (id: string, data: FormData) =>
  API.put(`/auditors-reports/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } });

// Delete an auditor report by ID (Requires Admin Auth)
export const deleteAuditorsReport = (id: string) =>
  API.delete(`/auditors-reports/${id}`);
