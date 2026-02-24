import api from "@/utils/api.js";

export const cyclesApi = {
  getCurrent: ()           => api.get("/cycles/current"),
  getAll:     ()           => api.get("/cycles"),
  startPeriod: (data)      => api.post("/cycles/start", data),
  updateCycle: (id, data)  => api.patch(`/cycles/${id}`, data),
};
