// Shared types for OmniLogistics Core

export type UserRole = 'passenger' | 'driver' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
  },
  USER: {
    PROFILE: '/users/profile',
    UPDATE: '/users/update',
  },
  TRIPS: {
    BASE: '/trips',
    CREATE: '/trips',
    LIST: '/trips',
    DETAIL: (id: string) => `/trips/${id}`,
    CANCEL: (id: string) => `/trips/${id}/cancel`,
  },
  COMPLAINTS: {
    BASE: '/complaints',
    CREATE: '/complaints',
    LIST: '/complaints',
    DETAIL: (id: string) => `/complaints/${id}`,
  },
} as const;

// Coordinates
export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode?: string;
  coordinates: Coordinates;
}

// Trip Types
export type TripStatus =
  | 'pending'
  | 'searching'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface Trip {
  id: string;
  passengerId: string;
  driverId?: string;
  pickup: Address;
  dropoff: Address;
  status: TripStatus;
  fare: number;
  distance?: number;
  estimatedDuration?: number;
  createdAt: Date;
  completedAt?: Date;
}

// Wallet Types
export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
}

export interface Transaction {
  id: string;
  walletId: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  tripId?: string;
  createdAt: Date;
}

// Complaint Types
export type ComplaintStatus = 'open' | 'in_review' | 'resolved' | 'dismissed';

export interface Complaint {
  id: string;
  tripId: string;
  reporterId: string;
  subject: string;
  description: string;
  status: ComplaintStatus;
  analysis?: string;
  createdAt: Date;
  resolvedAt?: Date;
}
