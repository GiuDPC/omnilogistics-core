import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { Flag, X, Car } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { getRoute } from '../../services/osrm';

// Mock coordinates
const PICKUP_POS = { latitude: 10.4806, longitude: -66.9036 }; // Altamira
const DEST_POS = { latitude: 10.4779, longitude: -66.8559 }; // CCCT

export default function CurrentRideScreen() {
    const router = useRouter();
    const mapRef = useRef<MapView>(null);
    const [driverPos, setDriverPos] = useState(PICKUP_POS);
    const [routeCoords, setRouteCoords] = useState<Array<{ latitude: number; longitude: number }>>([]);

    useEffect(() => {
        // Fit Map
        setTimeout(() => {
            mapRef.current?.fitToCoordinates([PICKUP_POS, DEST_POS], {
                edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
                animated: true,
            });
        }, 500);

        // Cargar ruta OSRM
        (async () => {
            const route = await getRoute(PICKUP_POS.latitude, PICKUP_POS.longitude, DEST_POS.latitude, DEST_POS.longitude);
            if (route) setRouteCoords(route.coordinates);
        })();

        // Simulate driver moving towards dest
        const timer = setInterval(() => {
            setDriverPos((prev) => ({
                latitude: prev.latitude + (DEST_POS.latitude - prev.latitude) * 0.05,
                longitude: prev.longitude + (DEST_POS.longitude - prev.longitude) * 0.05,
            }));
        }, 1500);

        return () => clearInterval(timer);
    }, []);

    const handleFinish = () => {
        router.replace('/(driver)/ride-completed');
    };

    return (
        <View style={styles.container}>
            {/* Map */}
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                showsUserLocation={false}
                showsMyLocationButton={false}
                showsCompass={false}
            >
                {/* Destination Pin */}
                <Marker coordinate={DEST_POS}>
                    <View style={styles.destPinCore}>
                        <View style={styles.destDot} />
                    </View>
                </Marker>

                {/* Ruta real por calles (OSRM) */}
                {routeCoords.length > 0 && (
                    <Polyline
                        coordinates={routeCoords}
                        strokeColor="#38BDF8"
                        strokeWidth={4}
                    />
                )}

                {/* Driver Car */}
                <Marker coordinate={driverPos} zIndex={2}>
                    <View style={styles.driverCarPin}>
                        <View style={styles.driverCarCore}>
                            {/* White center, thick cyan border */}
                        </View>
                    </View>
                </Marker>
            </MapView>

            {/* Top Navigation Strip */}
            <View style={styles.topBanner}>
                <View style={styles.topBannerCard}>
                    <View style={styles.badge}>
                        <Car size={14} color="#EF4444" style={{ marginRight: 6 }} />
                        <Text style={styles.badgeText}>Viaje en curso</Text>
                    </View>
                    <Text style={styles.topTitle}>CCCT, Chuao</Text>
                </View>
            </View>

            {/* Bottom Sheet */}
            <View style={styles.bottomSheet}>
                <View style={styles.handleBar} />

                {/* Pax Info */}
                <View style={styles.paxProfileBox}>
                    <View style={styles.paxAvatar}>
                        <Text style={styles.avatarInitials}>ML</Text>
                    </View>
                    <View style={styles.paxInfo}>
                        <Text style={styles.paxName}>María López</Text>
                        <Text style={styles.paxLoc}>Llegas en ~10 min · 4.1 km restantes</Text>
                    </View>
                </View>

                {/* Main Action */}
                <TouchableOpacity style={styles.finishBtn} onPress={handleFinish}>
                    <Flag size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.finishBtnText}>Finalizar viaje</Text>
                </TouchableOpacity>

                {/* Secondary Action */}
                <TouchableOpacity style={styles.cancelBtn}>
                    <X size={16} color="#EF4444" style={{ marginRight: 6 }} />
                    <Text style={styles.cancelBtnText}>Cancelar viaje (penalización aplica)</Text>
                </TouchableOpacity>

                {/* Driver Fake Tab Bar Bottom Spacer */}
                <View style={styles.driverTabsPlaceholder} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    map: { ...StyleSheet.absoluteFillObject },

    destPinCore: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(239, 68, 68, 0.2)', // Red ghost
        alignItems: 'center', justifyContent: 'center',
    },
    destDot: {
        width: 10, height: 10, borderRadius: 5, backgroundColor: '#EF4444',
        borderWidth: 2, borderColor: '#FFFFFF',
    },
    driverCarPin: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(56,189,248,0.2)',
        alignItems: 'center', justifyContent: 'center',
    },
    driverCarCore: {
        width: 16, height: 16, borderRadius: 8, backgroundColor: '#FFFFFF',
        borderWidth: 4, borderColor: '#38BDF8'
    },

    topBanner: {
        position: 'absolute', top: Platform.OS === 'ios' ? 60 : 40,
        left: 0, right: 0, alignItems: 'center', zIndex: 10,
    },
    topBannerCard: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#FFFFFF', borderRadius: BorderRadius.pill,
        paddingHorizontal: Spacing.xl, paddingVertical: 14,
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5,
    },
    badge: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#E0F2FE',
        paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginRight: Spacing.md,
    },
    badgeText: { fontSize: 11, fontWeight: '800', color: '#0284C7' },
    topTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },

    bottomSheet: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: Colors.surface,
        borderTopLeftRadius: 30, borderTopRightRadius: 30,
        paddingHorizontal: Spacing.xl, paddingTop: 12,
        shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 15,
    },
    handleBar: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: Spacing.xl },

    paxProfileBox: {
        flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xl,
    },
    paxAvatar: {
        width: 48, height: 48, borderRadius: 24, backgroundColor: '#38BDF8',
        alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
    },
    avatarInitials: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
    paxInfo: { flex: 1 },
    paxName: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, marginBottom: 2 },
    paxLoc: { fontSize: 13, color: '#38BDF8', fontWeight: '500' },

    finishBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#10B981', // Emerald again
        paddingVertical: 18, borderRadius: BorderRadius.lg,
        shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
        marginBottom: Spacing.md,
    },
    finishBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },

    cancelBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 14, marginBottom: Spacing.md,
    },
    cancelBtnText: { color: '#EF4444', fontSize: 14, fontWeight: '600' },

    driverTabsPlaceholder: {
        width: '100%', height: 40,
    }
});
