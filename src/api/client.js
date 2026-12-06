import axios from "axios";

export const ROOT = (import.meta.env.VITE_API_URL || "https://route-posts.routemisr.com").replace(/\/$/, "");


const saved = localStorage.getItem("apiBase");
const api = axios.create({ baseURL: saved || ROOT });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const cfg = err.config;
    const status = err.response?.status;


    if (status === 404 && cfg && !cfg._retried && !saved) {
      cfg._retried = true;
      const alt = cfg.baseURL === ROOT ? `${ROOT}/api` : ROOT;
      try {
        const res = await api.request({ ...cfg, baseURL: alt });
        api.defaults.baseURL = alt;
        localStorage.setItem("apiBase", alt);
        return res;
      } catch (e) {
        throw e;
      }
    }

    
    if (status === 401 && !String(cfg?.url).includes("/users/signin")) {
      window.dispatchEvent(new Event("auth:logout"));
    }
    throw err;
  }
);

export const getErrorMessage = (err) => {
  const d = err?.response?.data;
  if (Array.isArray(d?.errors) && d.errors.length) return d.errors.join(" • ");
  return d?.message || err?.message || "Something went wrong";
};

export default api;
