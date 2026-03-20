import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from '../../../components/map';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, CheckCircle2, User, MapPin } from 'lucide-react-native';
import { Colors } from '../../../constants/colors';
import { Spacing, BorderRadius } from '../../../constants/typography';
import { Button } from '../../../components/ui/Button';
import { getRoute } from '../../../services/osrm';

export default function TripDetailScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [routeCoords, setRouteCoords] = useState<Array<{ latitude: number; longitude: number }>>([]);

    // TODO: En producción, obtener datos del viaje por ID desde el backend
    // Por ahora usa coordenadas del parámetro o defaults razonables
    const ORIGIN = { latitude: 10.4806, longitude: -66.9036 };
    const DESTINATION = { latitude: 10.4779, longitude: -66.8559 };

    useEffect(() => {
        (async () => {
            const route = await getRoute(ORIGIN.latitude, ORIGIN.longitude, DESTINATION.latitude, DESTINATION.longitude);
            if (route) setRouteCoords(route.coordinates);
        })();
    }, []);

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <View style={styles.headerTitles}>
                    <Text style={styles.headerTitle}>Detalle del Viaje</Text>
                    <Text style={styles.headerSubtitle}>#trip-abc123</Text>
                </View>
                <View style={styles.headerBadge}>
                    <CheckCircle2 size={12} color="#22C55E" style={{ marginRight: 4 }} />
                    <Text style={styles.badgeText}>Completado</Text>
                </View>
            </View>

            {/* Map Area */}
            <View style={styles.mapContainer}>
                <MapView
                    style={StyleSheet.absoluteFillObject}
                    provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                    initialRegion={{
                        latitude: (ORIGIN.latitude + DESTINATION.latitude) / 2,
                        longitude: (ORIGIN.longitude + DESTINATION.longitude) / 2,
                        latitudeDelta: 0.03,
                        longitudeDelta: 0.03,
                    }}
                    scrollEnabled={false} zoomEnabled={false} pitchEnabled={false} rotateEnabled={false}
                >
                    <Marker coordinate={ORIGIN}>
                        <View style={[styles.dot, { backgroundColor: '#22C55E' }]} />
                    </Marker>
                    <Marker coordinate={DESTINATION}>
                        <View style={[styles.dot, { backgroundColor: '#EF4444' }]} />
                    </Marker>
                    {routeCoords.length > 0 && (
                        <Polyline
                            coordinates={routeCoords}
                            strokeColor="#38BDF8"
                            strokeWidth={3}
                        />
                    )}
                </MapView>
            </View>

            {/* Info Section */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>INFO DEL VIAJE</Text>
                <Text style={styles.dateLabel}>22 Feb 2026 · 3:45 PM</Text>

                <View style={styles.locationsBox}>
                    <View style={styles.locationRow}>
                        <View style={styles.iconWrap}><MapPin size={16} color="#22C55E" /></View>
                        <Text style={styles.locationText}>Altamira, Caracas</Text>
                    </View>
                    <View style={styles.locationRow}>
                        <View style={styles.iconWrap}><MapPin size={16} color="#EF4444" /></View>
                        <Text style={styles.locationText}>CCCT, Chuao</Text>
                    </View>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Distancia</Text>
                        <Text style={styles.statValue}>5.2 km</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Duración</Text>
                        <Text style={styles.statValue}>18 min</Text>
                    </View>
                    <View style={styles.statBox} />
                </View>
            </View>

            {/* Driver Section */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>CONDUCTOR</Text>
                <View style={styles.driverProfileBox}>
                    <View style={styles.driverAvatar}>
                        <User size={24} color="#FFFFFF" />
                    </View>
                    <View style={styles.driverProfileInfo}>
                        <View style={styles.nameRow}>
                            <Text style={styles.driverName}>Pedro Gómez</Text>
                            <View style={styles.ratingBox}>
                                <Text style={styles.ratingStar}>★</Text>
                                <Text style={styles.ratingText}>4.8</Text>
                            </View>
                        </View>
                        <Text style={styles.vehicleDesc}>Toyota Corolla 2019 · ABC123</Text>
                    </View>
                </View>
            </View>

            {/* Financial Section */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>INFO FINANCIERA</Text>
                <View style={styles.financeRow}>
                    <Text style={styles.financeLabel}>Precio cobrado</Text>
                    <Text style={styles.financeValueBig}>$5.00 USD</Text>
                </View>
                <View style={styles.financeRow}>
                    <Text style={styles.financeLabel}>Método</Text>
                    <Text style={styles.financeValueBlue}>Billetera OmniLogistics</Text>
                </View>
                <View style={styles.financeRow}>
                    <Text style={styles.financeLabel}>ID Transacción</Text>
                    <Text style={styles.financeValueSmall}>txn_2026_abc789</Text>
                </View>
            </View>

            {/* Actions */}
            <Button
                title="Reportar problema con este viaje"
                onPress={() => router.push('/(passenger)/complaints')}
                variant="outline"
                size="lg"
                style={styles.btnDanger}
                textStyle={{ color: '#EF4444' }}
            />

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    scrollContent: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 40,
    },

    header: {
        flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xl,
    },
    backButton: { width: 40, height: 40, justifyContent: 'center' },
    headerTitles: { flex: 1, marginLeft: 8 },
    headerTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
    headerSubtitle: { fontSize: 12, color: Colors.textMuted },
    headerBadge: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#DCFCE7',
        paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
    },
    badgeText: { color: '#22C55E', fontSize: 12, fontWeight: '700' },

    mapContainer: {
        width: '100%', height: 160, borderRadius: BorderRadius.xl, overflow: 'hidden',
        marginBottom: Spacing.lg,
    },
    dot: { width: 8, height: 8, borderRadius: 4, borderWidth: 2, borderColor: '#fff' },

    card: {
        backgroundColor: Colors.surface, borderRadius: BorderRadius.xl,
        borderWidth: 1, borderColor: '#E2E8F0',
        padding: Spacing.lg, marginBottom: Spacing.lg,
    },
    cardTitle: { fontSize: 12, fontWeight: '700', color: Colors.textMuted, marginBottom: Spacing.sm },

    dateLabel: { fontSize: 13, color: Colors.textSecondary, marginBottom: Spacing.md },
    locationsBox: { marginBottom: Spacing.md },
    locationRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
    iconWrap: { width: 20, alignItems: 'center' },
    locationText: { fontSize: 14, color: Colors.textPrimary, fontWeight: '500', marginLeft: 4 },

    statsRow: { flexDirection: 'row', justifyContent: 'flex-start', gap: Spacing.xl },
    statBox: { alignItems: 'flex-start' },
    statLabel: { fontSize: 11, color: Colors.textMuted, marginBottom: 2 },
    statValue: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },

    driverProfileBox: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    driverAvatar: {
        width: 44, height: 44, borderRadius: 22, backgroundColor: '#38BDF8',
        alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
    },
    driverProfileInfo: { flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
    driverName: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
    ratingBox: { flexDirection: 'row', alignItems: 'center' },
    ratingStar: { color: '#F59E0B', fontSize: 12, marginRight: 2 },
    ratingText: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
    vehicleDesc: { fontSize: 13, color: Colors.textMuted },

    financeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    financeLabel: { fontSize: 13, color: Colors.textSecondary },
    financeValueBig: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
    financeValueBlue: { fontSize: 13, color: '#38BDF8', fontWeight: '500' },
    financeValueSmall: { fontSize: 12, color: Colors.textMuted },

    btnDanger: { borderColor: '#EF4444', borderWidth: 1.5, marginTop: Spacing.md },
});
