/**
 * TypeScript types matching the backend Prisma schema and API responses
 */

// ============ ENUMS ============
export type UserRole = 'PASSENGER' | 'DRIVER' | 'ADMIN';

export type UserStatus = 'ACTIVE' | 'PENDING_VERIFICATION' | 'REJECTED' | 'SUSPENDED';

export type RideStatus =
    | 'REQUESTED'
    | 'ACCEPTED'
    | 'DRIVER_ARRIVING'
    | 'IN_PROGRESS'
    | 'COMPLETED'
    | 'CANCELLED';

export type ComplaintSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ComplaintStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED';

// ============ MODELS ============
export interface User {
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
    status: UserStatus;
    phone?: string;
    nationalId?: string;
    // Vehicle (driver only)
    vehicleBrand?: string;
    vehicleModel?: string;
    vehicleYear?: number;
    vehiclePlate?: string;
    vehicleColor?: string;
    // Documents (driver only)
    idDocumentUrl?: string;
    licenseUrl?: string;
    insuranceUrl?: string;
    vehiclePhotoUrl?: string;
    // Verification
    verifiedAt?: string;
    verifiedBy?: string;
    rejectionReason?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Ride {
    id: string;
    passengerId: string;
    driverId?: string;
    status: RideStatus;
    pickupLat: number;
    pickupLng: number;
    pickupAddress: string;
    dropoffLat: number;
    dropoffLng: number;
    dropoffAddress: string;
    estimatedPrice: number;
    finalPrice?: number;
    estimatedDuration?: number; // minutes
    estimatedDistance?: number; // km
    currency: string;
    startedAt?: string;
    completedAt?: string;
    cancelledAt?: string;
    createdAt: string;
    driver?: User;
    passenger?: User;
}

export interface Complaint {
    id: string;
    userId: string;
    rideId?: string;
    text: string;
    status: ComplaintStatus;
    // AI analysis
    severity?: ComplaintSeverity;
    category?: string;
    summary?: string;
    suggestedAction?: string;
    analyzedAt?: string;
    resolvedAt?: string;
    createdAt: string;
}

export interface LedgerAccount {
    id: string;
    userId?: string;
    balance: number;
    currency: string;
    createdAt: string;
    updatedAt: string;
}

export interface Transaction {
    id: string;
    fromAccountId: string;
    toAccountId: string;
    amount: number;
    currency: string;
    type: 'RIDE_PAYMENT' | 'TOP_UP' | 'WITHDRAWAL' | 'COMMISSION' | 'REFUND';
    description: string;
    rideId?: string;
    createdAt: string;
}

export interface Notification {
    id: string;
    title: string;
    body: string;
    read: boolean;
    type: 'RIDE' | 'COMPLAINT' | 'WALLET' | 'VERIFICATION' | 'SYSTEM';
    createdAt: string;
}

// ============ API RESPONSES ============
export interface AuthResponse {
    access_token: string;
    user: User;
}

export interface ApiError {
    statusCode: number;
    message: string;
    error?: string;
}

// ============ LOCATION ============
export interface DriverLocation {
    driverId: string;
    lat: number;
    lng: number;
    heading?: number;
    h3Index?: string;
    timestamp: string;
    driverName?: string;
}

// ============ SOCKET EVENTS ============
export interface RideRequestEvent {
    rideId: string;
    passenger: {
        name: string;
        rating: number;
        photoUrl?: string;
    };
    pickup: {
        lat: number;
        lng: number;
        address: string;
        distance: number; // km from driver
    };
    dropoff: {
        lat: number;
        lng: number;
        address: string;
    };
    estimatedPrice: number;
    estimatedDuration: number;
    estimatedDistance: number;
    currency: string;
}

export interface LocationUpdateEvent {
    driverId: string;
    lat: number;
    lng: number;
    heading: number;
}
