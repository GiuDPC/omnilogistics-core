import React, { useState, useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity,
    Dimensions, Platform, ScrollView,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from '../../components/map';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { Search, MapPin, Navigation, Clock, Car } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { Button } from '../../components/ui/Button';
import { useTheme } from '../../contexts/ThemeContext';
import { useTripsStore } from '../../store/trips.store';
import { useAuthStore } from '../../store/auth.store';

const { width, height } = Dimensions.get('window');

const DEFAULT_REGION = {
    latitude: 11.6947,
    longitude: -70.1933,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
};

// Simulated nearby vehicles
const NEARBY_VEHICLES = [
    { id: 'v1', type: 'car', lat: 11.6965, lng: -70.1950 },
    { id: 'v2', type: 'car', lat: 11.6930, lng: -70.1910 },
    { id: 'v3', type: 'moto', lat: 11.6955, lng: -70.1905 },
    { id: 'v4', type: 'car', lat: 11.6920, lng: -70.1960 },
    { id: 'v5', type: 'moto', lat: 11.6975, lng: -70.1920 },
    { id: 'v6', type: 'moto', lat: 11.6940, lng: -70.1880 },
];

export default function PassengerHomeScreen() {
    const router = useRouter();
    const mapRef = useRef<any>(null);
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [address, setAddress] = useState('Buscando...');
    const [shortAddress, setShortAddress] = useState('Cargando...');
    const { isDark, colors } = useTheme();
    const { trips, loadTrips } = useTripsStore();
    const { user } = useAuthStore();

    useEffect(() => {
        loadTrips();
        (async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setAddress('Ubicación denegada');
                return;
            }

            try {
                const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
                setLocation(loc);

                const [geo] = await Location.reverseGeocodeAsync({
                    latitude: loc.coords.latitude,
                    longitude: loc.coords.longitude,
                });
                if (geo) {
                    const parts = [geo.street, geo.city].filter(Boolean);
                    setAddress(parts.join(', ') || 'Mi ubicación');
                    setShortAddress([geo.city, geo.country].filter(Boolean).join(', '));
                }
            } catch {
                setAddress('Mi ubicación');
            }
        })();
    }, []);

    const userId = user?.id;
    const recentTrips = (userId 
        ? trips.filter((t) => t.userId === userId || t.userId.startsWith('anon_'))
        : trips
    ).slice(0, 3);

    const currentRegion = location ? {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
    } : DEFAULT_REGION;

    const formatTimeAgo = (iso: string) => {
        const diff = Date.now() - new Date(iso).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 60) return `Hace ${mins} min`;
        const hours = Math.floor(mins / 60);
        if (hours < 24) return `Hace ${hours}h`;
        const days = Math.floor(hours / 24);
        return `Hace ${days} día${days > 1 ? 's' : ''}`;
    };

    return (
        <View style={[styles.container, { backgroundColor: isDark ? '#0F172A' : '#E0F2FE' }]}>
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                initialRegion={DEFAULT_REGION}
                showsUserLocation={true}
                showsMyLocationButton={false}
                showsCompass={false}
                showsPointsOfInterest={false}
                showsBuildings={false}
                followsUserLocation={true}
            >
                {/* Nearby vehicles on map */}
                {NEARBY_VEHICLES.map((v) => (
                    <Marker key={v.id} coordinate={{ latitude: v.lat, longitude: v.lng }}>
                        <View style={[styles.vehicleMarker, v.type === 'moto' && styles.motoMarker]}>
                            <Text style={{ fontSize: 14 }}>{v.type === 'car' ? '🚗' : '🏍️'}</Text>
                        </View>
                    </Marker>
                ))}
            </MapView>

            {/* Top Location Pill */}
            <View style={styles.topPillContainer}>
                <View style={[styles.topPill, { backgroundColor: colors.surface }]}>
                    <View style={styles.redDot} />
                    <Text style={[styles.topPillText, { color: colors.textPrimary }]}>{shortAddress}</Text>
                </View>
            </View>

            {/* My location button */}
            <TouchableOpacity
                style={[styles.myLocationBtn, { backgroundColor: colors.surface }]}
                onPress={() => {
                    if (location && mapRef.current?.animateToRegion) {
                        mapRef.current.animateToRegion(currentRegion, 500);
                    }
                }}
            >
                <Navigation size={20} color="#38BDF8" />
            </TouchableOpacity>

            {/* Bottom Sheet UI */}
            <View style={[styles.bottomSheetWrapper, { backgroundColor: colors.surface }]}>
                <View style={styles.sheetHandle} />

                <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
                    {/* Search Input */}
                    <TouchableOpacity
                        style={[styles.searchBar, { backgroundColor: isDark ? '#334155' : '#F8FAFC', borderColor: colors.border }]}
                        activeOpacity={0.9}
                        onPress={() => router.push('/trip/select-destination')}
                    >
                        <Search size={20} color={colors.textMuted} />
                        <Text style={[styles.searchPlaceholder, { color: colors.textMuted }]}>¿A dónde vas?</Text>
                    </TouchableOpacity>

                    {/* Current Location */}
                    <View style={styles.currentLocationRow}>
                        <Text style={styles.greenA}>A</Text>
                        <Text style={[styles.currentLocationText, { color: colors.textSecondary }]}>
                            Tu ubicación: <Text style={{ fontWeight: '700', color: colors.textPrimary }}>{address}</Text>
                        </Text>
                    </View>

                    {/* Recent Places from store */}
                    {recentTrips.length > 0 && (
                        <>
                            <Text style={[styles.recentTitle, { color: colors.textMuted }]}>RECIENTES</Text>
                            {recentTrips.map((trip, i) => (
                                <TouchableOpacity
                                    key={trip.id}
                                    style={[styles.recentItem, { borderBottomColor: isDark ? '#334155' : '#F1F5F9' }]}
                                    onPress={() => router.push({
                                        pathname: '/trip/confirm',
                                        params: {
                                            destName: trip.destName,
                                            destLat: trip.destLat.toString(),
                                            destLng: trip.destLng.toString(),
                                            originName: trip.originName,
                                            originLat: trip.originLat.toString(),
                                            originLng: trip.originLng.toString(),
                                        },
                                    })}
                                >
                                    <View style={[styles.recentIcon, { backgroundColor: isDark ? '#334155' : '#F8FAFC' }]}>
                                        <Clock size={18} color={colors.textMuted} />
                                    </View>
                                    <View style={styles.recentInfo}>
                                        <Text style={[styles.recentName, { color: colors.textPrimary }]}>{trip.destName}</Text>
                                        <Text style={[styles.recentSubtitle, { color: colors.textMuted }]}>{formatTimeAgo(trip.date)}</Text>
                                    </View>
                                    <Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text>
                                </TouchableOpacity>
                            ))}
                        </>
                    )}

                    <Button
                        title="Solicitar Viaje"
                        onPress={() => router.push('/trip/select-destination')}
                        size="lg"
                        style={styles.requestButton}
                        textStyle={{ fontWeight: '700', fontSize: 16 }}
                    />
                </ScrollView>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    map: { flex: 1 },

    vehicleMarker: {
        width: 32, height: 32, borderRadius: 16,
        backgroundColor: '#DCFCE7',
        alignItems: 'center', justifyContent: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.15, shadowRadius: 3, elevation: 3,
    },
    motoMarker: {
        backgroundColor: '#FEF3C7',
    },

    topPillContainer: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 60 : 40,
        left: 0, right: 0, alignItems: 'center',
    },
    topPill: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: Spacing.lg, paddingVertical: 10, borderRadius: 24,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 5,
    },
    redDot: {
        width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.error, marginRight: 6,
    },
    topPillText: { fontSize: 14, fontWeight: '600' },

    myLocationBtn: {
        position: 'absolute', right: Spacing.xl, bottom: 420,
        width: 44, height: 44, borderRadius: 22,
        alignItems: 'center', justifyContent: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 5,
    },

    bottomSheetWrapper: {
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 400,
        borderTopLeftRadius: 24, borderTopRightRadius: 24,
        paddingHorizontal: Spacing.xl, paddingTop: 12,
        shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 15,
    },
    sheetHandle: {
        width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0',
        alignSelf: 'center', marginBottom: Spacing.xl,
    },
    searchBar: {
        flexDirection: 'row', alignItems: 'center',
        borderWidth: 1, borderRadius: BorderRadius.lg,
        paddingHorizontal: Spacing.md, height: 52,
        marginBottom: Spacing.lg,
    },
    searchPlaceholder: {
        fontSize: 16, marginLeft: Spacing.md, flex: 1,
    },
    currentLocationRow: {
        flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xl,
    },
    greenA: {
        color: '#22C55E', fontWeight: '800', fontSize: 16, marginRight: Spacing.sm,
    },
    currentLocationText: { fontSize: 14 },
    recentTitle: {
        fontSize: 12, fontWeight: '700', marginBottom: Spacing.sm, letterSpacing: 0.5,
    },
    recentItem: {
        flexDirection: 'row', alignItems: 'center',
        paddingVertical: Spacing.md, borderBottomWidth: 1,
    },
    recentIcon: {
        width: 36, height: 36, borderRadius: 18,
        alignItems: 'center', justifyContent: 'center',
    },
    recentInfo: { marginLeft: Spacing.md, flex: 1 },
    recentName: { fontSize: 14, fontWeight: '600' },
    recentSubtitle: { fontSize: 12, marginTop: 2 },
    chevron: { fontSize: 20, paddingHorizontal: 8 },
    requestButton: {
        marginTop: Spacing.xl,
        backgroundColor: '#38BDF8',
        marginBottom: 80,
    },
});
