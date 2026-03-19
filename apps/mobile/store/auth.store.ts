import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';
import { ENDPOINTS } from '../constants/api';
import { User, AuthResponse, UserRole } from '../constants/types';

interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    selectedRole: UserRole | null;

    // Actions
    setSelectedRole: (role: UserRole) => void;
    login: (email: string, password: string) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    registerDriver: (data: DriverRegisterData) => Promise<void>;
    logout: () => Promise<void>;
    loadStoredAuth: () => Promise<void>;
    setUser: (user: User) => void;
}

interface RegisterData {
    email: string;
    password: string;
    fullName: string;
}

interface DriverRegisterData extends RegisterData {
    phone: string;
    nationalId: string;
    vehicleBrand: string;
    vehicleModel: string;
    vehicleYear: number;
    vehiclePlate: string;
    vehicleColor: string;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
    selectedRole: null,

    setSelectedRole: (role) => set({ selectedRole: role }),

    login: async (email, password) => {
        set({ isLoading: true });
        try {
            // MODO DESARROLLO: Bypass de login
            if (email === 'pasajero@test.com' || email === 'conductor@test.com') {
                const role = email === 'conductor@test.com' ? 'DRIVER' : 'PASSENGER';
                await SecureStore.setItemAsync('access_token', 'temp_test_token');
                set({
                    user: {
                        id: 'dev-123',
                        email,
                        fullName: role === 'DRIVER' ? 'Carlos (Conductor)' : 'María (Pasajera)',
                        role: role,
                        status: 'ACTIVE',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                    },
                    token: 'temp_test_token',
                    isAuthenticated: true,
                    isLoading: false,
                });
                return;
            }

            const { data } = await api.post<AuthResponse>(ENDPOINTS.LOGIN, {
                email,
                password,
            });
            await SecureStore.setItemAsync('access_token', data.access_token);
            set({
                user: data.user,
                token: data.access_token,
                isAuthenticated: true,
                isLoading: false,
            });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    register: async (data) => {
        set({ isLoading: true });
        try {
            const { data: response } = await api.post<AuthResponse>(
                ENDPOINTS.REGISTER,
                { ...data, role: 'PASSENGER' }
            );
            await SecureStore.setItemAsync('access_token', response.access_token);
            set({
                user: response.user,
                token: response.access_token,
                isAuthenticated: true,
                isLoading: false,
            });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    registerDriver: async (data) => {
        set({ isLoading: true });
        try {
            const { data: response } = await api.post<AuthResponse>(
                ENDPOINTS.REGISTER_DRIVER,
                { ...data, role: 'DRIVER' }
            );
            await SecureStore.setItemAsync('access_token', response.access_token);
            set({
                user: response.user,
                token: response.access_token,
                isAuthenticated: true,
                isLoading: false,
            });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    logout: async () => {
        await SecureStore.deleteItemAsync('access_token');
        set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            selectedRole: null,
        });
    },

    loadStoredAuth: async () => {
        try {
            const token = await SecureStore.getItemAsync('access_token');
            if (token) {
                // Intentar verificar token con timeout de 2s
                const controller = new AbortController();
                const timeout = setTimeout(() => controller.abort(), 2000);
                try {
                    const { data: user } = await api.get<User>(ENDPOINTS.PROFILE, {
                        headers: { Authorization: `Bearer ${token}` },
                        signal: controller.signal,
                    });
                    clearTimeout(timeout);
                    set({
                        user,
                        token,
                        isAuthenticated: true,
                        isLoading: false,
                    });
                } catch {
                    clearTimeout(timeout);
                    // Backend no disponible - limpiar token y mostrar login
                    await SecureStore.deleteItemAsync('access_token');
                    set({ isLoading: false });
                }
            } else {
                set({ isLoading: false });
            }
        } catch {
            await SecureStore.deleteItemAsync('access_token');
            set({ isLoading: false });
        }
    },

    setUser: (user) => set({ user }),
}));
