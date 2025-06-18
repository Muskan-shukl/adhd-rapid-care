// src/services/api.js
import axiosInstance from './axiosInstance';
import { tokenManager } from './tokenManager'; 

export const handleAuthSuccess = (response, navigate) => {
  tokenManager.setTokens(response.access_token, response.refresh_token);

  const user = response.user || response.admin;
  const userWithRole = { ...user, role: user.role || 'admin' };
  tokenManager.setUser(userWithRole);
  
  console.log('handleAuthSuccess - User data:', userWithRole);
  console.log('handleAuthSuccess - User role:', userWithRole.role);
  
  if (userWithRole.role === 'admin') {
    console.log('Navigating to admin dashboard: /admin/dashboard');
    navigate('/admin/dashboard');
  } else if (userWithRole.role === 'psychiatrist') {
    console.log('Navigating to psychiatrist dashboard: /psy/dashboard');
    navigate('/psy/dashboard');
  } else if (userWithRole.role === 'nurse') {
    console.log('Navigating to nurse dashboard: /nurse/dashboard');
    navigate('/nurse/dashboard');
  } else {
    console.log('Navigating to patient dashboard: /dashboard');
    navigate('/dashboard');
  }
};


// Auth APIs
export const authAPI = {
  register: async (email, password, role = 'patient', timezone = 'UTC') => {
    const res = await axiosInstance.post('/users/signup', { email, password, role, timezone });
    return res.data;
  },

  login: async (email, password) => {
    const res = await axiosInstance.post('/users/login', { email, password });
    return res.data;
  },

  adminLogin: async (email, password) => {
    const res = await axiosInstance.post('/admin/login', { email, password });
    return res.data;
  },

  logout: async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      await axiosInstance.post('/users/logout', { refresh_token: refreshToken });
    }
    tokenManager.clearTokens();
  },

  adminLogout: async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      await axiosInstance.post('/admin/logout', { refresh_token: refreshToken });
    }
    tokenManager.clearTokens();
  },
};

// Patient APIs
export const patientAPI = {
  createProfile: (profileData) => axiosInstance.post('/patients/profile', profileData).then(res => res.data),

};


