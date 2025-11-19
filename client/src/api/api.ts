import axios from "axios";
import { BackendUrl } from "./constants";
import { cleanAcceesToken, getAccessToken } from "../common/localStorage";
import show from "../utils/SnackbarUtils";

const api = axios.create({
  baseURL: BackendUrl.toString(),
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error);

    const { response } = error;

    if (!response) {
      show.error("Сервер недоступний");
      return Promise.reject(error);
    }

    const status = response.status;

    if (status === 401) {
      cleanAcceesToken();
      sessionStorage.clear();

      const path = window.location.pathname;
      const onAuthPage = path.startsWith("/login") || path.startsWith("/register");
      if (!onAuthPage) {
        window.location.replace("/login");
      }
      return Promise.reject(error);
    }

    if (status >= 400 && status <= 499) {
      const data = response?.data as { message?: string } | undefined;
      if (data?.message) show.error(data.message);
      return Promise.reject(error);
    }

    if (status >= 500) {
      show.error("Сервер недоступний");
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default api;
