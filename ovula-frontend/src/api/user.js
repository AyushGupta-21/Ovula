import api from "@/utils/api.js";

export const userApi = {
  getMe:             ()       => api.get("/user/me"),
  updateMe:          (data)   => api.patch("/user/me", data),
  updateCycleProfile:(data)   => api.patch("/user/cycle-profile", data),
  changePassword:    (data)   => api.patch("/user/password", data),
  requestExport:     ()       => api.post("/user/export"),
  deleteAccount:     ()       => api.delete("/user/me", { data: { confirmPhrase: "DELETE MY ACCOUNT" } }),
};
