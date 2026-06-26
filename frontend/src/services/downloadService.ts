import axios from "axios";

const API_URL =
  "http://localhost:5000/api/downloads";

export const getDownloads = () =>
  axios.get(API_URL);

export const getDownload = (
  id: string
) =>
  axios.get(
    `${API_URL}/${id}`
  );

export const createDownload = (
  data: any
) =>
  axios.post(
    API_URL,
    data
  );

export const updateDownload = (
  id: string,
  data: any
) =>
  axios.put(
    `${API_URL}/${id}`,
    data
  );

export const deleteDownload = (
  id: string
) =>
  axios.delete(
    `${API_URL}/${id}`
  );