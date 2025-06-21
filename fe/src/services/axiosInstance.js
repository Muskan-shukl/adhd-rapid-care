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
                const refreshToken = tokenManager.generateRefreshToken();
                
                if (!refreshToken) {
                    // No refresh token available, redirect to login
                    tokenManager.clearTokens();
                    window.location.href = '/';
                    return Promise.reject(error);
                }

                // Use unified user endpoint for all token refreshes
                const refreshEndpoint = `${process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api'}/users/refresh-token`;

                // Call refresh token endpoint with refresh token
                const refreshResponse = await axios.post(refreshEndpoint, {
                    refresh_token: refreshToken
                });

                const { access_token } = refreshResponse.data;
                
                // Update stored access token (don't store refresh token)
                tokenManager.setTokens(access_token);
                
                // Update authorization header for the original request
                originalRequest.headers.Authorization = `Bearer ${access_token}`;
                
                // Retry the original request
                return axiosInstance(originalRequest);
                
            } catch (refreshError) {
                // Refresh token failed, clear tokens and redirect to login
                tokenManager.clearTokens();
                window.location.href = '/';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;