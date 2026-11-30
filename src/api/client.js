import axios from "axios";
import { readActiveApiConfig, readWebsiteApiKey } from "../utils/apiConfig";

const api = axios.create({
  baseURL: readActiveApiConfig()?.baseUrl,
  timeout: 20000,
  headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use((config) => {
  const activeConfig = readActiveApiConfig();
  if (!config.baseURL || config.useActiveApiConfig !== false) config.baseURL = activeConfig?.baseUrl;
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `${localStorage.getItem("tokenType") || "Bearer"} ${token}`;
  if (config.useSessionWebsiteApiKey) {
    const key = readWebsiteApiKey();
    if (key) config.headers["X-API-KEY"] = key;
    delete config.useSessionWebsiteApiKey;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("accessToken")) {
      window.dispatchEvent(new CustomEvent("session:expired"));
    }
    return Promise.reject(error);
  }
);

export default api;
