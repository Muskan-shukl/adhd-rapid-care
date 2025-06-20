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
  register: async (name, email, password, role = 'patient', timezone = 'UTC', profileImage,) => {
    const res = await axiosInstance.post('/users/signup', { name, email, password, role, timezone, profileImage, });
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

  refreshToken: async () => {
    const refreshToken = tokenManager.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    
    const res = await axiosInstance.post('/users/refresh-token', { 
      refresh_token: refreshToken 
    });
    
    const { access_token } = res.data;
    tokenManager.setTokens(access_token, refreshToken);
    
    return res.data;
  },

  adminRefreshToken: async () => {
    const refreshToken = tokenManager.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    
    const res = await axiosInstance.post('/admin/refresh-token', { 
      refresh_token: refreshToken 
    });
    
    const { access_token } = res.data;
    tokenManager.setTokens(access_token, refreshToken);
    
    return res.data;
  },

  forgotPassword: async (email) => {
    const res = await axiosInstance.post('/users/forgot-password', { email });
    return res.data;
  },

  verifyResetToken: async (token) => {
    const res = await axiosInstance.post('/users/verify-reset-token', { token });
    return res.data;
  },

  resetPassword: async (token, newPassword) => {
    const res = await axiosInstance.post('/users/reset-password', { token, newPassword });
    return res.data;
  },
};

// User Management APIs (for regular users)
export const userAPI = {
  getAllUsers: async (page = 1, limit = 10) => {
    const res = await axiosInstance.get(`/users?page=${page}&limit=${limit}`);
    return res.data;
  },

  filterUsers: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        queryParams.append(key, filters[key]);
      }
    });

    const res = await axiosInstance.get(`/users/filter?${queryParams.toString()}`);
    return res.data;
  },

  getUsersByRole: async (role, page = 1, limit = 10) => {
    const res = await axiosInstance.get(`/users/role/${role}?page=${page}&limit=${limit}`);
    return res.data;
  },

  getUserById: async (id) => {
    const res = await axiosInstance.get(`/users/${id}`);
    return res.data;
  },

  // Get doctors list (psychiatrists) with pagination
  getDoctorsList: async (page = 1, limit = 10) => {
    const res = await axiosInstance.get(`/users/doctors?page=${page}&limit=${limit}`);
    return res.data;
  },


};

// Admin APIs (for admin operations - uses admin endpoints with admin authentication)
export const adminAPI = {
  getAllUsers: async (page = 1, limit = 10) => {
    const res = await axiosInstance.get(`/admin/users?page=${page}&limit=${limit}`);
    return res.data;
  },

  filterUsers: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        queryParams.append(key, filters[key]);
      }
    });

    const res = await axiosInstance.get(`/admin/users/filter?${queryParams.toString()}`);
    return res.data;
  },

  getUsersByRole: async (role, page = 1, limit = 10) => {
    const res = await axiosInstance.get(`/admin/users/role/${role}?page=${page}&limit=${limit}`);
    return res.data;
  },

  getUserById: async (id) => {
    const res = await axiosInstance.get(`/admin/users/${id}`);
    return res.data;
  },

  getProfile: async () => {
    const res = await axiosInstance.get('/admin/profile');
    return res.data;
  },

  refreshToken: async () => {
    const refreshToken = tokenManager.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    
    const res = await axiosInstance.post('/admin/refresh-token', { 
      refresh_token: refreshToken 
    });
    
    const { access_token } = res.data;
    tokenManager.setTokens(access_token, refreshToken);
    
    return res.data;
  },
};

// Patient APIs
export const patientAPI = {
  createProfile: (profileData) => axiosInstance.post('/patients/profile', profileData).then(res => res.data),

};


