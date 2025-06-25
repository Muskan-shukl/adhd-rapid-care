// src/services/api.js
import axiosInstance from './axiosInstance';
import { tokenManager } from './tokenManager'; 

export const handleAuthSuccess = (response, navigate) => {
  tokenManager.setTokens(response.access_token, response.refresh_token);

  const user = response.user || response.admin;
  const userWithRole = { ...user, role: user.role || 'admin' };
  tokenManager.setUser(userWithRole);
  
  // Check for pending booking after login
  const pendingBooking = sessionStorage.getItem('pendingBooking');
  if (pendingBooking) {
    const bookingData = JSON.parse(pendingBooking);
    sessionStorage.removeItem('pendingBooking');
    navigate('/payment', { state: bookingData });
    return;
  }

  if (userWithRole.role === 'admin') {
    navigate('/admin/dashboard');
  } else if (userWithRole.role === 'psychiatrist') {
    navigate('/psy/dashboard');
  } else if (userWithRole.role === 'nurse') {
    navigate('/nurse/dashboard');
  } else {
    navigate("/dashboard");
  }
};

// Handle logout and redirect
export const handleLogout = async () => {
  await authAPI.logout();
};


// Auth APIs
export const authAPI = {
  register: async (name, email, password, role = 'patient', timezone = 'UTC', profileImage, ) => {
    const res = await axiosInstance.post('/users/signup', { name, email, password, role, timezone, profileImage, });
    return res.data;
  },

  login: async (email, password) => {
    const res = await axiosInstance.post('/users/login', { email, password });
    return res.data;
  },

  googleAuth: async (credential) => {
    const res = await axiosInstance.post('/users/google-auth', { credential });
    return res.data;
  },

  logout: async () => {
    try {
      // Call logout endpoint
      await axiosInstance.post('/users/logout', {});
    } catch (error) {
      // Even if logout API fails, still clear local data
      console.error('Logout API error:', error);
    } finally {
      // Always clear all localStorage data
      tokenManager.clearTokens();
      
      // Redirect to login page
      window.location.href = '/';
    }
  },

  refreshToken: async () => {
    const refreshToken = tokenManager.generateRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    
    const res = await axiosInstance.post('/users/refresh-token', {
      refresh_token: refreshToken
    });
    
    const { access_token } = res.data;
    tokenManager.setTokens(access_token);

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
  // Get individual doctor details by ID
  getDoctorById: async (id) => {
    const res = await axiosInstance.get(`/users/doctors/${id}`);
    return res.data;
  },
};

// Admin APIs (for admin operations - now uses user endpoints since admin is in user table)
export const adminAPI = {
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

  getProfile: async () => {
    // For admin profile, we can get current user info from token
    const user = tokenManager.getUser();
    return { user };
  },
};

// Patient APIs
export const patientAPI = {
  createProfile: (profileData) => axiosInstance.post('/patients/profile', profileData).then(res => res.data),

};


export const paymentAPI = {
  createCheckoutSession: async ({ type, patientId, successUrl, cancelUrl }) => {
    const res = await axiosInstance.post('/payments/create-checkout-session', {
      type,
      patientId,
      successUrl,
      cancelUrl
    });
    return res.data;
  },
};

// Availability APIs
export const availabilityAPI = {
  getAvailableSlots: async (doctorId, date) => {
    const res = await axiosInstance.get(
      `/availability/slots?doctorId=${doctorId}&date=${date}`
    );
    return res.data;
  },
};

export const sessionAPI = {
  getAdminSessions: async () => {
    const res = await axiosInstance.get("/admin/sessions");
    return res.data;
  },
};
