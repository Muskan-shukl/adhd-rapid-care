// tokenManager.js

export const tokenManager = {
    
    setTokens: (accessToken, refreshToken) => {
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
        
        // Store timestamp when token was set
        localStorage.setItem('token_timestamp', Date.now().toString());
    },

    getAccessToken: () => localStorage.getItem('access_token'),
    getRefreshToken: () => localStorage.getItem('refresh_token'),

    clearTokens: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        localStorage.removeItem('token_timestamp');
    },

    setUser: (user) => {
        localStorage.setItem('user', JSON.stringify(user));
    },

    getUser: () => {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    isAuthenticated: () => !!localStorage.getItem('access_token'),

    isAdmin: () => {
        const user = tokenManager.getUser();
        return user && user.role === 'admin';
    },

    // Check if access token is likely expired (15 minutes)
    isTokenExpired: () => {
        const timestamp = localStorage.getItem('token_timestamp');
        if (!timestamp) return true;
        
        const tokenAge = Date.now() - parseInt(timestamp);
        const fifteenMinutes = 15 * 60 * 1000; // 15 minutes in milliseconds
        
        return tokenAge > fifteenMinutes;
    },

    // Check if token needs refresh (12 minutes - refresh before expiry)
    shouldRefreshToken: () => {
        const timestamp = localStorage.getItem('token_timestamp');
        if (!timestamp) return false;
        
        const tokenAge = Date.now() - parseInt(timestamp);
        const twelveMinutes = 12 * 60 * 1000; // 12 minutes in milliseconds
        
        return tokenAge > twelveMinutes;
    },

    // Decode JWT token (basic decode without verification)
    decodeToken: (token) => {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            
            return JSON.parse(jsonPayload);
        } catch (error) {
            console.error('Error decoding token:', error);
            return null;
        }
    },

    // Get token expiration from JWT
    getTokenExpiration: () => {
        const token = tokenManager.getAccessToken();
        if (!token) return null;
        
        const decoded = tokenManager.decodeToken(token);
        return decoded ? decoded.exp * 1000 : null; // Convert to milliseconds
    },
};
  