import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

API.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(undefined, error => {
  if (error.response?.status === 401 && window.location.pathname.startsWith("/admin/")) {
    const token = sessionStorage.getItem("token");
    const header = error.config?.headers?.get?.("Authorization");
    if (token && header === `Bearer ${token}`) {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      sessionStorage.setItem("admin-sign-in-notice", "Your session expired. Sign in again to continue.");
      window.location.replace("/admin");
    }
  }
  return Promise.reject(error);
});

export default API;
