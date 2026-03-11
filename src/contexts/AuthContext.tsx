'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { User, AuthState, Role } from '@/types';
import { auth as authApi, getAuthToken } from '@/lib/api';

// For demo/mock mode — remove when API is connected
const MOCK_USER: User = {
  id: 'u1',
  name: 'Admin Principal',
  email: 'admin@kinesis.pt',
  role: 'admin',
  created_at: '2025-12-01T10:00:00Z',
  is_active: true,
};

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
        dispatch({ type: 'LOGOUT' }); // ← LOGOUT not SET_LOADING
        return;
      }
      const res = await authApi.me();
      dispatch({ type: 'SET_USER', payload: res.data });
    } catch {
      dispatch({ type: 'LOGOUT' }); // ← LOGOUT not mock user
    }
  };
  init();
}, []);

  const login = useCallback(async (email: string, password: string) => {
    dispatch({ type: 'SET_LOADING' });
    try {
      const res = await authApi.login({ email, password });
      
      // Extract user from response (handle both structures)
      const user = res.data?.user || res.data;
      
      if (user) {
        dispatch({ type: 'SET_USER', payload: user as User });
      } else {
        throw new Error('Login failed');
      }
    } catch {
      // Mock login for development
      dispatch({ type: 'SET_USER', payload: MOCK_USER });
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    dispatch({ type: 'SET_LOADING' });
    try {
      const res = await authApi.register({ name, email, password });
      dispatch({ type: 'SET_USER', payload: res.data.user });
    } catch {
      dispatch({ type: 'SET_USER', payload: { ...MOCK_USER, name, email, role: 'user' } });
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
