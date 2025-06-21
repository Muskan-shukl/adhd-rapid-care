import { tokenManager } from './tokenManager';
import axiosInstance from './axiosInstance';

class TokenRefreshManager {
  constructor() {
    this.isRefreshing = false;
    this.refreshPromise = null;
    this.refreshInterval = null;
    this.init();
  }

  init() {
    // Start background token refresh check
    this.startBackgroundRefresh();
    
    // Listen for token changes
    this.setupTokenListener();
  }

  startBackgroundRefresh() {
    // Check every minute if token needs refresh
    this.refreshInterval = setInterval(() => {
      this.checkAndRefreshToken();
    }, 60 * 1000); // 1 minute
  }

  async checkAndRefreshToken() {
    if (!tokenManager.isAuthenticated()) {
      return;
    }

    const tokenExp = tokenManager.getTokenExpiration();
    if (!tokenExp) return;

    const now = Date.now();
    const timeUntilExpiry = tokenExp - now;
    const fiveMinutes = 5 * 60 * 1000;

    // Refresh if token expires in less than 5 minutes
    if (timeUntilExpiry < fiveMinutes && timeUntilExpiry > 0) {
      await this.refreshTokenSilently();
    }
  }

  async refreshTokenSilently() {
    if (this.isRefreshing) {
      return this.refreshPromise;
    }

    this.isRefreshing = true;
    this.refreshPromise = this.performRefresh();

    try {
      await this.refreshPromise;
    } catch (error) {
      // If refresh fails, redirect to login
      tokenManager.clearTokens();
      window.location.href = '/';
    } finally {
      this.isRefreshing = false;
      this.refreshPromise = null;
    }
  }

  async performRefresh() {
    const refreshToken = tokenManager.generateRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch(`${process.env.REACT_APP_API_BASE_URL || 'https://adhdrapidcare-be.algofolks.com/api'}/users/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refresh_token: refreshToken
      })
    });

    if (!response.ok) {
      throw new Error('Token refresh failed');
    }

    const data = await response.json();
    const { access_token } = data;
    
    // Update stored access token (don't store refresh token)
    tokenManager.setTokens(access_token);
    
    return data;
  }

  setupTokenListener() {
    // Listen for storage changes (for multiple tabs)
    window.addEventListener('storage', (e) => {
      if (e.key === 'access_token' && !e.newValue) {
        // Token was cleared (logout), stop refresh
        this.stopBackgroundRefresh();
      } else if (e.key === 'access_token' && e.newValue) {
        // Token was set (login), start refresh
        this.startBackgroundRefresh();
      }
    });
    
    // Also listen for direct localStorage clearing
    const originalClear = localStorage.clear;
    localStorage.clear = () => {
      this.stopBackgroundRefresh();
      originalClear.call(localStorage);
    };
  }

  stopBackgroundRefresh() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
  }

  destroy() {
    this.stopBackgroundRefresh();
    window.removeEventListener('storage', this.setupTokenListener);
  }
}

// Create and export a singleton instance
export const tokenRefreshManager = new TokenRefreshManager(); 