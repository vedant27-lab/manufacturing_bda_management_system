import axios from "axios";

const storageKey = "mbda_auth";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const rawSession = localStorage.getItem(storageKey);

  if (rawSession) {
    const session = JSON.parse(rawSession);
    if (session?.token) {
      config.headers.Authorization = `Bearer ${session.token}`;
    }
  }

  return config;
});

export const authStorageKey = storageKey;

export default api;

