import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Phone, MessageCircle, Star, User, Clock, CheckCircle2, CarFront } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { getRoute } from '../../services/osrm';
import { useTheme } from '../../contexts/ThemeContext';

export default function TrackingScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    // Coordenadas REALES del viaje
    const originLat = parseFloat((params.originLat as string) || '11.6947');
    const originLng = parseFloat((params.originLng as string) || '-70.1933');
    const destLat = parseFloat((params.destLat as string) || '11.6900');
    const destLng = parseFloat((params.destLng as string) || '-70.1980');
    const originName = (params.originName as string) || 'Mi ubicación';
    const destName = (params.destName as string) || 'Destino';
    const price = (params.price as string) || '5.00';
    const vehicleType = (params.vehicleType as string) || 'car';

    const ORIGIN = { latitude: originLat, longitude: originLng };
    const DESTINATION = { latitude: destLat, longitude: destLng };
    const { isDark, colors } = useTheme();

    // Simulate states: false = Asignado (conductor en camino), true = En curso (viaje activo)
    const [isLive, setIsLive] = useState(false);
    const [routeCoords, setRouteCoords] = useState<Array<{ latitude: number; longitude: number }>>([]);
    const [routeIndex, setRouteIndex] = useState(0);
    const [etaMin, setEtaMin] = useState(0);
    const [distKm, setDistKm] = useState(0);
    const [driverPos, setDriverPos] = useState({
        latitude: originLat + 0.002,
        longitude: originLng - 0.002,
    });
    const mapRef = useRef<MapView>(null);
    const hasCompleted = useRef(false);

    // Cargar ruta real por calles entre origen y destino
    useEffect(() => {
        (async () => {
            const route = await getRoute(ORIGIN.latitude, ORIGIN.longitude, DESTINATION.latitude, DESTINATION.longitude);
            if (route) {
                setRouteCoords(route.coordinates);
                setEtaMin(Math.ceil(route.durationMin));
                setDistKm(route.distanceKm);
            }
        })();
    }, []);

    // El conductor sigue la ruta OSRM punto a punto
    useEffect(() => {
        if (routeCoords.length === 0) return;

        // El conductor empieza desde el primer punto de la ruta
        setDriverPos(routeCoords[0]);
        setRouteIndex(0);

        // Después de 4 segundos "esperando", comienza el viaje en vivo
        const startLive = setTimeout(() => setIsLive(true), 4000);

        // Mover conductor cada 800ms a lo largo de la ruta
        const moveInterval = setInterval(() => {
            setRouteIndex((prev) => {
                const step = Math.max(1, Math.floor(routeCoords.length / 40)); // ~40 pasos total
                const next = prev + step;

                if (next >= routeCoords.length - 1) {
                    // Llegó al destino
                    setDriverPos(routeCoords[routeCoords.length - 1]);
                    clearInterval(moveInterval);

                    // Navegar a completed después de 1.5s
                    if (!hasCompleted.current) {
                        hasCompleted.current = true;
                        setTimeout(() => {
                            router.replace({
                                pathname: '/trip/completed',
                                params: {
                                    originName,
                                    destName,
                                    price,
                                    originLat: String(originLat),
                                    originLng: String(originLng),
                                    destLat: String(destLat),
                                    destLng: String(destLng),
                                    vehicleType,
                                },
                            });
                        }, 1500);
                    }
                    return routeCoords.length - 1;
                }

                setDriverPos(routeCoords[next]);

                // Actualizar ETA y distancia restante
                const remaining = routeCoords.length - next;
                const totalPoints = routeCoords.length;
                const fraction = remaining / totalPoints;
                setEtaMin(Math.max(1, Math.ceil(fraction * (distKm / 0.5)))); // ~30km/h avg
                setDistKm(parseFloat((fraction * distKm).toFixed(1)));

                return next;
            });
        }, 800);

        return () => {
            clearTimeout(startLive);
            clearInterval(moveInterval);
        };
    }, [routeCoords.length]);

    // Ajustar zoom al cargar la ruta
    useEffect(() => {
        if (routeCoords.length > 0 && mapRef.current) {
            mapRef.current.fitToCoordinates(routeCoords, {
                edgePadding: { top: 120, right: 60, bottom: 300, left: 60 },
                animated: true,
            });
        }
    }, [routeCoords]);

    return (
        <View style={[styles.container, { backgroundColor: isDark ? '#0F172A' : '#E0F2FE' }]}>
            {/* Top Status Pill */}
            {isLive && (
                <View style={styles.topCardContainer}>
                    <View style={[styles.topCard, { backgroundColor: colors.surface }]}>
                        <View style={styles.topCardRow}>
                            <View style={styles.badgeEnCurso}>
                                <CarFront size={14} color="#EF4444" style={{ marginRight: 4 }} />
                                <Text style={styles.badgeEnCursoText}>Viaje en curso</Text>
                            </View>
                            <View style={styles.connectedStatus}>
                                <View style={styles.greenDot} />
                                <Text style={styles.connectedText}>Conectado · en vivo</Text>
                            </View>
                        </View>
                        <Text style={[styles.tripRoute, { color: colors.textSecondary }]}>
                            {originName} → {destName}
                        </Text>
                    </View>
                </View>
            )}

            {/* Map */}
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                initialRegion={{
                    latitude: (originLat + destLat) / 2,
                    longitude: (originLng + destLng) / 2,
                    latitudeDelta: Math.abs(originLat - destLat) * 2.5,
                    longitudeDelta: Math.abs(originLng - destLng) * 2.5,
                }}
            >
                {/* Origin marker */}
                <Marker coordinate={ORIGIN}>
                    <View style={styles.originMarker}>
                        <View style={styles.originDot} />
                    </View>
                </Marker>

                {/* Destination marker */}
                <Marker coordinate={DESTINATION}>
                    <View style={styles.redHollowMarker}>
                        <View style={styles.redHollowDot} />
                    </View>
                </Marker>

                {/* Driver marker (Blue car circle) */}
                <Marker coordinate={driverPos}>
                    <View style={styles.driverPinArea}>
                        <View style={styles.driverPinCore}>
                            <CarFront size={18} color="#FFFFFF" />
                        </View>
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
            </MapView>

            {/* Bottom Sheet */}
            <View style={[styles.bottomSheet, { backgroundColor: colors.surface }]}>
                <View style={styles.handleBar} />

                {!isLive ? (
                    <>
                        <View style={styles.enCaminoBadge}>
                            <CheckCircle2 size={16} color="#22C55E" style={{ marginRight: 6 }} />
                            <Text style={styles.enCaminoText}>Conductor en camino</Text>
                        </View>

                        <View style={[styles.driverProfileBox, { backgroundColor: isDark ? '#334155' : '#F8FAFC' }]}>
                            <View style={styles.driverAvatar}>
                                <User size={28} color="#FFFFFF" />
                            </View>
                            <View style={styles.driverProfileInfo}>
                                <View style={styles.nameRow}>
                                    <Text style={[styles.driverName, { color: colors.textPrimary }]}>Pedro Gómez</Text>
                                    <View style={styles.ratingBox}>
                                        <Star size={12} color="#F59E0B" fill="#F59E0B" style={{ marginRight: 4 }} />
                                        <Text style={[styles.ratingText, { color: colors.textPrimary }]}>4.8</Text>
                                    </View>
                                </View>
                                <Text style={[styles.vehicleDesc, { color: colors.textMuted }]}>Toyota Corolla 2019 · Blanco</Text>
                                <View style={styles.plateBadge}>
                                    <Text style={styles.plateText}>ABC123</Text>
                                </View>
                            </View>
                        </View>

                        <View style={[styles.timeAlert, { backgroundColor: isDark ? '#1E293B' : '#F0F9FF' }]}>
                            <Clock size={16} color="#38BDF8" style={{ marginRight: 8 }} />
                            <Text style={[styles.timeAlertText, { color: colors.textPrimary }]}>
                                Llega en ~{etaMin || 3} minutos
                            </Text>
                        </View>

                        <View style={styles.actionButtonsRow}>
                            <TouchableOpacity style={[styles.actionBtnOutline, { borderColor: isDark ? '#475569' : '#38BDF8' }]}>
                                <Phone size={18} color="#38BDF8" style={{ marginRight: 8 }} />
                                <Text style={styles.actionBtnText}>Llamar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.actionBtnOutline, { borderColor: isDark ? '#475569' : '#38BDF8' }]}>
                                <MessageCircle size={18} color="#38BDF8" style={{ marginRight: 8 }} />
                                <Text style={styles.actionBtnText}>Chat</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                ) : (
                    <>
                        <View style={styles.liveProfileRow}>
                            <View style={[styles.driverAvatar, { width: 48, height: 48, borderRadius: 24 }]}>
                                <User size={24} color="#FFFFFF" />
                            </View>
                            <View style={styles.liveProfileInfo}>
                                <Text style={[styles.driverName, { color: colors.textPrimary }]}>Pedro Gómez</Text>
                                <View style={[styles.plateBadge, { marginTop: 4, alignSelf: 'flex-start' }]}>
                                    <Text style={styles.plateText}>ABC123</Text>
                                </View>
                            </View>
                            <View style={styles.liveStatsRight}>
                                <Text style={[styles.liveEta, { color: colors.textPrimary }]}>
                                    ~{etaMin || 1} min
                                </Text>
                                <Text style={[styles.liveDist, { color: colors.textMuted }]}>
                                    {distKm.toFixed(1)} km restantes
                                </Text>
                            </View>
                        </View>

                        <View style={[styles.socketAlert, { backgroundColor: isDark ? '#1E293B' : '#F0FDF4' }]}>
                            <View style={[styles.greenDot, { marginRight: 8 }]} />
                            <Text style={[styles.socketAlertText, { color: '#22C55E' }]}>
                                WebSocket conectado · Actualización en tiempo real
                            </Text>
                        </View>
                    </>
                )}

                <TouchableOpacity style={styles.cancelBtnFlat} onPress={() => router.back()}>
                    <Text style={styles.cancelBtnFlatText}>Cancelar viaje</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    map: { flex: 1 },

    topCardContainer: {
        position: 'absolute', top: Platform.OS === 'ios' ? 60 : 40,
        left: Spacing.xl, right: Spacing.xl,
        zIndex: 10,
    },
    topCard: {
        borderRadius: BorderRadius.lg,
        padding: 12,
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5,
    },
    topCardRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6,
    },
    badgeEnCurso: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#E0F2FE',
        paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
    },
    badgeEnCursoText: { color: '#38BDF8', fontSize: 12, fontWeight: '700' },
    connectedStatus: { flexDirection: 'row', alignItems: 'center' },
    greenDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22C55E', marginRight: 4 },
    connectedText: { fontSize: 11, color: Colors.textMuted },
    tripRoute: { fontSize: 12 },

    originMarker: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF',
        alignItems: 'center', justifyContent: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 4,
    },
    originDot: {
        width: 10, height: 10, borderRadius: 5, backgroundColor: '#22C55E',
    },
    redHollowMarker: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF',
        alignItems: 'center', justifyContent: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 4,
    },
    redHollowDot: {
        width: 10, height: 10, borderRadius: 5, backgroundColor: '#FFFFFF', borderWidth: 3, borderColor: '#EF4444',
    },

    driverPinArea: {
        width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(56,189,248,0.15)',
        alignItems: 'center', justifyContent: 'center',
    },
    driverPinCore: {
        width: 32, height: 32, borderRadius: 16, backgroundColor: '#38BDF8',
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: '#FFFFFF',
        shadowColor: '#38BDF8', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4, shadowRadius: 5, elevation: 5,
    },

    bottomSheet: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        borderTopLeftRadius: 30, borderTopRightRadius: 30,
        paddingHorizontal: Spacing.xl, paddingTop: 12,
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
        shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 15,
        alignItems: 'center',
    },
    handleBar: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', marginBottom: Spacing.lg },

    enCaminoBadge: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#DCFCE7',
        paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginBottom: Spacing.lg,
    },
    enCaminoText: { color: '#22C55E', fontSize: 14, fontWeight: '700' },

    driverProfileBox: {
        width: '100%', borderRadius: BorderRadius.lg,
        padding: Spacing.lg, flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md,
    },
    driverAvatar: {
        width: 56, height: 56, borderRadius: 28, backgroundColor: '#38BDF8',
        alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
    },
    driverProfileInfo: { flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
    driverName: { fontSize: 16, fontWeight: '800', marginRight: 8 },
    ratingBox: { flexDirection: 'row', alignItems: 'center' },
    ratingText: { fontSize: 13, fontWeight: '700' },
    vehicleDesc: { fontSize: 13, marginBottom: 6 },
    plateBadge: {
        backgroundColor: '#E0F2FE', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start',
    },
    plateText: { color: '#38BDF8', fontSize: 12, fontWeight: '700' },

    timeAlert: {
        width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 12, borderRadius: BorderRadius.lg, marginBottom: Spacing.md,
    },
    timeAlertText: { fontSize: 14, fontWeight: '700' },

    actionButtonsRow: {
        width: '100%', flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg,
    },
    actionBtnOutline: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        borderWidth: 1.5, borderRadius: BorderRadius.xl, paddingVertical: 14,
    },
    actionBtnText: { color: '#38BDF8', fontSize: 15, fontWeight: '700' },

    liveProfileRow: {
        width: '100%', flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.lg,
    },
    liveProfileInfo: { flex: 1 },
    liveStatsRight: { alignItems: 'flex-end' },
    liveEta: { fontSize: 18, fontWeight: '800' },
    liveDist: { fontSize: 13, marginTop: 4 },

    socketAlert: {
        width: '100%', flexDirection: 'row', alignItems: 'center',
        padding: 12, borderRadius: BorderRadius.lg, marginBottom: Spacing.lg,
    },
    socketAlertText: { fontSize: 13, fontWeight: '500', flex: 1 },

    cancelBtnFlat: {
        paddingVertical: 8, marginBottom: 8,
    },
    cancelBtnFlatText: {
        color: '#EF4444', fontSize: 14, fontWeight: '500',
    },
});
