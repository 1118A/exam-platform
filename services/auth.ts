import { api, isMockMode } from './api';
import { User, AuthResponse } from '../types';

export const authService = {
  login: async (email: string, password?: string): Promise<AuthResponse> => {
    if (isMockMode()) {
      // Simulate network latency
      await new Promise((resolve) => setTimeout(resolve, 800));
      
      const mockUsers = JSON.parse(localStorage.getItem('mock_users') || '[]');
      let user = mockUsers.find((u: User) => u.email === email);
      
      if (!user) {
        // Create dynamic user for testing if they don't exist
        const name = email.split('@')[0];
        user = {
          id: `u-${Date.now()}`,
          name: name.charAt(0).toUpperCase() + name.slice(1),
          email,
          role: email.includes('admin') ? 'admin' : 'student',
          avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`,
        };
        mockUsers.push(user);
        localStorage.setItem('mock_users', JSON.stringify(mockUsers));
      }

      localStorage.setItem('token', 'mock-jwt-token');
      localStorage.setItem('user', JSON.stringify(user));
      return { token: 'mock-jwt-token', user };
    }

    const response = await api.post<AuthResponse>('/auth/login', { email, password });
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    return response.data;
  },

  register: async (name: string, email: string, password?: string): Promise<AuthResponse> => {
    if (isMockMode()) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const mockUsers = JSON.parse(localStorage.getItem('mock_users') || '[]');
      
      const exists = mockUsers.find((u: User) => u.email === email);
      if (exists) {
        throw new Error('User already exists');
      }

      const user: User = {
        id: `u-${Date.now()}`,
        name,
        email,
        role: email.includes('admin') ? 'admin' : 'student',
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`,
      };
      
      mockUsers.push(user);
      localStorage.setItem('mock_users', JSON.stringify(mockUsers));
      localStorage.setItem('token', 'mock-jwt-token');
      localStorage.setItem('user', JSON.stringify(user));
      
      return { token: 'mock-jwt-token', user };
    }

    const response = await api.post<AuthResponse>('/auth/register', { name, email, password });
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    return response.data;
  },

  logout: async (): Promise<void> => {
    if (isMockMode()) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return;
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: async (): Promise<User | null> => {
    if (isMockMode()) {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    }

    try {
      const response = await api.get<User>('/auth/me');
      return response.data;
    } catch {
      return null;
    }
  },
};
