// src/api/auth.api.ts
import axiosInstance from './axios';
import { toast } from 'react-hot-toast';

// Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  confirmPassword?: string;
}

export interface LoginResponse {
  user: UserDTO;
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  message: string;
  timestamp: string;
}

export interface UserDTO {
  id: number;
  username: string;
  email: string;
  role: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  profile_image?: string;
  is_active?: boolean;
  is_verified?: boolean;
  wallet_balance?: number;
  total_documents?: number;
  total_purchases?: number;
  total_sales?: number;
  created_at: string;
  updated_at?: string;
}

export interface ApiResponse {
  success: boolean;
  message: string;
  data?: any;
  errors?: Record<string, string>;
  status_code?: number;
  timestamp: string;
  path?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

// JWT token key from environment
const JWT_TOKEN_KEY = import.meta.env.VITE_JWT_TOKEN_KEY || 'access_token';

export const authApi = {
  // Traditional login
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    try {
      const response = await axiosInstance.post<LoginResponse>('/auth/login', credentials);
      
      // Store token
      if (response.data.access_token) {
        localStorage.setItem(JWT_TOKEN_KEY, response.data.access_token);
      }
      
      // Store user data
      if (response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      // Store refresh token if available
      if (response.data.refresh_token) {
        localStorage.setItem('refresh_token', response.data.refresh_token);
      }
      
      toast.success(response.data.message || 'Login successful!');
      
      return response.data;
    } catch (error: any) {
      console.error('Login failed:', error);
      
      // Provide user-friendly error messages
      let errorMessage = 'Login failed';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
      throw error;
    }
  },

  // Traditional registration
  register: async (userData: RegisterRequest): Promise<ApiResponse> => {
    try {
      // Remove confirmPassword if present (backend doesn't need it)
      const { confirmPassword, ...registrationData } = userData;
      
      const response = await axiosInstance.post<ApiResponse>('/auth/register', registrationData);
      
      toast.success(response.data.message || 'Registration successful!');
      
      return response.data;
    } catch (error: any) {
      console.error('Registration failed:', error);
      
      // Handle validation errors
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const firstError = Object.values(errors)[0];
        toast.error(Array.isArray(firstError) ? firstError[0] : firstError);
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Registration failed. Please try again.');
      }
      
      throw error;
    }
  },

  // Get current user profile
  getCurrentUser: async (): Promise<UserDTO> => {
    try {
      const response = await axiosInstance.get<UserDTO>('/auth/me');
      
      // Update stored user data
      localStorage.setItem('user', JSON.stringify(response.data));
      
      return response.data;
    } catch (error: any) {
      console.error('Failed to get user profile:', error);
      
      // Check if token exists but is invalid
      if (error.response?.status === 401) {
        localStorage.removeItem(JWT_TOKEN_KEY);
        localStorage.removeItem('user');
      }
      
      throw error;
    }
  },

  // Refresh access token
  refreshToken: async (): Promise<LoginResponse> => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }
      
      const response = await axiosInstance.post<LoginResponse>('/auth/refresh-token', null, {
        params: { refreshToken }
      });
      
      // Store new tokens
      if (response.data.access_token) {
        localStorage.setItem(JWT_TOKEN_KEY, response.data.access_token);
      }
      if (response.data.refresh_token) {
        localStorage.setItem('refresh_token', response.data.refresh_token);
      }
      
      return response.data;
    } catch (error: any) {
      console.error('Token refresh failed:', error);
      
      // Clear tokens on refresh failure
      localStorage.removeItem(JWT_TOKEN_KEY);
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      
      throw error;
    }
  },

  // Logout
  logout: async (): Promise<ApiResponse> => {
    try {
      const response = await axiosInstance.post<ApiResponse>('/auth/logout');
      return response.data;
    } catch (error: any) {
      console.warn('Logout API call failed:', error);
      // Continue with client-side cleanup even if API call fails
    } finally {
      // Always clear local storage
      localStorage.removeItem(JWT_TOKEN_KEY);
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      
      console.log('User logged out');
    }
    
    return {
      success: true,
      message: 'Logout successful',
      timestamp: new Date().toISOString()
    };
  },

  // Forgot password
  forgotPassword: async (data: ForgotPasswordRequest): Promise<ApiResponse> => {
    try {
      const response = await axiosInstance.post<ApiResponse>('/auth/forgot-password', data);
      toast.success(response.data.message || 'Password reset instructions sent to your email.');
      return response.data;
    } catch (error: any) {
      console.error('Forgot password failed:', error);
      
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to send password reset instructions.');
      }
      
      throw error;
    }
  },

  // Reset password
  resetPassword: async (data: ResetPasswordRequest): Promise<ApiResponse> => {
    try {
      const response = await axiosInstance.post<ApiResponse>('/auth/reset-password', data);
      toast.success(response.data.message || 'Password reset successful!');
      return response.data;
    } catch (error: any) {
      console.error('Reset password failed:', error);
      
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const firstError = Object.values(errors)[0];
        toast.error(Array.isArray(firstError) ? firstError[0] : firstError);
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to reset password.');
      }
      
      throw error;
    }
  },

  // Update user profile
  updateProfile: async (data: Partial<UserDTO>): Promise<UserDTO> => {
    try {
      const response = await axiosInstance.put<UserDTO>('/auth/profile', data);
      
      // Update stored user data
      localStorage.setItem('user', JSON.stringify(response.data));
      
      toast.success('Profile updated successfully!');
      
      return response.data;
    } catch (error: any) {
      console.error('Update profile failed:', error);
      
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to update profile.');
      }
      
      throw error;
    }
  },

  // Check if username is available
  checkUsernameAvailability: async (username: string): Promise<boolean> => {
    try {
      const response = await axiosInstance.get<ApiResponse>(`/auth/check-username/${username}`);
      return response.data.success;
    } catch (error: any) {
      console.error('Check username failed:', error);
      return false;
    }
  },

  // Check if email is available
  checkEmailAvailability: async (email: string): Promise<boolean> => {
    try {
      const response = await axiosInstance.get<ApiResponse>(`/auth/check-email/${email}`);
      return response.data.success;
    } catch (error: any) {
      console.error('Check email failed:', error);
      return false;
    }
  },

  // Verify email
  verifyEmail: async (token: string): Promise<ApiResponse> => {
    try {
      const response = await axiosInstance.post<ApiResponse>('/auth/verify-email', { token });
      toast.success(response.data.message || 'Email verified successfully!');
      return response.data;
    } catch (error: any) {
      console.error('Verify email failed:', error);
      
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to verify email.');
      }
      
      throw error;
    }
  },

  // Resend verification email
  resendVerificationEmail: async (email: string): Promise<ApiResponse> => {
    try {
      const response = await axiosInstance.post<ApiResponse>('/auth/resend-verification', { email });
      toast.success(response.data.message || 'Verification email sent!');
      return response.data;
    } catch (error: any) {
      console.error('Resend verification failed:', error);
      
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to resend verification email.');
      }
      
      throw error;
    }
  },
};

// Token refresh scheduler
export const setupTokenRefresh = () => {
  const refreshInterval = parseInt(import.meta.env.VITE_TOKEN_REFRESH_INTERVAL || '300000'); // 5 minutes
  
  const refreshIfNeeded = async () => {
    const token = localStorage.getItem(JWT_TOKEN_KEY);
    
    if (token) {
      try {
        // You could decode the token to check expiration
        // For now, we'll refresh periodically
        await authApi.refreshToken();
        console.log('Token refreshed successfully');
      } catch (error) {
        console.error('Automatic token refresh failed:', error);
      }
    }
  };
  
  // Refresh token periodically
  const intervalId = setInterval(refreshIfNeeded, refreshInterval);
  
  // Cleanup function
  return () => clearInterval(intervalId);
};

// Check authentication status
export const isAuthenticated = (): boolean => {
  const token = localStorage.getItem(JWT_TOKEN_KEY);
  const user = localStorage.getItem('user');
  
  return !!(token && user);
};

// Get current user from storage
export const getCurrentUserFromStorage = (): UserDTO | null => {
  try {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      return JSON.parse(userStr);
    }
  } catch (error) {
    console.error('Failed to parse user from storage:', error);
  }
  return null;
};

// Clear all auth data
export const clearAuthData = (): void => {
  localStorage.removeItem(JWT_TOKEN_KEY);
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
};

export default authApi;