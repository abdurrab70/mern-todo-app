import axios from "axios";

export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`,
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const errorMessage = (error) =>
  error?.response?.data?.message ||
  (error?.code === "ECONNABORTED"
    ? "The request timed out. Please try again."
    : "Could not connect to server. Please try again.");
