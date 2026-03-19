import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Platform, Switch, TouchableOpacity } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { MapPin, DollarSign, CarFront, User } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { useAuthStore } from '../../store/auth.store';

// Simulate a default region
const DEFAULT_REGION = {
    latitude: 11.6947,
    longitude: -70.1933,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
};

export default function DriverHomeScreen() {
    const { user } = useAuthStore();
    const mapRef = useRef<MapView>(null);
    const [isOnline, setIsOnline] = useState(true);
    const [location, setLocation] = useState<{ coords: { latitude: number, longitude: number } } | null>(null);

    useEffect(() => {
        // Fallback or permission check could happen here.
        // For visual sim, we will place standard location
        setLocation({ coords: { latitude: 11.6947, longitude: -70.1933 } });

        (async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') return;
            const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            if (loc) {
                setLocation(loc);
                mapRef.current?.animateToRegion({
                    latitude: loc.coords.latitude,
                    longitude: loc.coords.longitude,
                    latitudeDelta: 0.015,
                    longitudeDelta: 0.015,
                });
            }
        })();
    }, []);

    return (
        <View style={styles.container}>
            {/* Map */}
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                initialRegion={DEFAULT_REGION}
                showsUserLocation={false}
                showsMyLocationButton={false}
                showsCompass={false}
            >
                {/* Custom User Marker with Area radius */}
                {location && (
                    <Marker coordinate={location.coords} anchor={{ x: 0.5, y: 0.5 }}>
                        <View style={styles.driverPinArea}>
                            <View style={styles.driverPinCore}>
                                <User size={18} color="#FFFFFF" />
                            </View>
                        </View>
                    </Marker>
                )}
            </MapView>

            {/* Top Online Status Pill */}
            <View style={styles.topStatusContainer}>
                <View style={styles.toggleCardOuter}>
                    <View style={styles.toggleCardWrapper}>
                        <View style={[styles.toggleCard, { backgroundColor: isOnline ? '#DCFCE7' : '#FEE2E2' }]}>
                            <View style={styles.toggleTextGroup}>
                                <View style={[styles.onlineDot, { backgroundColor: isOnline ? '#22C55E' : '#EF4444' }]} />
                                <Text style={[styles.toggleLabel, { color: isOnline ? '#16A34A' : '#DC2626' }]}>
                                    {isOnline ? 'En\nlínea' : 'Offline'}
                                </Text>
                            </View>
                            <Switch
                                value={isOnline}
                                onValueChange={setIsOnline}
                                trackColor={{ false: '#FCA5A5', true: '#86EFAC' }}
                                thumbColor={isOnline ? '#38BDF8' : '#FFFFFF'} // Blue handle if online according to screen design? The image has a blue handle on the green switch.
                                style={{ transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }] }}
                            />
                        </View>
                    </View>

                    {/* Zone ID Info beneath toggle */}
                    <View style={styles.zoneInfoWrapper}>
                        <View style={styles.zoneBox}>
                            <Text style={styles.zoneTitle}>Zona: <Text style={{ fontWeight: '700', color: Colors.textPrimary }}>Centro, Punto Fijo</Text></Text>
                            <Text style={styles.zoneId}>Falcón, Venezuela</Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Bottom Sheet */}
            <View style={styles.bottomSheet}>
                <View style={styles.handleBar} />

                {/* Stats Row */}
                <View style={styles.statsContainer}>
                    <View style={styles.statBox}>
                        <View style={styles.statRowHeader}>
                            <CarFront size={16} color="#38BDF8" style={{ marginRight: 6 }} />
                            <Text style={styles.statLabel}>Viajes hoy</Text>
                        </View>
                        <Text style={styles.statValue}>5</Text>
                    </View>

                    <View style={styles.statBoxBordered}>
                        <View style={styles.statRowHeader}>
                            <DollarSign size={16} color="#F59E0B" style={{ marginRight: 6 }} />
                            <Text style={styles.statLabel}>Ganancias hoy</Text>
                        </View>
                        <Text style={styles.statValueBold}>$32.50</Text>
                    </View>
                </View>

                {/* Tracking Status */}
                {isOnline && (
                    <View style={styles.trackingStatusCard}>
                        <View style={styles.greenSmallDot} />
                        <Text style={styles.trackingText}>Ubicación compartida ✓ · <Text style={{ fontWeight: '400' }}>Hace 2s</Text></Text>
                    </View>
                )}

                {/* Driver Fake Tab Bar Bottom Spacer */}
                <View style={styles.driverTabsPlaceholder} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#E0F2FE' },
    map: { flex: 1 },

    /* Pin Styling */
    driverPinArea: {
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: 'rgba(56,189,248,0.1)',
        alignItems: 'center', justifyContent: 'center',
    },
    driverPinCore: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: '#38BDF8',
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: '#FFFFFF',
        shadowColor: '#38BDF8', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4, shadowRadius: 5, elevation: 5,
    },

    /* Top Elements */
    topStatusContainer: {
        position: 'absolute', top: Platform.OS === 'ios' ? 60 : 40,
        left: 0, right: 0, alignItems: 'center', zIndex: 10,
    },
    toggleCardOuter: {
        alignItems: 'center',
    },
    toggleCardWrapper: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24, padding: 4,
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5,
        zIndex: 2,
    },
    toggleCard: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: Spacing.xl, paddingVertical: 12,
        borderRadius: 20,
        width: 180,
    },
    toggleTextGroup: {
        flexDirection: 'row', alignItems: 'center',
    },
    onlineDot: {
        width: 8, height: 8, borderRadius: 4, marginRight: 8,
    },
    toggleLabel: {
        fontSize: 16, fontWeight: '800', lineHeight: 18,
    },
    zoneInfoWrapper: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: Spacing.xl, paddingTop: 16, paddingBottom: 10,
        borderBottomLeftRadius: 16, borderBottomRightRadius: 16,
        marginTop: -12, zIndex: 1,
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 3,
    },
    zoneBox: {
        alignItems: 'flex-start'
    },
    zoneTitle: { fontSize: 11, color: Colors.textSecondary, marginBottom: 2 },
    zoneId: { fontSize: 10, color: '#94A3B8' },

    /* Bottom Sheet Elements */
    bottomSheet: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 30, borderTopRightRadius: 30,
        paddingHorizontal: Spacing.xl, paddingTop: 12,
        shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 15,
        alignItems: 'center',
    },
    handleBar: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', marginBottom: Spacing.xl },

    statsContainer: {
        flexDirection: 'row', width: '100%', gap: Spacing.md, marginBottom: Spacing.xl,
    },
    statBox: {
        flex: 1, backgroundColor: '#F8FAFC', padding: Spacing.lg, borderRadius: BorderRadius.lg,
        borderWidth: 1, borderColor: '#F1F5F9',
    },
    statBoxBordered: {
        flex: 1, backgroundColor: '#F0F9FF', padding: Spacing.lg, borderRadius: BorderRadius.lg,
        borderWidth: 1, borderColor: '#BAE6FD',
    },
    statRowHeader: {
        flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm,
    },
    statLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
    statValue: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary },
    statValueBold: { fontSize: 24, fontWeight: '800', color: '#0F172A' },

    trackingStatusCard: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%',
        backgroundColor: '#F0FDF4', paddingVertical: 12, borderRadius: BorderRadius.lg,
        marginBottom: Spacing.xl,
    },
    greenSmallDot: {
        width: 6, height: 6, borderRadius: 3, backgroundColor: '#22C55E', marginRight: 8,
    },
    trackingText: { fontSize: 13, fontWeight: '600', color: '#16A34A' },

    driverTabsPlaceholder: {
        width: '100%', height: 40,
    }
});
