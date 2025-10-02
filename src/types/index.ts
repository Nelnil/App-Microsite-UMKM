export interface User {
  id: number;
  email: string;
  name: string;
}

export interface Microsite {
  id: string;
  userId: number;
  businessName: string;
  description: string;
  whatsapp: string;
  instagram: string;
  email: string;
  gallery: string[];
  ctaType: 'whatsapp' | 'custom';
  ctaText: string;
  ctaLink: string;
  createdAt: string;
}