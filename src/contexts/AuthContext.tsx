'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { User, AuthState, Role } from '@/types';
import { auth as authApi, getAuthToken } from '@/lib/api';

// Backend user response interface
interface BackendUser {
  id: string;
  email: string;
  name?: string;
  role?: string;
  created_at?: string;
}

type AuthAction =
  | { type: 'SET_LOADING' }
  | { type: 'SET_USER'; payload: User }
  | { type: 'LOGOUT' };

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: true };
    case 'SET_USER':
      return { user: action.payload, isAuthenticated: true, isLoading: false };
    case 'LOGOUT':
      return { user: null, isAuthenticated: false, isLoading: false };
    default:
      return state;
  }
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const init = async () => {
      try {
        const token = getAuthToken();
        if (!token) {
          dispatch({ type: 'LOGOUT' });
          return;
        }
        const res = await authApi.me();
        
        console.log('me() full response:', JSON.stringify(res, null, 2));
        
        // Backend returns: { user: { id, email, name, role } }
        // res is typed as ApiResponse<User> but actual response has { user: ... }
        const response = res as unknown as { user?: BackendUser };
        const userData = response.user;
        
        console.log('me() extracted user:', userData);
        console.log('me() user.id:', userData?.id);
        console.log('me() user.role:', userData?.role);
        
        if (!userData?.id) {
          console.error('me() failed - no user id found');
          dispatch({ type: 'LOGOUT' });
          return;
        }
        
        const mappedUser: User = {
          id: userData.id,
          name: userData.name || userData.email,
          email: userData.email,
          role: (userData.role as Role) || 'user',
          created_at: userData.created_at || new Date().toISOString(),
          is_active: true,
        };
        
        console.log('me() mapped user:', mappedUser);
        dispatch({ type: 'SET_USER', payload: mappedUser });
      } catch (e) {
        console.error('me() failed:', e);
        dispatch({ type: 'LOGOUT' });
      }
    };
    init();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    dispatch({ type: 'SET_LOADING' });
    try {
      const res = await authApi.login({ email, password });
      
      console.log('Login response:', res);
      
      // Handle response from Next.js API route
      // res is the raw response: { user, session, message }
      const userData = (res.user || res.data?.user) as BackendUser;
      
      if (userData) {
        // Map backend user to our app user
        const mappedUser: User = {
          id: userData.id,
          name: userData.name || userData.email,
          email: userData.email,
          role: (userData.role as Role) || 'user',
          created_at: userData.created_at || new Date().toISOString(),
          is_active: true,
        };
        dispatch({ type: 'SET_USER', payload: mappedUser });
      } else {
        throw new Error('Login failed - no user data');
      }
    } catch (error) {
      console.error('Login error:', error);
      // Don't use mock user on error - let the error propagate
      dispatch({ type: 'LOGOUT' });
      throw error;
    }
  }, []);

    const register = useCallback(async (name: string, email: string, password: string) => {
    dispatch({ type: 'SET_LOADING' });
    try {
      const res = await authApi.register({ name, email, password });
      
      console.log('Register response:', res); // Debug log
      
      // Handle response from API - backend returns { user, message }
      // res is raw response (not wrapped in data)
      const userData = (res.user || res.data?.user) as BackendUser | undefined;
      
      if (!userData || !userData.id) {
        console.error('Invalid registration response:', res);
        throw new Error('Registration failed - invalid user data from server');
      }
      
      const mappedUser: User = {
        id: userData.id,
        name: userData.name || userData.email,
        email: userData.email,
        role: (userData.role as Role) || 'user',
        created_at: userData.created_at || new Date().toISOString(),
        is_active: true,
      };
      
      dispatch({ type: 'SET_USER', payload: mappedUser });
    } catch (error) {
      console.error('Registration error:', error);
      dispatch({ type: 'LOGOUT' });
      throw error;
    }
  }, []);
  
  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    dispatch({ type: 'LOGOUT' });
  }, []);

  const hasRole = useCallback(
    (...roles: Role[]) => {
      if (!state.user) return false;
      return roles.includes(state.user.role);
    },
    [state.user]
  );

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
}
