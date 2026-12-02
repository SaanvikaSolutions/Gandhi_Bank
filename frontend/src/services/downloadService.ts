import API from "../api/api";

const API_URL = "/downloads";

export const getDownloads = () =>
  API.get(API_URL);

export const getDownload = (
  id: string
) =>
  API.get(
    `${API_URL}/${id}`
  );

export const createDownload = (
  data: any
) =>
  API.post(
    API_URL,
    data,
    data instanceof FormData ? { headers: { "Content-Type": "multipart/form-data" } } : undefined
  );

export const updateDownload = (
  id: string,
  data: any
) =>
  API.put(
    `${API_URL}/${id}`,
    data,
    data instanceof FormData ? { headers: { "Content-Type": "multipart/form-data" } } : undefined
  );

export const deleteDownload = (
  id: string
) =>
  API.delete(
    `${API_URL}/${id}`
  );
