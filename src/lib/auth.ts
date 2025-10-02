'use client';

import { User } from '@/types';

export const login = (email: string, password: string): User => {
  const userData: User = {
    id: Date.now(),
    email,
    name: email.split('@')[0],
  };
  localStorage.setItem('umkm_user', JSON.stringify(userData));
  return userData;
};

export const register = (email: string, password: string, name: string): User => {
  const userData: User = {
    id: Date.now(),
    email,
    name,
  };
  localStorage.setItem('umkm_user', JSON.stringify(userData));
  return userData;
};

export const logout = (): void => {
  localStorage.removeItem('umkm_user');
};

export const getCurrentUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  const saved = localStorage.getItem('umkm_user');
  return saved ? JSON.parse(saved) : null;
};