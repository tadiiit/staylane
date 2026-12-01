import axios from "axios";
import { readActiveApiConfig, readWebsiteApiKey } from "../utils/apiConfig";

const api = axios.create({
  baseURL:
      readActiveApiConfig()?.baseUrl ||
      import.meta.env.VITE_API_BASE_URL ||
      "http://localhost:8080",
  timeout: 20000,
  headers: {
    "Content-Type": "application/json"
  }
});

api.interceptors.request.use((config) => {
  const activeConfig = readActiveApiConfig();

  // Use the active backend unless explicitly disabled.
  if (config.useActiveApiConfig !== false && activeConfig?.baseUrl) {
    config.baseURL = activeConfig.baseUrl;
  }

  // Attach JWT authentication.
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization =
        `${localStorage.getItem("tokenType") || "Bearer"} ${token}`;
  }

  // Attach website API key only when requested.
  if (config.useSessionWebsiteApiKey) {
    const key = readWebsiteApiKey();

    if (key) {
      config.headers["X-API-KEY"] = key;
    }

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
