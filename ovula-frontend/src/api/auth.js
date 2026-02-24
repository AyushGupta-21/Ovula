import api from "@/utils/api.js";

export const authApi = {
  signup: (data) => api.post("/auth/signup", data),
  login:  (data) => api.post("/auth/login", data),
  logout: ()     => api.post("/auth/logout"),
  refresh: ()    => api.post("/auth/refresh"),
};
