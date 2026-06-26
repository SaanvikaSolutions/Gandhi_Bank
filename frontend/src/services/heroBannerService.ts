import API from "../api/api";

export const getHeroBanners = (all?: boolean) =>
  API.get(`/hero-banners${all ? "?all=true" : ""}`);

export const getHeroBanner = (id: string) =>
  API.get(`/hero-banners/${id}`);

export const createHeroBanner = (data: FormData) =>
  API.post("/hero-banners", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateHeroBanner = (id: string, data: FormData) =>
  API.put(`/hero-banners/${id}`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const deleteHeroBanner = (id: string) =>
  API.delete(`/hero-banners/${id}`);

export const reorderHeroBanners = (list: { _id: string; displayOrder: number }[]) =>
  API.patch("/hero-banners/reorder", { list });
