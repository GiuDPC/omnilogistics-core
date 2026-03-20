import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ActivityIndicator } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from '../../components/map';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Wallet, ChevronRight, Users, Car } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { getRoute } from '../../services/osrm';
import { useTheme } from '../../contexts/ThemeContext';

type VehicleType = 'car' | 'moto';

const VEHICLES = {
    car: { label: 'Carro', emoji: '🚗', seats: 4, base: 2.00, perKm: 0.40 },
    moto: { label: 'Moto', emoji: '🏍️', seats: 1, base: 1.00, perKm: 0.20 },
};

export default function ConfirmTripScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { isDark, colors } = useTheme();

    const destName = (params.destName as string) || 'Destino';
    const originName = (params.originName as string) || 'Mi ubicación';
    const destLat = parseFloat((params.destLat as string) || '11.6900');
    const destLng = parseFloat((params.destLng as string) || '-70.1980');
    const originLat = parseFloat((params.originLat as string) || '11.6947');
    const originLng = parseFloat((params.originLng as string) || '-70.1933');

    const [routeCoords, setRouteCoords] = useState<Array<{ latitude: number; longitude: number }>>([]);
    const [realDistance, setRealDistance] = useState<number | null>(null);
    const [realDuration, setRealDuration] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>('car');

    useEffect(() => {
        (async () => {
            const route = await getRoute(originLat, originLng, destLat, destLng);
            if (route) {
                setRouteCoords(route.coordinates);
                setRealDistance(route.distanceKm);
                setRealDuration(route.durationMin);
            }
            setLoading(false);
        })();
    }, []);

    const distNum = realDistance ?? 5;
    const vehicle = VEHICLES[selectedVehicle];
    const carPrice = (VEHICLES.car.base + distNum * VEHICLES.car.perKm).toFixed(2);
    const motoPrice = (VEHICLES.moto.base + distNum * VEHICLES.moto.perKm).toFixed(2);
    const estimatedPrice = (vehicle.base + distNum * vehicle.perKm).toFixed(2);
    const estimatedTime = realDuration ? Math.round(realDuration) : Math.max(5, Math.round(distNum * 3));
    const distance = realDistance ? `${realDistance.toFixed(1)} km` : '...';

    const midLat = (originLat + destLat) / 2;
    const midLng = (originLng + destLng) / 2;

    return (
        <View style={[styles.container, { backgroundColor: isDark ? '#0F172A' : '#E0F2FE' }]}>
            <MapView
                style={styles.map}
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                initialRegion={{
                    latitude: midLat, longitude: midLng,
                    latitudeDelta: Math.abs(originLat - destLat) * 2.1,
                    longitudeDelta: Math.abs(originLng - destLng) * 2.1,
                }}
            >
                {routeCoords.length > 0 && (
                    <Polyline coordinates={routeCoords} strokeColor="#38BDF8" strokeWidth={4} />
                )}
                <Marker coordinate={{ latitude: originLat, longitude: originLng }}>
                    <View style={styles.mapPinWrap}>
                        <View style={[styles.mapPinDot, { backgroundColor: '#22C55E' }]} />
                    </View>
                </Marker>
                <Marker coordinate={{ latitude: destLat, longitude: destLng }}>
                    <View style={styles.mapPinWrap}>
                        <View style={[styles.mapPinDot, { backgroundColor: '#EF4444' }]} />
                    </View>
                </Marker>
            </MapView>

            {/* Bottom sheet */}
            <View style={[styles.bottomSheet, { backgroundColor: colors.surface }]}>
                <View style={styles.handleBar} />

                {/* Route */}
                <View style={[styles.routesBox, { backgroundColor: isDark ? '#334155' : '#F8FAFC' }]}>
                    <View style={styles.routeRow}>
                        <View style={[styles.dotSmall, { backgroundColor: '#22C55E' }]} />
                        <Text style={[styles.routeText, { color: colors.textPrimary }]} numberOfLines={1}>{originName}</Text>
                    </View>
                    <View style={styles.routeLine} />
                    <View style={styles.routeRow}>
                        <View style={[styles.dotSmall, { backgroundColor: '#EF4444' }]} />
                        <Text style={[styles.routeText, { color: colors.textPrimary }]} numberOfLines={1}>{destName}</Text>
                    </View>
                </View>

                {/* Vehicle Selection — estilo Colex */}
                <TouchableOpacity
                    style={[
                        styles.vehicleOption,
                        {
                            borderColor: selectedVehicle === 'car' ? '#38BDF8' : colors.border,
                            backgroundColor: selectedVehicle === 'car' ? (isDark ? '#0C4A6E' : '#F0F9FF') : 'transparent'
                        }
                    ]}
                    onPress={() => setSelectedVehicle('car')}
                    activeOpacity={0.7}
                >
                    <Text style={styles.vehicleEmoji}>🚗</Text>
                    <View style={styles.vehicleInfo}>
                        <Text style={[styles.vehicleName, { color: selectedVehicle === 'car' ? '#38BDF8' : colors.textPrimary }]}>Carro</Text>
                        <View style={styles.seatsRow}>
                            <Users size={12} color={colors.textMuted} />
                            <Text style={[styles.seatsText, { color: colors.textMuted }]}>4</Text>
                        </View>
                    </View>
                    <View style={styles.vehiclePriceWrap}>
                        {loading ? <ActivityIndicator size="small" color="#38BDF8" /> : (
                            <Text style={[styles.vehiclePrice, { color: selectedVehicle === 'car' ? '#38BDF8' : colors.textPrimary }]}>${carPrice}</Text>
                        )}
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.vehicleOption,
                        {
                            borderColor: selectedVehicle === 'moto' ? '#38BDF8' : colors.border,
                            backgroundColor: selectedVehicle === 'moto' ? (isDark ? '#0C4A6E' : '#F0F9FF') : 'transparent'
                        }
                    ]}
                    onPress={() => setSelectedVehicle('moto')}
                    activeOpacity={0.7}
                >
                    <Text style={styles.vehicleEmoji}>🏍️</Text>
                    <View style={styles.vehicleInfo}>
                        <Text style={[styles.vehicleName, { color: selectedVehicle === 'moto' ? '#38BDF8' : colors.textPrimary }]}>Moto</Text>
                        <View style={styles.seatsRow}>
                            <Users size={12} color={colors.textMuted} />
                            <Text style={[styles.seatsText, { color: colors.textMuted }]}>1</Text>
                        </View>
                    </View>
                    <View style={styles.vehiclePriceWrap}>
                        {loading ? <ActivityIndicator size="small" color="#38BDF8" /> : (
                            <Text style={[styles.vehiclePrice, { color: selectedVehicle === 'moto' ? '#38BDF8' : colors.textPrimary }]}>${motoPrice}</Text>
                        )}
                    </View>
                </TouchableOpacity>

                {/* Info row */}
                <View style={styles.infoRow}>
                    <Text style={[styles.infoSmall, { color: colors.textMuted }]}>{distance}</Text>
                    <Text style={[styles.infoSmall, { color: colors.textMuted }]}>~{estimatedTime} min</Text>
                    <TouchableOpacity onPress={() => router.push('/(passenger)/wallet')}>
                        <View style={styles.paymentPill}>
                            <Wallet size={14} color="#38BDF8" style={{ marginRight: 4 }} />
                            <Text style={styles.paymentPillText}>Billetera</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Confirm Button */}
                <TouchableOpacity
                    style={[styles.confirmBtn, loading && { opacity: 0.6 }]}
                    onPress={() => router.push({
                        pathname: '/trip/searching',
                        params: {
                            originLat: originLat.toString(),
                            originLng: originLng.toString(),
                            destLat: destLat.toString(),
                            destLng: destLng.toString(),
                            originName, destName, distance,
                            price: estimatedPrice,
                            vehicleType: selectedVehicle,
                        },
                    })}
                    activeOpacity={0.85}
                    disabled={loading}
                >
                    <Text style={styles.confirmBtnText}>Confirmar viaje</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    map: { flex: 1 },
    mapPinWrap: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF',
        alignItems: 'center', justifyContent: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 4,
    },
    mapPinDot: { width: 12, height: 12, borderRadius: 6 },

    bottomSheet: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        borderTopLeftRadius: 30, borderTopRightRadius: 30,
        paddingHorizontal: Spacing.xl, paddingTop: 12,
        paddingBottom: Platform.OS === 'ios' ? 34 : 24,
        shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 15,
    },
    handleBar: {
        width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0',
        alignSelf: 'center', marginBottom: Spacing.lg,
    },

    routesBox: { borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md },
    routeRow: { flexDirection: 'row', alignItems: 'center' },
    dotSmall: { width: 8, height: 8, borderRadius: 4, marginRight: Spacing.sm },
    routeText: { fontSize: 14, fontWeight: '500', flex: 1 },
    routeLine: { width: 1.5, height: 14, backgroundColor: '#CBD5E1', marginLeft: 3, marginVertical: 3 },

    vehicleOption: {
        flexDirection: 'row', alignItems: 'center',
        borderWidth: 1.5, borderRadius: BorderRadius.lg,
        paddingHorizontal: Spacing.md, paddingVertical: 14,
        marginBottom: Spacing.sm,
    },
    vehicleEmoji: { fontSize: 28, marginRight: Spacing.md },
    vehicleInfo: { flex: 1 },
    vehicleName: { fontSize: 16, fontWeight: '800' },
    seatsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
    seatsText: { fontSize: 12, marginLeft: 4 },
    vehiclePriceWrap: { alignItems: 'flex-end' },
    vehiclePrice: { fontSize: 18, fontWeight: '800' },

    infoRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        marginTop: Spacing.sm, marginBottom: Spacing.md,
    },
    infoSmall: { fontSize: 13, fontWeight: '500' },
    paymentPill: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#F0F9FF', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20,
    },
    paymentPillText: { fontSize: 12, fontWeight: '600', color: '#38BDF8' },

    confirmBtn: {
        backgroundColor: '#38BDF8', paddingVertical: 18, borderRadius: BorderRadius.lg,
        alignItems: 'center', justifyContent: 'center',
        shadowColor: '#38BDF8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
    },
    confirmBtnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
});
