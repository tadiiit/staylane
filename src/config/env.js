export const appConfig = {
  appUrl: import.meta.env.VITE_APP_URL || window.location.origin,
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
};