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
                    console.log('🔄 No refresh token available, redirecting to login');
                    tokenManager.clearTokens();
                    window.location.href = '/login';
                    return Promise.reject(error);
                }

                // Determine if user is admin to call correct refresh endpoint
                const user = tokenManager.getUser();
                const isAdmin = user && user.role === 'admin';
                
                const refreshEndpoint = isAdmin 
                    ? `${process.env.REACT_APP_API_BASE_URL || 'https://adhdrapidcare-be.algofolks.com/api'}/admin/refresh-token`
                    : `${process.env.REACT_APP_API_BASE_URL || 'https://adhdrapidcare-be.algofolks.com/api'}/users/refresh-token`;

                console.log(`🔄 Access token expired, refreshing using ${isAdmin ? 'admin' : 'user'} endpoint`);

                // Call appropriate refresh token endpoint
                const refreshResponse = await axios.post(refreshEndpoint, {
                    refresh_token: refreshToken
                });

                const { access_token } = refreshResponse.data;
                
                // Update stored access token
                tokenManager.setTokens(access_token, refreshToken);
                
                console.log('✅ Token refresh successful, retrying original request');
                
                // Update authorization header for the original request
                originalRequest.headers.Authorization = `Bearer ${access_token}`;
                
                // Retry the original request
                return axiosInstance(originalRequest);
                
            } catch (refreshError) {
                // Refresh token failed, clear tokens and redirect to login
                console.error('❌ Token refresh failed:', refreshError);
                tokenManager.clearTokens();
                
                // Redirect to appropriate login page based on current path
                const currentPath = window.location.pathname;
                if (currentPath.startsWith('/admin')) {
                    window.location.href = '/login'; // Admin login
                } else {
                    window.location.href = '/login'; // Regular login
                }
                
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;