import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Trip {
    id: string;
    originName: string;
    destName: string;
    originLat: number;
    originLng: number;
    destLat: number;
    destLng: number;
    price: string;
    vehicleType: 'car' | 'moto';
    driverName: string;
    rating: number;
    complaint?: string;  // texto de la queja (si existe)
    date: string;        // ISO string
    status: 'completed' | 'cancelled' | 'in_progress';
    userId: string;
}

interface TripsState {
    trips: Trip[];
    addTrip: (trip: Omit<Trip, 'id' | 'date'>) => string; // returns trip id
    updateTrip: (tripId: string, updates: Partial<Pick<Trip, 'rating' | 'complaint' | 'status'>>) => void;
    loadTrips: () => Promise<void>;
    getRecentTrips: (userId: string, limit?: number) => Trip[];
    getFilteredTrips: (userId: string, filter: string) => Trip[];
    getTripById: (tripId: string) => Trip | undefined;
}

const STORAGE_KEY = 'omni_trips';

const persist = (trips: Trip[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(trips)).catch(() => { });
};

export const useTripsStore = create<TripsState>((set, get) => ({
    trips: [],

    addTrip: (tripData) => {
        const id = Date.now().toString();
        const newTrip: Trip = {
            ...tripData,
            id,
            date: new Date().toISOString(),
        };
        const updated = [newTrip, ...get().trips];
        set({ trips: updated });
        persist(updated);
        return id;
    },

    updateTrip: (tripId, updates) => {
        const updated = get().trips.map((t) =>
            t.id === tripId ? { ...t, ...updates } : t
        );
        set({ trips: updated });
        persist(updated);
    },

    loadTrips: async () => {
        try {
            const stored = await AsyncStorage.getItem(STORAGE_KEY);
            if (stored) {
                set({ trips: JSON.parse(stored) });
            }
        } catch {
            // silently fail
        }
    },

    getTripById: (tripId) => {
        return get().trips.find((t) => t.id === tripId);
    },

    getRecentTrips: (userId, limit = 3) => {
        return get().trips
            .filter((t) => t.userId === userId)
            .slice(0, limit);
    },

    getFilteredTrips: (userId, filter) => {
        const userTrips = get().trips.filter((t) => t.userId === userId);
        if (filter === 'Todos') return userTrips;
        if (filter === 'Completados') return userTrips.filter((t) => t.status === 'completed');
        if (filter === 'Cancelados') return userTrips.filter((t) => t.status === 'cancelled');
        return userTrips;
    },
}));
