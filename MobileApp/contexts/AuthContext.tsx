import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { authService } from '../services/auth';
import socketService from '../services/socket';
import { User } from '../types/auth';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    socketService.connect();
    return () => socketService.disconnect();
  }, [user?.id]);

  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      console.log('AuthContext: Checking authentication...');
      
      const isAuth = await authService.isAuthenticated();
      
      if (isAuth) {
        const response = await authService.getProfile();
        if (response.success) {
          console.log('AuthContext: User authenticated:', response.data.user.email);
          setUser(response.data.user);
          setIsAuthenticated(true);
        } else {
          console.log('AuthContext: Profile fetch failed');
          setUser(null);
          setIsAuthenticated(false);
        }
      } else {
        console.log('AuthContext: User not authenticated');
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('AuthContext: Auth check failed:', error);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = (userData: User) => {
    console.log('AuthContext: User logged in:', userData.email);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...userData });
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      console.log('AuthContext: User logged out');
      setUser(null);
      setIsAuthenticated(false);
      // Use replace to prevent going back to authenticated screens
      router.replace('/login');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
