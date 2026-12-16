import API from "../api/api";

// Fetch all annual reports
export const getAnnualReports = () =>
  API.get("/annual-reports");

// Create a new annual report (Requires Admin Auth, Multipart Form Data)
export const createAnnualReport = (data: FormData) =>
  API.post("/annual-reports", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

export const updateAnnualReport = (id: string, data: FormData) =>
  API.put(`/annual-reports/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } });

// Delete an annual report by ID (Requires Admin Auth)
export const deleteAnnualReport = (id: string) =>
  API.delete(`/annual-reports/${id}`);
