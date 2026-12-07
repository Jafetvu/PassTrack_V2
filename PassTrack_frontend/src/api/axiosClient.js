import axios from 'axios';

const APP_KEY = (import.meta.env.BASE_URL || '/').replaceAll('/', '').replace('-', '_') || 'passtrack';
export const TOKEN_STORAGE_KEY = `${APP_KEY}_token`;
export const USER_STORAGE_KEY = `${APP_KEY}_user`;
export const UNAUTHORIZED_EVENT = 'passtrack:unauthorized';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const LOGIN_PATH = `${(import.meta.env.BASE_URL || '/').replace(/\/+$/, '')}/login`;

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isLoginRequest = requestUrl.includes('/auth/login');

    if ((status === 401 || status === 403) && !isLoginRequest) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));

      if (window.location.pathname !== LOGIN_PATH) {
        window.location.assign(LOGIN_PATH);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
