import API from "../api/api";

export const getServicePages = (categoryId?: string, all?: boolean) => {
  let url = "/service-pages";
  const params = new URLSearchParams();
  if (categoryId) params.append("categoryId", categoryId);
  if (all) params.append("all", "true");
  if (params.toString()) url += `?${params.toString()}`;
  return API.get(url);
};

export const getServicePage = (id: string) =>
  API.get(`/service-pages/${id}`);

export const getPublicServicePage = (categorySlug: string, serviceSlug: string) =>
  API.get(`/service-pages/public/${categorySlug}/${serviceSlug}`);

export const createServicePage = (data: FormData) =>
  API.post("/service-pages", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateServicePage = (id: string, data: FormData) =>
  API.put(`/service-pages/${id}`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const deleteServicePage = (id: string) =>
  API.delete(`/service-pages/${id}`);
