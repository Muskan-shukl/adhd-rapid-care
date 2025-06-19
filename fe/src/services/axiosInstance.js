import axios from 'axios';
import { tokenManager } from './tokenManager';

const axiosInstance = axios.create({
    baseURL: process.env.REACT_APP_API_BASE_URL || 'https://adhdrapidcare-be.algofolks.com/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add access token
axiosInstance.interceptors.request.use((config) => {
    const token = tokenManager.getAccessToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor to handle token refresh
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Check if error is 401 and we haven't already tried to refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = tokenManager.getRefreshToken();
                
                if (!refreshToken) {
                    // No refresh token available, redirect to login
                    tokenManager.clearTokens();
                    window.location.href = '/login';
                    return Promise.reject(error);
                }

                // Call refresh token endpoint
                const refreshResponse = await axios.post(`${process.env.REACT_APP_API_BASE_URL}/users/refresh-token`, {
                    refresh_token: refreshToken
                });

                const { access_token } = refreshResponse.data;
                
                // Update stored access token
                tokenManager.setTokens(access_token, refreshToken);
                
                // Update authorization header for the original request
                originalRequest.headers.Authorization = `Bearer ${access_token}`;
                
                // Retry the original request
                return axiosInstance(originalRequest);
                
            } catch (refreshError) {
                // Refresh token failed, clear tokens and redirect to login
                console.error('Token refresh failed:', refreshError);
                tokenManager.clearTokens();
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;