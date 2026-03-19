import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform, TouchableOpacity, Animated } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { User, Check, X, Car } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { Button } from '../../components/ui/Button';

const { width, height } = Dimensions.get('window');

// Simulate a default region (Caracas)
const DEFAULT_REGION = {
    latitude: 10.4806,
    longitude: -66.9036,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
};

export default function IncomingRideScreen() {
    const router = useRouter();
    const mapRef = useRef<MapView>(null);
    const progressAnim = useRef(new Animated.Value(1)).current;

    // Simulate countdown (15 seconds)
    useEffect(() => {
        Animated.timing(progressAnim, {
            toValue: 0,
            duration: 15000,
            useNativeDriver: false,
        }).start(({ finished }) => {
            if (finished) {
                // Auto reject if time expires
                handleReject();
            }
        });
    }, []);

    const handleAccept = () => {
        router.push('/(driver)/active-ride-pickup');
    };

    const handleReject = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/(driver)/');
        }
    };

    return (
        <View style={styles.container}>
            {/* Background Map (Darkened) */}
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                initialRegion={DEFAULT_REGION}
                scrollEnabled={false} zoomEnabled={false} pitchEnabled={false} rotateEnabled={false}
                showsUserLocation={false}
                showsMyLocationButton={false}
                showsCompass={false}
                customMapStyle={[
                    { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
                    { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
                    { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
                    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
                    { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
                    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#263c3f" }] },
                    { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#6b9a76" }] },
                    { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] },
                    { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
                    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#9ca5b3" }] },
                    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#746855" }] },
                    { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1f2835" }] },
                    { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#f3d19c" }] },
                    { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] },
                    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#515c6d" }] },
                    { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#17263c" }] }
                ]}
            />

            {/* Modal Overlay */}
            <View style={styles.overlay}>
                <View style={styles.bottomSheet}>
                    <View style={styles.handleBar} />

                    {/* Header: Title and Timer */}
                    <View style={styles.headerRow}>
                        <View style={styles.newRideBadge}>
                            <Car size={14} color="#FFFFFF" style={{ marginRight: 6 }} />
                            <Text style={styles.newRideText}>¡Nuevo viaje disponible!</Text>
                        </View>
                        <View style={styles.timerCircle}>
                            <Text style={styles.timerText}>15</Text>
                            {/* SVG Circle progress could go here, simplified for now */}
                        </View>
                    </View>

                    {/* Passenger Profile */}
                    <View style={styles.passengerCard}>
                        <View style={styles.avatar}>
                            <User size={24} color="#FFFFFF" />
                        </View>
                        <View style={styles.passengerInfo}>
                            <Text style={styles.passengerName}>María López</Text>
                            <View style={styles.ratingRow}>
                                <Text style={styles.star}>★</Text>
                                <Text style={styles.ratingText}>4.9</Text>
                            </View>
                        </View>
                    </View>

                    {/* Route Details */}
                    <View style={styles.routeCard}>
                        {/* Origin */}
                        <View style={styles.routeRow}>
                            <View style={styles.iconColumn}>
                                <View style={[styles.dot, { backgroundColor: '#22C55E' }]} />
                                <View style={styles.line} />
                            </View>
                            <View style={styles.textColumn}>
                                <Text style={styles.locationTitle}>Altamira, Caracas</Text>
                                <Text style={styles.locationSub}>a 1.2 km de ti</Text>
                            </View>
                        </View>
                        {/* Destination */}
                        <View style={styles.routeRow}>
                            <View style={styles.iconColumn}>
                                <View style={[styles.dot, { backgroundColor: '#EF4444' }]} />
                            </View>
                            <View style={styles.textColumn}>
                                <Text style={styles.locationTitle}>CCCT, Chuao</Text>
                            </View>
                        </View>
                    </View>

                    {/* Trip Metrics */}
                    <View style={styles.metricsRow}>
                        <View style={[styles.metricBox, { backgroundColor: '#F0F9FF' }]}>
                            <Text style={styles.metricLabelBlue}>Precio</Text>
                            <Text style={styles.metricValueBold}>$5.00</Text>
                        </View>
                        <View style={styles.metricBox}>
                            <Text style={styles.metricLabel}>Distancia</Text>
                            <Text style={styles.metricValue}>5.2 km</Text>
                        </View>
                        <View style={styles.metricBox}>
                            <Text style={styles.metricLabel}>Tiempo</Text>
                            <Text style={styles.metricValue}>~15 min</Text>
                        </View>
                    </View>

                    {/* Actions */}
                    <TouchableOpacity style={styles.acceptButton} onPress={handleAccept}>
                        <Check size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                        <Text style={styles.acceptText}>Aceptar viaje</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.rejectButton} onPress={handleReject}>
                        <X size={20} color="#EF4444" style={{ marginRight: 8 }} />
                        <Text style={styles.rejectText}>Rechazar</Text>
                    </TouchableOpacity>

                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    map: { ...StyleSheet.absoluteFillObject },

    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(15, 23, 42, 0.4)', // Dark overlay
        justifyContent: 'flex-end',
    },

    bottomSheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32, borderTopRightRadius: 32,
        paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: Spacing.xxl,
        width: width,
        shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 20,
    },
    handleBar: {
        width: 48, height: 5, borderRadius: 2.5, backgroundColor: '#E2E8F0',
        alignSelf: 'center', marginBottom: Spacing.xl,
    },

    headerRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    newRideBadge: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#38BDF8',
        paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    },
    newRideText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
    timerCircle: {
        width: 44, height: 44, borderRadius: 22,
        borderWidth: 2, borderColor: '#38BDF8',
        alignItems: 'center', justifyContent: 'center',
    },
    timerText: { color: '#38BDF8', fontSize: 16, fontWeight: '800' },

    passengerCard: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#F8FAFC', borderRadius: BorderRadius.xl,
        padding: Spacing.md, marginBottom: Spacing.md,
    },
    avatar: {
        width: 48, height: 48, borderRadius: 24, backgroundColor: '#38BDF8',
        alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
    },
    passengerInfo: { flex: 1 },
    passengerName: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary, marginBottom: 2 },
    ratingRow: { flexDirection: 'row', alignItems: 'center' },
    star: { color: '#F59E0B', fontSize: 14, marginRight: 4 },
    ratingText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },

    routeCard: {
        backgroundColor: '#F8FAFC', borderRadius: BorderRadius.xl,
        padding: Spacing.lg, marginBottom: Spacing.md,
    },
    routeRow: { flexDirection: 'row' },
    iconColumn: { width: 20, alignItems: 'center', marginRight: Spacing.sm },
    textColumn: { flex: 1, paddingBottom: Spacing.md },
    dot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
    line: { width: 2, height: 24, backgroundColor: '#E2E8F0', marginVertical: 4 },
    locationTitle: { fontSize: 14, color: Colors.textPrimary, fontWeight: '600' },
    locationSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },

    metricsRow: {
        flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xl,
    },
    metricBox: {
        flex: 1, alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#F8FAFC', paddingVertical: Spacing.md, borderRadius: BorderRadius.lg,
    },
    metricLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '600', marginBottom: 4 },
    metricLabelBlue: { fontSize: 11, color: '#38BDF8', fontWeight: '700', marginBottom: 4 },
    metricValue: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },
    metricValueBold: { fontSize: 18, fontWeight: '800', color: '#0F172A' },

    acceptButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#10B981', // Emerald 500
        paddingVertical: 18, borderRadius: BorderRadius.lg,
        shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
        marginBottom: Spacing.md,
    },
    acceptText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },

    rejectButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1.5, borderColor: '#EF4444',
        paddingVertical: 16, borderRadius: BorderRadius.lg,
    },
    rejectText: { color: '#EF4444', fontSize: 16, fontWeight: '700' },
});
