import API from "../api/api";

export const getCareers = () =>
  API.get("/careers");

export const getCareer = (id: string) =>
  API.get(`/careers/${id}`);

export const createCareer = (data: any) =>
  API.post("/careers", data);

export const updateCareer = (
  id: string,
  data: any
) =>
  API.put(`/careers/${id}`, data);

export const deleteCareer = (id: string) =>
  API.delete(`/careers/${id}`);