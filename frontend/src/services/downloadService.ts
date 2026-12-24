import API from "../api/api";

const API_URL = "/downloads";
export const publicNoticeCategory = "Public Notices";

export const getDownloads = (signal?: AbortSignal) =>
  API.get(API_URL, { signal });

export function getDownloadFileUrl(value?: string) {
  if (!value) return undefined;
  try {
    const server = new URL((import.meta.env.VITE_API_BASE_URL || '').replace(/\/api\/?$/, ''), window.location.origin);
    const url = new URL(value, server);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    return undefined;
  }
}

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
