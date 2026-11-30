import axios from "axios";
import api from "./client";

export const apiManagementApi = {
  // Uses the authenticated /me route already present in the supplied backend contract.
  testConnection: (baseUrl) => axios.get(`${String(baseUrl).replace(/\/+$/, "")}/api/auth/store-admin/me`, {
    timeout: 15000,
    headers: {
      Authorization: `${localStorage.getItem("tokenType") || "Bearer"} ${localStorage.getItem("accessToken") || ""}`
    }
  }),
  getCurrentUser: () => api.get("/api/auth/store-admin/me")
};
