import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor to add Bearer Token
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('lms_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor for handling errors and unauthenticated states
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and redirect if expired
      const isAuthEndpoint = error.config.url?.includes('/api/v1/auth/');
      if (!isAuthEndpoint) {
        localStorage.removeItem('lms_access_token');
        localStorage.removeItem('lms_user');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
