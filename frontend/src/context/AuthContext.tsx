import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthUser, RoleType } from '../types';
import { authApi } from '../api/api';

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (roles: RoleType[]) => boolean;
  isMember: boolean;
  isStaff: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('lms_user');
    const token = localStorage.getItem('lms_access_token');
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('lms_user');
        localStorage.removeItem('lms_access_token');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const authData = await authApi.login(email, password);
    localStorage.setItem('lms_access_token', authData.accessToken);
    localStorage.setItem('lms_refresh_token', authData.refreshToken);
    localStorage.setItem('lms_user', JSON.stringify(authData));
    setUser(authData);
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('lms_refresh_token') || undefined;
    try {
      await authApi.logout(refreshToken);
    } catch (e) {
      // Ignore network errors during logout
    } finally {
      localStorage.removeItem('lms_access_token');
      localStorage.removeItem('lms_refresh_token');
      localStorage.removeItem('lms_user');
      setUser(null);
      window.location.href = '/login';
    }
  };

  const hasRole = (roles: RoleType[]) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const isMember = user?.role === 'MEMBER';
  const isStaff = user?.role === 'LIBRARIAN' || user?.role === 'ASSISTANT_LIBRARIAN' || user?.role === 'SUPER_ADMIN';
  const isAdmin = user?.role === 'SUPER_ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        hasRole,
        isMember,
        isStaff,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
