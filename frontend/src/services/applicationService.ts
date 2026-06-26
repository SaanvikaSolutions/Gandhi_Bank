import API from "../api/api";

export const getApplications = () =>
  API.get("/applications");

export const getApplication = (id: string) =>
  API.get(`/applications/${id}`);

export const createApplication = (formData: FormData) =>
  API.post("/applications", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

export const updateApplicationStatus = (
  id: string,
  status: string
) =>
  API.put(`/applications/${id}/status`, {
    status,
  });

export const deleteApplication = (id: string) =>
  API.delete(`/applications/${id}`);