import { create } from 'zustand';
import { Ride, RideRequestEvent, RideStatus } from '../constants/types';

interface RideState {
    currentRide: Ride | null;
    incomingRequest: RideRequestEvent | null;
    driverLocation: { lat: number; lng: number; heading: number } | null;
    isSearching: boolean;

    // Actions
    setCurrentRide: (ride: Ride | null) => void;
    updateRideStatus: (status: RideStatus) => void;
    setIncomingRequest: (request: RideRequestEvent | null) => void;
    setDriverLocation: (location: { lat: number; lng: number; heading: number } | null) => void;
    setSearching: (searching: boolean) => void;
    clearRide: () => void;
}

export const useRideStore = create<RideState>((set) => ({
    currentRide: null,
    incomingRequest: null,
    driverLocation: null,
    isSearching: false,

    setCurrentRide: (ride) => set({ currentRide: ride }),

    updateRideStatus: (status) =>
        set((state) => ({
            currentRide: state.currentRide
                ? { ...state.currentRide, status }
                : null,
        })),

    setIncomingRequest: (request) => set({ incomingRequest: request }),

    setDriverLocation: (location) => set({ driverLocation: location }),

    setSearching: (searching) => set({ isSearching: searching }),

    clearRide: () =>
        set({
            currentRide: null,
            incomingRequest: null,
            driverLocation: null,
            isSearching: false,
        }),
}));
