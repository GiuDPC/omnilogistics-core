/**
 * API Configuration
 * Cambiar API_BASE_URL a la IP de tu máquina local cuando pruebes con Expo Go
 * Ejemplo: http://192.168.1.100:3000
 */
export const API_BASE_URL = __DEV__
  ? 'http://192.168.1.105:3000' // IP local para Expo Go en teléfono real
  : 'https://api.omnilogistics.com';

// Para Expo Go en teléfono real, usa tu IP local:
// export const API_BASE_URL = 'http://192.168.1.XXX:3000';

export const SOCKET_URL = API_BASE_URL;

export const ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  REGISTER_DRIVER: '/auth/register/driver',
  PROFILE: '/auth/profile',

  // Rides
  REQUEST_RIDE: '/rides/request',
  ACCEPT_RIDE: '/rides/accept',
  CANCEL_RIDE: '/rides/cancel',
  COMPLETE_RIDE: '/rides/complete',
  RIDE_HISTORY: '/rides/history',
  RIDE_DETAIL: (id: string) => `/rides/${id}`,

  // Location
  UPDATE_LOCATION: '/location/update',
  NEARBY_DRIVERS: '/location/nearby',

  // Complaints
  SUBMIT_COMPLAINT: '/complaints',
  MY_COMPLAINTS: '/complaints/my',
  COMPLAINT_DETAIL: (id: string) => `/complaints/${id}`,

  // Wallet / Ledger
  WALLET_BALANCE: '/wallet/balance',
  WALLET_TRANSACTIONS: '/wallet/transactions',
  WALLET_TRANSFER: '/wallet/transfer',
  WALLET_ADD_FUNDS: '/wallet/add-funds',

  // Driver
  DRIVER_TOGGLE_ONLINE: '/driver/toggle',
  DRIVER_EARNINGS: '/driver/earnings',
  DRIVER_DOCUMENTS: '/driver/documents',

  // Admin verification (consumed from admin, listed for reference)
  ADMIN_PENDING_DRIVERS: '/admin/drivers/pending',
  ADMIN_VERIFY_DRIVER: (id: string) => `/admin/drivers/${id}/verify`,
  ADMIN_REJECT_DRIVER: (id: string) => `/admin/drivers/${id}/reject`,

  // Trips (PostgreSQL)
  CREATE_TRIP: '/trips',
  GET_TRIPS: '/trips',
  GET_TRIP: (id: string) => `/trips/${id}`,
  UPDATE_TRIP: (id: string) => `/trips/${id}`,
  GET_ALL_TRIPS: '/trips/all',

  // Test / Simulation
  START_SIMULATION: '/test/start-simulation',
  STOP_SIMULATION: '/test/stop-simulation',

  // Health
  HEALTH: '/health',
};
