'use client';

import { Microsite } from '@/types';

export const getMicrosites = (userId: number): Microsite[] => {
  if (typeof window === 'undefined') return [];
  const saved = localStorage.getItem(`microsites_${userId}`);
  return saved ? JSON.parse(saved) : [];
};

export const saveMicrosite = (userId: number, data: Omit<Microsite, 'id' | 'userId' | 'createdAt'>): Microsite => {
  const microsites = getMicrosites(userId);
  const newMicrosite: Microsite = {
    id: Date.now().toString(),
    userId,
    createdAt: new Date().toISOString(),
    ...data,
  };
  const updated = [...microsites, newMicrosite];
  localStorage.setItem(`microsites_${userId}`, JSON.stringify(updated));
  return newMicrosite;
};

export const updateMicrosite = (userId: number, id: string, data: Partial<Microsite>): void => {
  const microsites = getMicrosites(userId);
  const updated = microsites.map(m => (m.id === id ? { ...m, ...data } : m));
  localStorage.setItem(`microsites_${userId}`, JSON.stringify(updated));
};

export const deleteMicrosite = (userId: number, id: string): void => {
  const microsites = getMicrosites(userId);
  const updated = microsites.filter(m => m.id !== id);
  localStorage.setItem(`microsites_${userId}`, JSON.stringify(updated));
};

export const getMicrositeById = (id: string): Microsite | null => {
  if (typeof window === 'undefined') return null;
  const allKeys = Object.keys(localStorage).filter(k => k.startsWith('microsites_'));
  for (let key of allKeys) {
    const sites: Microsite[] = JSON.parse(localStorage.getItem(key) || '[]');
    const found = sites.find(m => m.id === id);
    if (found) return found;
  }
  return null;
};