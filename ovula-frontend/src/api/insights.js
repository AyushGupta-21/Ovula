import api from "@/utils/api.js";

export const insightsApi = {
  getAll:    ()     => api.get("/insights"),
  refresh:   ()     => api.post("/insights/refresh"),
  dismiss:   (id)   => api.post(`/insights/${id}/dismiss`),
};
