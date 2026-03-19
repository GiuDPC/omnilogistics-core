import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { Phone, MessageCircle, MapPin, Navigation } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { Button } from '../../components/ui/Button';
import { getRoute } from '../../services/osrm';

// Mock coordinates
const DRIVER_POS = { latitude: 10.4851, longitude: -66.8900 }; // Chacao
const PICKUP_POS = { latitude: 10.4806, longitude: -66.9036 }; // Altamira

export default function ActiveRidePickupScreen() {
    const router = useRouter();
    const mapRef = useRef<MapView>(null);
    const [driverPos, setDriverPos] = useState(DRIVER_POS);
    const [routeCoords, setRouteCoords] = useState<Array<{ latitude: number; longitude: number }>>([]);

    useEffect(() => {
        // Fit Map
        setTimeout(() => {
            mapRef.current?.fitToCoordinates([DRIVER_POS, PICKUP_POS], {
                edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
                animated: true,
            });
        }, 500);

        // Cargar ruta OSRM
        (async () => {
            const route = await getRoute(DRIVER_POS.latitude, DRIVER_POS.longitude, PICKUP_POS.latitude, PICKUP_POS.longitude);
            if (route) setRouteCoords(route.coordinates);
        })();

        // Simulate driver moving towards passenger
        const timer = setInterval(() => {
            setDriverPos((prev) => ({
                latitude: prev.latitude + (PICKUP_POS.latitude - prev.latitude) * 0.1,
                longitude: prev.longitude + (PICKUP_POS.longitude - prev.longitude) * 0.1,
            }));
        }, 2000);

        return () => clearInterval(timer);
    }, []);

    const handleArrived = () => {
        router.replace('/(driver)/current-ride');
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
                <Marker coordinate={driverPos} zIndex={2}>
                    <View style={styles.driverPin}>
                        <Navigation size={14} color="#FFFFFF" style={{ transform: [{ rotate: '45deg' }] }} />
                    </View>
                </Marker>

                <Marker coordinate={PICKUP_POS}>
                    <View style={styles.pickupPinCore}>
                        <View style={styles.pickupDot} />
                    </View>
                </Marker>

                {routeCoords.length > 0 && (
                    <Polyline
                        coordinates={routeCoords}
                        strokeColor="#38BDF8"
                        strokeWidth={4}
                    />
                )}
            </MapView>

            {/* Top Navigation Strip */}
            <View style={styles.topBanner}>
                <View style={styles.topBannerCard}>
                    <Text style={styles.topTitle}>Recogiendo a María López</Text>
                    <Text style={styles.topSubtitle}>Llegas en ~4 min</Text>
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
                        <Text style={styles.paxLoc}>Av. Luis Roche, Altamira</Text>
                    </View>

                    {/* Contact Actions */}
                    <View style={styles.contactActions}>
                        <TouchableOpacity style={styles.contactBtn}>
                            <Phone size={18} color="#0EA5E9" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.contactBtn}>
                            <MessageCircle size={18} color="#0EA5E9" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Main Action */}
                <TouchableOpacity style={styles.arriveBtn} onPress={handleArrived}>
                    <MapPin size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.arriveBtnText}>Llegué al punto de recogida</Text>
                </TouchableOpacity>

                {/* Secondary Action */}
                <TouchableOpacity style={styles.wazeBtn}>
                    <Text style={styles.wazeBtnText}>Abrir en Google Maps</Text>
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

    driverPin: {
        width: 32, height: 32, borderRadius: 16,
        backgroundColor: '#22C55E', // Green driver marker
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: '#FFFFFF',
        shadowColor: '#22C55E', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.5, shadowRadius: 4, elevation: 4,
    },
    pickupPinCore: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(56,189,248,0.2)',
        alignItems: 'center', justifyContent: 'center',
    },
    pickupDot: {
        width: 10, height: 10, borderRadius: 5, backgroundColor: '#38BDF8',
        borderWidth: 2, borderColor: '#FFFFFF',
    },

    topBanner: {
        position: 'absolute', top: Platform.OS === 'ios' ? 60 : 40,
        left: 0, right: 0, alignItems: 'center', zIndex: 10,
    },
    topBannerCard: {
        backgroundColor: '#FFFFFF', borderRadius: BorderRadius.pill,
        paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
        alignItems: 'center', minWidth: 280,
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5,
    },
    topTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginBottom: 2 },
    topSubtitle: { fontSize: 13, color: '#38BDF8', fontWeight: '600' },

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
    paxLoc: { fontSize: 13, color: Colors.textSecondary },

    contactActions: { flexDirection: 'row', gap: 12 },
    contactBtn: {
        width: 40, height: 40, borderRadius: 20,
        borderWidth: 1.5, borderColor: '#BAE6FD',
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#F0F9FF',
    },

    arriveBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#38BDF8',
        paddingVertical: 18, borderRadius: BorderRadius.lg,
        shadowColor: '#38BDF8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
        marginBottom: Spacing.md,
    },
    arriveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },

    wazeBtn: {
        alignItems: 'center', justifyContent: 'center',
        paddingVertical: 14, marginBottom: Spacing.md,
    },
    wazeBtnText: { color: '#94A3B8', fontSize: 14, fontWeight: '500' },

    driverTabsPlaceholder: {
        width: '100%', height: 40,
    }
});
