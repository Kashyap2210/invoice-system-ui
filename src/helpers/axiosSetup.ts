import api from "./axiosInstance";
import { useLoading } from "../context/LoadingContext";
import React from "react";

// Hook to setup interceptors once (e.g., inside App.tsx)
export const useAxiosLoader = () => {
  const { setLoading } = useLoading();

  React.useEffect(() => {
    let requests = 0;

    const requestInterceptor = api.interceptors.request.use((config) => {
      requests++;
      setLoading(true);
      return config;
    });

    const responseInterceptor = api.interceptors.response.use(
      (response) => {
        requests--;
        if (requests === 0) setLoading(false);
        return response;
      },
      (error) => {
        requests--;
        if (requests === 0) setLoading(false);
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.request.eject(requestInterceptor);
      api.interceptors.response.eject(responseInterceptor);
    };
  }, [setLoading]);
};
