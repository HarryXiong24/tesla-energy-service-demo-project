import axios from 'axios';
import type { AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';

export interface ApiResponse<T = unknown> {
  status: number;
  message: string;
  data: T;
}

// request configuration
const config: AxiosRequestConfig = {
  baseURL: import.meta.env.VITE_SERVICE_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
};

const instance = axios.create(config);

instance.interceptors.request.use(
  // binding token to request headers automatically
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

instance.interceptors.response.use(
  (response) => {
    if (response.status !== 200) {
      console.error('API Error:', response.data?.message);
      return Promise.reject(new Error(response.data?.message || 'Request failed'));
    }
    return response.data;
  },
  (error) => {
    // handle http errors
    if (error.response) {
      const { status } = error.response;
      switch (status) {
        case 401:
          console.error('Unauthorized, please login again');
          localStorage.removeItem('token');
          break;
        case 403:
          console.error('Access forbidden');
          break;
        case 404:
          console.error('Resource not found');
          break;
        case 500:
          console.error('Server error');
          break;
        default:
          console.error('Request failed:', error.message);
      }
    } else if (error.request) {
      console.error('Network error, please check your connection');
    } else {
      console.error('Request error:', error.message);
    }

    return Promise.reject(error);
  }
);

export default instance;
