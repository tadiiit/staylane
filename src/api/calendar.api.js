import api from "./client";

// Confirmed Spring Boot contract:
// GET  /api/admin/calendar?from=YYYY-MM-DD&to=YYYY-MM-DD
// POST /api/admin/stays/{stayId}/calendar/blocks
// DELETE /api/admin/calendar/blocks/{blockId}
export const calendarApi = {
  list: (from, to) => api.get("/api/admin/calendar", { params: { from, to } }),
  createBlock: (stayId, payload) => api.post(`/api/admin/stays/${encodeURIComponent(stayId)}/calendar/blocks`, {
    websiteId: Number(payload.websiteId),
    startDate: payload.startDate,
    endDate: payload.endDate,
    reason: payload.reason ?? null
  }),
  removeBlock: (blockId) => api.delete(`/api/admin/calendar/blocks/${encodeURIComponent(blockId)}`)
};
