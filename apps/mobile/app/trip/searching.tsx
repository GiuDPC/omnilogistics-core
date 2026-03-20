import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Platform, TouchableOpacity, Dimensions } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from '../../components/map';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Search } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { Button } from '../../components/ui/Button';

export default function SearchingDriverScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    // Coordenadas reales del viaje (recibidas de confirm.tsx)
    const originLat = parseFloat((params.originLat as string) || '11.6947');
    const originLng = parseFloat((params.originLng as string) || '-70.1933');
    const destLat = parseFloat((params.destLat as string) || '11.6900');
    const destLng = parseFloat((params.destLng as string) || '-70.1980');
    const originName = (params.originName as string) || 'Mi ubicación';
    const destName = (params.destName as string) || 'Destino';
    const distance = (params.distance as string) || '';
    const price = (params.price as string) || '';
    const vehicleType = (params.vehicleType as string) || 'car';

    // Animations
    const pulseAnim = useRef(new Animated.Value(0)).current;
    const progressAnim = useRef(new Animated.Value(0)).current;
    const [elapsed, setElapsed] = useState(0);
    const SEARCH_DURATION = 5; // seconds

    // Jumping dots
    const dot1 = useRef(new Animated.Value(0)).current;
    const dot2 = useRef(new Animated.Value(0)).current;
    const dot3 = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Radar pulse effect
        Animated.loop(
            Animated.timing(pulseAnim, {
                toValue: 1,
                duration: 2500,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            })
        ).start();

        // Loading dots jump effect
        const jump = (anim: Animated.Value, delay: number) => {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(anim, { toValue: -8, duration: 300, delay, useNativeDriver: true }),
                    Animated.timing(anim, { toValue: 0, duration: 300, useNativeDriver: true }),
                    Animated.delay(600)
                ])
            ).start();
        };

        jump(dot1, 0);
        jump(dot2, 200);
        jump(dot3, 400);

        // Animated progress bar — fills over SEARCH_DURATION
        Animated.timing(progressAnim, {
            toValue: 1,
            duration: SEARCH_DURATION * 1000,
            easing: Easing.linear,
            useNativeDriver: false,
        }).start();

        // Timer countdown
        const interval = setInterval(() => {
            setElapsed((prev) => {
                if (prev >= SEARCH_DURATION) { clearInterval(interval); return prev; }
                return prev + 1;
            });
        }, 1000);

        // Auto-navigate to tracking after 5 seconds — pasar coords reales
        const timeout = setTimeout(() => {
            router.replace({
                pathname: '/trip/tracking',
                params: {
                    originLat: originLat.toString(),
                    originLng: originLng.toString(),
                    destLat: destLat.toString(),
                    destLng: destLng.toString(),
                    originName,
                    destName,
                    distance,
                    price,
                    vehicleType,
                },
            });
        }, 5000);

        return () => { clearTimeout(timeout); };
    }, []);

    const pulseScale = pulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 2.5]
    });

    const pulseOpacity = pulseAnim.interpolate({
        inputRange: [0, 0.8, 1],
        outputRange: [0.6, 0.1, 0]
    });

    return (
        <View style={styles.container}>
            {/* Map Background */}
            <MapView
                style={styles.map}
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                initialRegion={{
                    latitude: originLat,
                    longitude: originLng,
                    latitudeDelta: 0.015,
                    longitudeDelta: 0.015,
                }}
                showsCompass={false}
                scrollEnabled={false}
            >
                <Marker coordinate={{ latitude: originLat, longitude: originLng }}>
                    <View style={styles.radarContainer}>
                        <Animated.View
                            style={[
                                styles.radarPulse,
                                { transform: [{ scale: pulseScale }], opacity: pulseOpacity }
                            ]}
                        />
                        <View style={styles.radarCore}>
                            <View style={styles.radarDot} />
                        </View>
                    </View>
                </Marker>
            </MapView>

            {/* Top Pill */}
            <View style={styles.topPillContainer}>
                <View style={styles.topPill}>
                    <Text style={styles.topPillText}>REQUESTED · En búsqueda</Text>
                </View>
            </View>

            {/* Bottom Sheet */}
            <View style={styles.bottomSheet}>
                <View style={styles.handleBar} />

                <View style={styles.titleRow}>
                    <Search size={22} color="#38BDF8" style={{ marginRight: 8 }} />
                    <Text style={styles.sheetTitle}>Buscando conductor</Text>
                </View>

                <Text style={styles.subtitle}>Conectando con conductores cercanos...</Text>

                {/* Jumping Dots */}
                <View style={styles.dotsContainer}>
                    <Animated.View style={[styles.loadingDot, { transform: [{ translateY: dot1 }] }]} />
                    <Animated.View style={[styles.loadingDot, { transform: [{ translateY: dot2 }] }]} />
                    <Animated.View style={[styles.loadingDot, { transform: [{ translateY: dot3 }] }]} />
                </View>

                {/* Animated Progress Bar */}
                <View style={styles.progressTrack}>
                    <Animated.View style={[styles.progressFill, {
                        width: progressAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0%', '100%'],
                        }),
                    }]} />
                </View>
                <Text style={styles.timerText}>{Math.min(elapsed, SEARCH_DURATION)}/{SEARCH_DURATION}s</Text>

                {/* Cancel Action */}
                <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => router.back()}
                >
                    <Text style={styles.cancelBtnText}>Cancelar búsqueda</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#E0F2FE' },
    map: { flex: 1 },

    topPillContainer: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 60 : 40,
        left: 0, right: 0,
        alignItems: 'center',
    },
    topPill: {
        backgroundColor: '#FEF3C7',
        borderWidth: 1, borderColor: '#F59E0B',
        paddingHorizontal: Spacing.xl,
        paddingVertical: 8,
        borderRadius: 20,
        shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15, shadowRadius: 8, elevation: 5,
    },
    topPillText: {
        color: '#D97706', fontSize: 13, fontWeight: '700',
    },

    radarContainer: {
        width: 100, height: 100,
        alignItems: 'center', justifyContent: 'center',
    },
    radarPulse: {
        position: 'absolute',
        width: 60, height: 60, borderRadius: 30,
        backgroundColor: '#38BDF8',
    },
    radarCore: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(56,189,248,0.2)',
        alignItems: 'center', justifyContent: 'center',
    },
    radarDot: {
        width: 16, height: 16, borderRadius: 8,
        backgroundColor: '#38BDF8',
    },

    bottomSheet: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 30, borderTopRightRadius: 30,
        paddingHorizontal: Spacing.xl, paddingTop: 12, paddingBottom: 40,
        shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 15,
        alignItems: 'center',
    },
    handleBar: {
        width: 40, height: 4, borderRadius: 2,
        backgroundColor: '#E2E8F0',
        marginBottom: Spacing.xl,
    },
    titleRow: {
        flexDirection: 'row', alignItems: 'center', marginBottom: 6,
    },
    sheetTitle: {
        fontSize: 22, fontWeight: '800',
        color: Colors.textPrimary,
    },
    subtitle: {
        fontSize: 14, color: Colors.textMuted, marginBottom: Spacing.xl,
    },

    dotsContainer: {
        flexDirection: 'row', gap: 8, marginBottom: Spacing.xl, height: 20, alignItems: 'center'
    },
    loadingDot: {
        width: 10, height: 10, borderRadius: 5,
        backgroundColor: '#BAE6FD',
    },

    progressTrack: {
        width: '100%', height: 4, borderRadius: 2,
        backgroundColor: '#E0F2FE',
        marginBottom: Spacing.xxl,
        flexDirection: 'row',
    },
    progressFill: {
        height: '100%', borderRadius: 2,
        backgroundColor: '#38BDF8',
    },

    timerText: {
        fontSize: 12, color: '#94A3B8', textAlign: 'center', marginBottom: Spacing.lg,
    },

    cancelBtn: {
        width: '100%',
        paddingVertical: 16,
        borderRadius: BorderRadius.xl,
        borderWidth: 1.5, borderColor: '#EF4444',
        alignItems: 'center', justifyContent: 'center',
    },
    cancelBtnText: {
        color: '#EF4444', fontSize: 16, fontWeight: '700',
    },
});
