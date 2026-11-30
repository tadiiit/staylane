import api from "./client";

export const bookingsApi = {
  list: (params = {}) => api.get("/api/admin/bookings", { params }),
  get: (id) => api.get(`/api/admin/bookings/${encodeURIComponent(id)}`),
  create: (payload) => api.post("/api/admin/bookings", payload),
  quote: (stayId, payload, apiKey) => api.post(
    `/api/public/stays/${encodeURIComponent(stayId)}/quote`,
    payload,
    { headers: { "X-API-KEY": apiKey } }
  )
};
