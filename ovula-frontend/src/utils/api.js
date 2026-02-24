import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api/v1`
    : "/api/v1",
  withCredentials: true, // send httpOnly cookie
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// ─── REQUEST: attach access token ─────────────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("ovula_access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── RESPONSE: handle 401 globally ────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const original = error.config;

    if (
      error.response?.status === 401 &&
      error.response?.data?.code === "TOKEN_EXPIRED" &&
      !original._retry
    ) {
      original._retry = true;
      try {
        const { accessToken } = await axios.post(
          "/api/v1/auth/refresh",
          {},
          { withCredentials: true }
        );
        setAuthToken(accessToken);
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      } catch {
        clearAuthToken();
        window.location.href = "/login";
      }
    }

    // Normalise error message
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      "Something went wrong";
    return Promise.reject(new Error(message));
  }
);

export function setAuthToken(token) {
  sessionStorage.setItem("ovula_access_token", token);
}

export function clearAuthToken() {
  sessionStorage.removeItem("ovula_access_token");
}

export default api;
