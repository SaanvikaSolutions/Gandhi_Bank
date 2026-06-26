import API from "../api/api";

export const getMedia = (type?: string) =>
  API.get("/media", {
    params: type ? { type } : {},
  });

export const getMediaItem = (id: string) =>
  API.get(`/media/${id}`);

export const createMedia = (formData: FormData) =>
  API.post("/media", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

export const updateMedia = (id: string, formData: FormData) =>
  API.put(`/media/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

export const deleteMedia = (id: string) =>
  API.delete(`/media/${id}`);
