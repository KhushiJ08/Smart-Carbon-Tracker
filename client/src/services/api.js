import axios from "axios";

const API = axios.create({
  baseURL:
    process.env.NODE_ENV === "development"
      ? "http://localhost:5000/api"
      : "https://smart-carbon-tracker-backend.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

API.interceptors.request.use(
  (config) => {
    const isAuthRequest =
      config.url?.includes("/users/login") ||
      config.url?.includes("/users/register");

    if (isAuthRequest) {
      delete config.headers.Authorization;
      return config;
    }

    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");

      if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    } catch (error) {
      console.error("Failed to read user token:", error);
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default API;
