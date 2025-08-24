import axios from 'axios';

// Base API configuration
const API_BASE_URL = 'http://localhost:3300';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // For cookie-based auth
});

// Types
export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'HEALTHCARE_PROFESSIONAL' | 'FACILITY_ADMIN';
  isActive: boolean;
}

export interface HealthcareProfessional {
  id: number;
  userId: number;
  user?: User;
  professionalType: string;
  licenseNumber?: string;
  licenseExpiry?: string;
  yearsExperience: number;
  hourlyRate?: number;
  bio?: string;
  isVerified: boolean;
  latitude?: number;
  longitude?: number;
  radius: number;
  averageRating: number;
  reviewCount: number;
}

export interface Facility {
  id: number;
  name: string;
  facilityType: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  description?: string;
  isActive: boolean;
}

export interface Shift {
  id: number;
  facility: Facility;
  title: string;
  description?: string;
  professionalType: string;
  startTime: string;
  endTime: string;
  hourlyRate: number | string;
  totalHours: number | string;
  requirements?: string;
  isUrgent: boolean;
  status: 'OPEN' | 'FILLED' | 'COMPLETED' | 'CANCELLED';
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  data?: any;
}

// API Service
export const healthcareAPI = {
  // Authentication
  login: async (email: string, password: string) => {
    const response = await api.post('/api/v1/auth/login', { email, password });
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/api/v1/auth/logout');
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get('/api/v1/auth/me');
    return response.data as User;
  },

  // Users
  createUser: async (userData: Partial<User> & { password: string }) => {
    const response = await api.post('/api/v1/users/user', userData);
    return response.data;
  },

  // Healthcare Professionals
  searchProfessionals: async (params: any = {}) => {
    const response = await api.get('/api/v1/healthcare-professionals/search', { params });
    return response.data;
  },

  getMyProfile: async (): Promise<HealthcareProfessional> => {
    const response = await api.get('/api/v1/healthcare-professionals/my-profile');
    return response.data as HealthcareProfessional;
  },

  createProfile: async (profileData: Partial<HealthcareProfessional>) => {
    const response = await api.post('/api/v1/healthcare-professionals', profileData);
    return response.data;
  },

  updateProfile: async (profileData: Partial<HealthcareProfessional>) => {
    const response = await api.put('/api/v1/healthcare-professionals/profile/me', profileData);
    return response.data;
  },

  // Facilities
  searchFacilities: async (params: any = {}) => {
    const response = await api.get('/api/v1/facilities/search', { params });
    return response.data;
  },

  // Shifts
  searchShifts: async (params: any = {}): Promise<{data: Shift[], pagination: any}> => {
    const response = await api.get('/api/v1/shifts/search', { params });
    return response.data as {data: Shift[], pagination: any};
  },

  getShiftById: async (id: number): Promise<Shift> => {
    const response = await api.get(`/api/v1/shifts/${id}`);
    return response.data as Shift;
  },

  applyToShift: async (shiftId: number, message: string) => {
    const response = await api.post(`/api/v1/shifts/${shiftId}/apply`, { message });
    return response.data;
  },

  getMyApplications: async () => {
    const response = await api.get('/api/v1/shift-applications/my-applications');
    return response.data;
  },

  // Notifications
  getNotifications: async (page = 1, limit = 20) => {
    const response = await api.get('/api/v1/notifications', {
      params: { page, limit }
    });
    return response.data;
  },

  markNotificationsAsRead: async (notificationIds: number[]) => {
    const response = await api.put('/api/v1/notifications/mark-read', { notificationIds });
    return response.data;
  },

  markAllNotificationsAsRead: async () => {
    const response = await api.put('/api/v1/notifications/mark-all-read');
    return response.data;
  },
};

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default api;