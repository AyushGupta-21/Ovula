import api from "@/utils/api.js";

export const logsApi = {
  getRecent:   (days = 90)   => api.get(`/logs?days=${days}`),
  getByDate:   (date)        => api.get(`/logs/${date}`),
  upsert:      (data)        => api.post("/logs", data),
  update:      (date, data)  => api.patch(`/logs/${date}`, data),
  deleteByDate:(date)        => api.delete(`/logs/${date}`),
};
