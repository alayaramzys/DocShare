import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserDTO } from '../api/auth.api';

interface AuthState {
  user: UserDTO | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  setUser: (user: UserDTO | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  initAuth: () => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user) => {
        if (user) {
          // Update localStorage manually for immediate access by other tabs
          localStorage.setItem('user', JSON.stringify(user));
          localStorage.setItem('access_token', localStorage.getItem('access_token') || '');
        }
        set({ user, isAuthenticated: !!user });
      },

      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      logout: () => {
        // Clear all auth-related localStorage
        localStorage.removeItem('user');
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        
        set({ 
          user: null, 
          isAuthenticated: false,
          isLoading: false 
        });
      },

      initAuth: () => {
        set({ isLoading: true });
        
        const userStr = localStorage.getItem('user');
        const token = localStorage.getItem('access_token');
        
        if (userStr && token) {
          try {
            const user = JSON.parse(userStr) as UserDTO;
            set({ 
              user, 
              isAuthenticated: true,
              isLoading: false 
            });
          } catch (error) {
            console.error('Failed to parse stored user:', error);
            get().logout();
          }
        } else {
          set({ isLoading: false });
        }
      },

      clearUser: () => {
        set({ 
          user: null, 
          isAuthenticated: false,
          isLoading: false 
        });
      },
    }),
    {
      name: 'auth-storage', // name for localStorage key
      partialize: (state) => ({
        // Only persist user data, not loading state
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Helper function to update user data in store
export const updateUserInStore = (updates: Partial<UserDTO>) => {
  const state = useAuthStore.getState();
  if (state.user) {
    const updatedUser = { ...state.user, ...updates };
    state.setUser(updatedUser);
  }
};

// Helper function to check if user is admin
export const isUserAdmin = (): boolean => {
  const user = useAuthStore.getState().user;
  return user?.role === 'ADMIN';
};

// Helper function to get user ID
export const getUserId = (): number | null => {
  const user = useAuthStore.getState().user;
  return user?.id || null;
};

// Helper function to get user display name
export const getUserDisplayName = (): string => {
  const user = useAuthStore.getState().user;
  if (!user) return 'Guest';
  
  if (user.first_name && user.last_name) {
    return `${user.first_name} ${user.last_name}`;
  }
  
  return user.username || user.email?.split('@')[0] || 'User';
};