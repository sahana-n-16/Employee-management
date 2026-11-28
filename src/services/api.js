import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export async function authFetch(url, options = {}) {
  const response = await api.request({
    url,
    method: options.method || "GET",
    headers: options.headers,
    data: options.body,
    validateStatus: () => true,
  });
  const data = response.data;

  return {
    ok: response.status >= 200 && response.status < 300,
    status: response.status,
    json: async () => (typeof data === "string" ? JSON.parse(data) : data),
    text: async () =>
      typeof data === "string" ? data : data == null ? "" : JSON.stringify(data),
  };
}

export default api;
