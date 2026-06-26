import API from "../api/api";

export const getHistories = () =>
  API.get("/history");

export const getHistory = (id: string) =>
  API.get(`/history/${id}`);

export const createHistory = (data: { year: string; event: string }) =>
  API.post("/history", data);

export const updateHistory = (
  id: string,
  data: { year: string; event: string }
) =>
  API.put(`/history/${id}`, data);

export const deleteHistory = (id: string) =>
  API.delete(`/history/${id}`);
