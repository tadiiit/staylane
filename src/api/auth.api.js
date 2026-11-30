import api from "./client";

const base = "/api/auth/store-admin";

export const authApi = {
  register: (payload) => api.post(`${base}/register`, payload),
  login: (payload) => api.post(`${base}/login`, payload),
  getCurrentUser: () => api.get(`${base}/me`)
};
