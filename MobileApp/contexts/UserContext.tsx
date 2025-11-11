import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/auth';
import { User } from '../types/auth';

interface UserContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if user is already logged in when app starts
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      console.log('UserContext: Checking authentication status...');

      // Check if user is authenticated (includes token validation)
      const isAuth = await authService.isAuthenticated();

      if (isAuth) {
        console.log('UserContext: User is authenticated, fetching profile...');
        // User is authenticated, get their profile
        const response = await authService.getProfile();
        if (response.success) {
          console.log('UserContext: Profile fetched successfully:', response.data.user.email);
          setUser(response.data.user);
          setIsAuthenticated(true);
        } else {
          console.log('UserContext: Profile fetch failed despite authentication');
          setUser(null);
          setIsAuthenticated(false);
        }
      } else {
        console.log('UserContext: User is not authenticated');
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('UserContext: Auth check failed:', error);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = (userData: User) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const refreshUser = async () => {
    try {
      const response = await authService.getProfile();

      if (response.success) {
        setUser(response.data.user);
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

// Helper hooks for role-based access
export const useIsClient = (): boolean => {
  const { user } = useUser();
  return user?.role === 'client';
};

export const useIsCoach = (): boolean => {
  const { user } = useUser();
  return user?.role === 'coach';
};

export const useIsAdmin = (): boolean => {
  const { user } = useUser();
  return user?.role === 'admin';
};
