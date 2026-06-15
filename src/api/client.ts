import axios from "axios";
import * as SecureStore from "expo-secure-store";

// const localHost =
//   Platform.OS === "android"
//     ? // ? "http://192.168.1.7:3000"
//       "https://lendlyapi.duckdns.org"
//     : "http://localhost:3000";

const localHost = "https://lendlyapi.duckdns.org";

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || `${localHost}/v1`;

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const setAuthToken = (token: string | null) => {
  if (token) {
    apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common["Authorization"];
  }
};

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

apiClient.interceptors.request.use(
  async (config) => {
    // Ideally we rely on the state-set token, but for safety we can read from store if missing
    // or just rely on the `setAuthToken` helper being called by AuthContext.
    debugger;
    return config;
  },
  (error) => Promise.reject(error),
);

export const getApiErrorMessage = (error: any): string => {
  const status = error?.response?.status;
  const message = error?.response?.data?.message || error?.message;
  if (status === 400) {
    if (
      typeof message === "string" &&
      message.toLowerCase().includes("consent")
    ) {
      return "You must accept the Terms of Service and Privacy Policy to create an account.";
    }
    debugger;
    return "Please check your information and try again.";
  }

  if (status === 401) {
    return "Your session has expired. Please log in again.";
  }

  if (status === 403) {
    return "You do not have permission to perform this action.";
  }

  if (status === 404) {
    return "This resource could not be found.";
  }

  if (status >= 500) {
    return "Something went wrong. Please try again later.";
  }

  if (
    error?.code === "ECONNABORTED" ||
    message?.toLowerCase()?.includes("timeout")
  ) {
    return "Request timed out. Please check your connection.";
  }

  if (error?.message?.toLowerCase()?.includes("network")) {
    return "Network error. Please check your connection.";
  }

  return typeof message === "string"
    ? message
    : "Something went wrong. Please try again.";
};

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = "Bearer " + token;
            return apiClient(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await SecureStore.getItemAsync("refreshToken");

        if (!refreshToken) {
          throw new Error("No refresh token");
        }

        // We use a separate instance or fetch to avoid infinite loops if this fails with 401
        const response = await axios.post(`${BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data;

        await SecureStore.setItemAsync("accessToken", accessToken);
        await SecureStore.setItemAsync("refreshToken", newRefreshToken);

        setAuthToken(accessToken);

        processQueue(null, accessToken);

        originalRequest.headers["Authorization"] = "Bearer " + accessToken;
        return apiClient(originalRequest);
      } catch (err) {
        processQueue(err, null);
        // If refresh fails, we should logout using the AuthContext (which we can't import here directly easily due to cycles)
        // Usually we emit an event or let the UI handle the subsequent 401
        await SecureStore.deleteItemAsync("accessToken");
        await SecureStore.deleteItemAsync("refreshToken");
        return Promise.reject(err);
      } finally {
        isRefreshing = false; // Important to reset
      }
    }

    return Promise.reject(error);
  },
);
