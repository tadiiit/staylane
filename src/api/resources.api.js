import api from "./client";

const resourcePaths = {
  stays: "/api/admin/stays",
  services: "/api/admin/services",
  addons: "/api/admin/addons"
};

function pathFor(type) {
  const path = resourcePaths[type];
  if (!path) throw new Error(`Unsupported resource type: ${type}`);
  return path;
}

export const resourcesApi = {
  list: (type) => api.get(pathFor(type)),
  create: (type, payload) => api.post(pathFor(type), payload),
  update: (type, id, payload) => api.put(`${pathFor(type)}/${encodeURIComponent(id)}`, payload),
  remove: (type, id) => api.delete(`${pathFor(type)}/${encodeURIComponent(id)}`)
};

export { resourcePaths };
