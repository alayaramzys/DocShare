import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import authApi, { UserDTO, LoginRequest, RegisterRequest, isAuthenticated as checkAuth, getCurrentUserFromStorage, clearAuthData } from '../api/auth.api';
import { useAuthStore } from '../store/auth.store';
import { toast } from 'react-hot-toast';

interface AuthContextType {
  // Authentication state
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  user: UserDTO | null;
  
  // Authentication methods
  login: (credentials: LoginRequest) => Promise<void>;
  register: (userData: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  
  // Utility methods
  checkPermission: (requiredRole?: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user: storeUser, isAuthenticated: storeIsAuthenticated, setUser, clearUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUserState] = useState<UserDTO | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Initialize authentication
  const initAuth = async () => {
    if (authChecked) return;
    
    setIsLoading(true);
    
    try {
      // Check if we have a token
      const hasToken = checkAuth();
      
      if (hasToken) {
        // Try to get user from backend
        try {
          const userData = await authApi.getCurrentUser();
          setUserState(userData);
          setUser(userData);
        } catch (error) {
          console.warn('Failed to fetch user from backend, using stored data');
          // Fallback to stored user data
          const storedUser = getCurrentUserFromStorage();
          if (storedUser) {
            setUserState(storedUser);
            setUser(storedUser);
          } else {
            // Clear invalid auth data
            clearAuthData();
            clearUser();
          }
        }
      } else {
        clearUser();
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      clearAuthData();
      clearUser();
    } finally {
      setIsLoading(false);
      setAuthChecked(true);
    }
  };

  // Login function
  const login = async (credentials: LoginRequest) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(credentials);
      if (response.user) {
        setUserState(response.user);
        setUser(response.user);
        toast.success('Login successful!');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Register function
  const register = async (userData: RegisterRequest) => {
    setIsLoading(true);
    try {
      await authApi.register(userData);
      toast.success('Registration successful! You can now login.');
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    setIsLoading(true);
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAuthData();
      setUserState(null);
      clearUser();
      setIsLoading(false);
      toast.success('Logged out successfully');
    }
  };

  // Refresh user data
  const refreshUser = async () => {
    try {
      if (checkAuth()) {
        const userData = await authApi.getCurrentUser();
        setUserState(userData);
        setUser(userData);
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  // Check user permissions
  const checkPermission = (requiredRole?: string): boolean => {
    if (!user) return false;
    if (!requiredRole) return true;
    
    // Check if user has required role
    if (requiredRole === 'ADMIN') {
      return user.role === 'ADMIN';
    }
    
    return true; // For other roles, adjust as needed
      
  };

  // Effect to initialize auth on mount
  useEffect(() => {
    initAuth();
  }, []);

  // Setup token refresh interval
  useEffect(() => {
    if (checkAuth()) {
      // Refresh token every 4 minutes (token expires in 5)
      const refreshInterval = setInterval(async () => {
        try {
          await authApi.refreshToken();
          console.log('Token refreshed automatically');
        } catch (error) {
          console.warn('Auto token refresh failed:', error);
        }
      }, 4 * 60 * 1000); // 4 minutes

      return () => clearInterval(refreshInterval);
    }
  }, [checkAuth()]);

  const isAuthenticated = checkAuth() && !!user;
  const isAdmin = user?.role === 'ADMIN';

  const contextValue: AuthContextType = {
    isAuthenticated,
    isAdmin,
    isLoading,
    user,
    login,
    register,
    logout,
    refreshUser,
    checkPermission,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}