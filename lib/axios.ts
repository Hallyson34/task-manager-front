import axios, { AxiosError } from "axios";
import { enqueueSnackbar } from "notistack";
import Cookies from "js-cookie";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const backendMessage = error.response?.data?.message;

    const message =
      backendMessage && typeof backendMessage === "string"
        ? backendMessage
        : "Falha na conexão com o servidor.";

    enqueueSnackbar(message, { variant: "error" });

    return Promise.reject(error);
  }
);
