import React, { useEffect } from 'react';
import { Slot, useRouter, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '../store/auth.store';
import { Colors } from '../constants/colors';
import { MapPin } from 'lucide-react-native';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 2,
            staleTime: 30000,
        },
    },
});

// Auth routes that should be protected from authenticated users
const AUTH_ROUTES = [
    '/welcome',
    '/login-passenger',
    '/login-driver',
    '/register-passenger',
    '/register-driver',
    '/register-driver/step-1',
    '/register-driver/step-2',
    '/register-driver/step-3',
    '/pending',
];

function isAuthRoute(pathname: string): boolean {
    return AUTH_ROUTES.some(route => 
        pathname === route || pathname.startsWith(route + '/')
    );
}

function AuthGate() {
    const { isAuthenticated, isLoading, user, loadStoredAuth } = useAuthStore();
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        loadStoredAuth();
    }, []);

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = isAuthRoute(pathname);

        if (!isAuthenticated && !inAuthGroup) {
            router.replace('/(auth)/welcome');
        } else if (isAuthenticated && inAuthGroup) {
            // Redirect based on role and verification status
            if (user?.role === 'DRIVER' && user?.status === 'PENDING_VERIFICATION') {
                router.replace('/(auth)/pending');
            } else if (user?.role === 'DRIVER') {
                router.replace('/(driver)');
            } else {
                router.replace('/(passenger)');
            }
        }
    }, [isAuthenticated, isLoading, pathname]);

    if (isLoading) {
        return (
            <View style={styles.splashContainer}>
                {/* Decorative circles to simulate the Figma background */}
                <View style={[styles.splashCircle, { top: -100, right: -50, width: 300, height: 300 }]} />
                <View style={[styles.splashCircle, { bottom: -150, left: -100, width: 400, height: 400 }]} />

                <View style={styles.splashCenter}>
                    <View style={styles.splashIconBox}>
                        <MapPin size={48} color={Colors.surface} />
                    </View>
                    <Text style={styles.splashTitle}>OmniLogistics</Text>
                    <Text style={styles.splashSubtitle}>Tu viaje, inteligente</Text>

                    <View style={styles.splashDots}>
                        <View style={[styles.splashDot, { opacity: 1 }]} />
                        <View style={[styles.splashDot, { opacity: 0.6 }]} />
                        <View style={[styles.splashDot, { opacity: 0.3 }]} />
                    </View>
                </View>

                <Text style={styles.splashFooter}>v2.0.1</Text>
            </View>
        );
    }

    return <Slot />;
}

function AppContent() {
    const { isDark } = useTheme();
    return (
        <>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <AuthGate />
        </>
    );
}

export default function RootLayout() {
    return (
        <ThemeProvider>
            <QueryClientProvider client={queryClient}>
                <AppContent />
            </QueryClientProvider>
        </ThemeProvider>
    );
}

const styles = StyleSheet.create({
    splashContainer: {
        flex: 1,
        backgroundColor: '#38BDF8', // Cyan principal
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
    },
    splashCircle: {
        position: 'absolute',
        borderRadius: 999,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    splashCenter: {
        alignItems: 'center',
        zIndex: 10,
    },
    splashIconBox: {
        width: 88,
        height: 88,
        borderRadius: 24,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    splashTitle: {
        fontSize: 36,
        fontWeight: '800',
        color: Colors.surface,
        letterSpacing: -1,
        marginBottom: 8,
    },
    splashSubtitle: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.9)',
        marginBottom: 48,
    },
    splashDots: {
        flexDirection: 'row',
        gap: 8,
    },
    splashDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.surface,
    },
    splashFooter: {
        position: 'absolute',
        bottom: 40,
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.7)',
    },
});
