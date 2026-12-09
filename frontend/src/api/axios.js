import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  timeout: 5000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const authEndpoint = err.config?.url?.startsWith("/auth/");
    const message = err.response?.data?.message?.toLowerCase() || "";
    const gatewayFailure = message.includes("razorpay") || message.includes("payment gateway");
    if (err.response?.status === 401 && !authEndpoint && !gatewayFailure) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }

    return Promise.reject(err);
  },
);

export default api;
