import API from "../api/api";

export const getCategories = (all?: boolean) =>
  API.get(`/service-categories${all ? "?all=true" : ""}`);

export const getCategoryTree = () =>
  API.get("/service-categories/tree");

export const getCategory = (id: string) =>
  API.get(`/service-categories/${id}`);

export const createCategory = (data: any) =>
  API.post("/service-categories", data);

export const updateCategory = (id: string, data: any) =>
  API.put(`/service-categories/${id}`, data);

export const deleteCategory = (id: string) =>
  API.delete(`/service-categories/${id}`);

export const reorderServiceCategories = (categories: { _id: string; order: number }[]) =>
  API.patch("/service-categories/order", { categories });
