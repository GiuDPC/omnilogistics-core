import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuthStore } from '../store/auth.store';

const { width } = Dimensions.get('window');

export default function Index() {
    const { isAuthenticated, user } = useAuthStore();
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.85)).current;
    const progressAnim = useRef(new Animated.Value(0)).current;
    const [ready, setReady] = React.useState(false);

    useEffect(() => {
        // Logo entrance
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
            Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 50, friction: 8 }),
        ]).start();

        // Progress bar fills over 3s
        Animated.timing(progressAnim, { toValue: 1, duration: 3000, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();

        // Navigate after 3.5s
        const t = setTimeout(() => setReady(true), 3500);
        return () => clearTimeout(t);
    }, []);

    if (ready) {
        if (!isAuthenticated) return <Redirect href="/(auth)/welcome" />;
        if (user?.role === 'DRIVER' && user?.status === 'PENDING_VERIFICATION') return <Redirect href="/(auth)/pending" />;
        if (user?.role === 'DRIVER') return <Redirect href="/(driver)" />;
        return <Redirect href="/(passenger)" />;
    }

    return (
        <View style={styles.container}>
            <Animated.View style={[styles.center, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
                <Text style={styles.appName}>OmniLogistics</Text>
                <Text style={styles.tagline}>Plataforma de movilidad inteligente</Text>
            </Animated.View>

            <View style={styles.bottom}>
                <View style={styles.progressTrack}>
                    <Animated.View style={[styles.progressFill, {
                        width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                    }]} />
                </View>
                <Text style={styles.version}>v1.0.0</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A',
        alignItems: 'center',
        justifyContent: 'center',
    },
    center: {
        alignItems: 'center',
    },
    appName: {
        fontSize: 34,
        fontWeight: '800',
        color: '#F8FAFC',
        letterSpacing: 0.5,
    },
    tagline: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 8,
        fontWeight: '500',
    },
    bottom: {
        position: 'absolute',
        bottom: 60,
        alignItems: 'center',
        width: '70%',
    },
    progressTrack: {
        width: '100%',
        height: 3,
        backgroundColor: '#1E293B',
        borderRadius: 2,
        overflow: 'hidden',
        marginBottom: 12,
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#38BDF8',
        borderRadius: 2,
    },
    version: {
        fontSize: 11,
        color: '#475569',
        letterSpacing: 0.5,
    },
});
