import API from "../api/api";

export const getLoans = (categoryId?: string, all?: boolean) => {
  let url = "/loans";
  const params = new URLSearchParams();
  if (categoryId) params.append("categoryId", categoryId);
  if (all) params.append("all", "true");
  if (params.toString()) url += `?${params.toString()}`;
  return API.get(url);
};

export const getLoan = (id: string) =>
  API.get(`/loans/${id}`);

export const getPublicLoan = (categorySlug: string, loanSlug: string) =>
  API.get(`/loans/public/${categorySlug}/${loanSlug}`);

export const createLoan = (data: FormData) =>
  API.post("/loans", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateLoan = (id: string, data: FormData) =>
  API.put(`/loans/${id}`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const deleteLoan = (id: string) =>
  API.delete(`/loans/${id}`);
