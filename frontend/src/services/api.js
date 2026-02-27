import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL + '/api',
  withCredentials: true,   // Required to send/receive the HttpOnly refresh cookie cross-domain
  timeout: 15000,
});

// ─── Request interceptor: attach access token ──────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('at');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Response interceptor: handle 401 with token rotation ──────────────────
let isRefreshing = false;
let failedQueue  = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  failedQueue = [];
};

const redirectToLogin = () => {
  // Don't redirect if already on an auth page (prevents infinite reload loop)
  if (window.location.pathname === '/login' || window.location.pathname === '/register') return;
  window.location.href = '/login';
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    // Only handle 401 errors that haven't already been retried
    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    // If the failing request was the refresh itself → session expired, go to login
    if (original.url?.includes('/auth/refresh')) {
      localStorage.removeItem('at');
      processQueue(error, null);
      redirectToLogin();
      return Promise.reject(error);
    }

    // Another request is already refreshing → queue this one
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      }).catch((err) => Promise.reject(err));
    }

    // This request triggers the refresh
    original._retry = true;
    isRefreshing = true;

    try {
      const { data } = await api.post('/auth/refresh');
      const newToken = data.data.accessToken;

      localStorage.setItem('at', newToken);
      api.defaults.headers.common.Authorization = `Bearer ${newToken}`;

      processQueue(null, newToken);

      original.headers.Authorization = `Bearer ${newToken}`;
      return api(original);
    } catch (refreshErr) {
      processQueue(refreshErr, null);
      localStorage.removeItem('at');
      redirectToLogin();
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
