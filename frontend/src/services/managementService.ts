import API from "../api/api";

export const getMembers = () =>
  API.get("/management");

export const getMember = (id: string) =>
  API.get(`/management/${id}`);

export const createMember = (formData: FormData) =>
  API.post("/management", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

export const updateMember = (id: string, formData: FormData) =>
  API.put(`/management/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

export const deleteMember = (id: string) =>
  API.delete(`/management/${id}`);
