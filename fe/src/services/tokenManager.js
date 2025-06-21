// tokenManager.js

export const tokenManager = {
    
    setTokens: (accessToken, refreshToken = null) => {
        // Only store access token in localStorage (15 min validity)
        localStorage.setItem('access_token', accessToken);
        // Don't store refresh token anywhere - generate on demand
        
        // Store timestamp when token was set
        localStorage.setItem('token_timestamp', Date.now().toString());
    },

    getAccessToken: () => localStorage.getItem('access_token'),
    
    // Generate refresh token on demand using user ID and role
    generateRefreshToken: () => {
        const user = tokenManager.getUser();
        if (!user || !user.id || !user.role) {
            return null;
        }
        
        // Since we can't properly sign JWT on frontend without exposing secret,
        // we'll use the same generateRefreshToken function that backend uses
        // The backend will generate and verify the token properly
        return tokenManager.generateBackendRefreshToken(user.id, user.role);
    },

    // This would ideally call the backend or use a shared function
    // For now, we'll send the user data and let backend generate the token
    generateBackendRefreshToken: (userId, role) => {
        // Create a token that includes the user data
        // Backend will use its generateRefreshToken function to verify
        const tokenData = {
            userId: userId,
            role: role,
            timestamp: Date.now()
        };
        
        // Encode the data - backend will verify and regenerate proper token
        return btoa(JSON.stringify(tokenData));
    },

    clearTokens: () => {
        // Clear all authentication-related data from localStorage
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        localStorage.removeItem('token_timestamp');
        
        // Clear any other potential auth-related items
        localStorage.removeItem('refresh_token'); // In case any old data exists
        localStorage.removeItem('admin');         // In case any old admin data exists
        
        // Optional: Clear all localStorage if you want complete cleanup
        // localStorage.clear(); // Uncomment if you want to clear everything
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
  