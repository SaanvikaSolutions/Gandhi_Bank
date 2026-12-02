import API from "../api/api";

export const getCategories = (all?: boolean) =>
  API.get(`/loan-categories${all ? "?all=true" : ""}`);

export const getCategoryTree = () =>
  API.get("/loan-categories/tree");

export const getCategory = (id: string) =>
  API.get(`/loan-categories/${id}`);

export const createCategory = (data: any) =>
  API.post("/loan-categories", data);

export const updateCategory = (id: string, data: any) =>
  API.put(`/loan-categories/${id}`, data);

export const reorderLoanCategories = (categories: { _id: string; order: number }[]) =>
  API.patch("/loan-categories/order", { categories });

export const deleteCategory = (id: string) =>
  API.delete(`/loan-categories/${id}`);
