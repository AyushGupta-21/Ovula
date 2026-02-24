import api from "@/utils/api.js";

export const diagnosticsApi = {
  getAll:  ()           => api.get("/diagnostics"),
  getById: (id)         => api.get(`/diagnostics/${id}`),
  order:   (data)       => api.post("/diagnostics/order", data),
};
