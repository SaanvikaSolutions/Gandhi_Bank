import API from "../api/api";

export const getAuctions = () =>
  API.get("/auctions");

export const getAuction = (id: string) =>
  API.get(`/auctions/${id}`);

export const createAuction = (data: any) =>
  API.post("/auctions", data);

export const updateAuction = (
  id: string,
  data: any
) =>
  API.put(`/auctions/${id}`, data);

export const deleteAuction = (id: string) =>
  API.delete(`/auctions/${id}`);