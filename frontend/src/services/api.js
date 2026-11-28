import axios from "axios";
export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ""}/api`,
  withCredentials: true,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});
export const errorMessage = (error) =>
  error?.response?.data?.message ||
  (error?.code === "ECONNABORTED"
    ? "The request timed out. Please try again."
    : "Could not connect Database. Please try again.");
