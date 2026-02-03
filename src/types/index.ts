export type UserRole = 'admin' | 'seller' | 'customer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  rating?: number;
  created_at: string;
}

export type ListingStatus = 'available' | 'sold' | 'hidden';

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  location: string;
  images: string[];
  colors?: string[];
  status: ListingStatus;
  seller: User;
  created_at: string;
  views?: number;
}

export type OrderStatus = 'pending' | 'paid' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  listing: Listing;
  buyer: User;
  seller: User;
  amount: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  image?: string;
}
