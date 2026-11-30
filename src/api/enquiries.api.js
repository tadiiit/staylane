import api from "./client";

// Confirmed Spring Boot contract. GET requests have no JSON request body.
export const enquiriesApi = {
  list: () => api.get("/api/admin/enquiries"),
  get: (id) => api.get(`/api/admin/enquiries/${encodeURIComponent(id)}`),
  update: (id, payload) => api.patch(`/api/admin/enquiries/${encodeURIComponent(id)}`, payload)
};
