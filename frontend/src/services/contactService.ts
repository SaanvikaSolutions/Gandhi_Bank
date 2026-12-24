import API from "../api/api";

export const getContacts = () =>
  API.get("/contact");

export const createContact = (data: any) =>
  API.post("/contact", data);

export const createProductEnquiry = (data: { product: string; name: string; phone: string; amount: number; branchId: string; submissionId: string }) =>
  API.post<{ success: boolean; message: string }>("/contact/product-enquiries", data);

export const deleteContact = (id: string) =>
  API.delete(`/contact/${id}`);

export const updateContactStatus = (
  id: string,
  status: string
) =>
  API.put(`/contact/${id}/status`, {
    status,
  });

export const updateContactNote = (id: string, note: string) =>
  API.put(`/contact/${encodeURIComponent(id)}/note`, { note });
