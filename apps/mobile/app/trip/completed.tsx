import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from '../../components/map';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { CheckCircle2, Star, User, Wallet, MapPin } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { Button } from '../../components/ui/Button';
import { getRoute } from '../../services/osrm';
import { useTheme } from '../../contexts/ThemeContext';
import { useTripsStore } from '../../store/trips.store';
import { useAuthStore } from '../../store/auth.store';
import { useWalletStore } from '../../store/wallet.store';
import api from '../../services/api';

export default function TripCompletedScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [rating, setRating] = useState(0);
  const [routeCoords, setRouteCoords] = useState<
    Array<{ latitude: number; longitude: number }>
  >([]);
  const [tripId, setTripId] = useState<string | null>(null);
  const [backendTripId, setBackendTripId] = useState<string | null>(null);
  const [drivers, setDrivers] = useState<
    Array<{ id: string; fullName: string }>
  >([]);
  const [selectedDriver, setSelectedDriver] = useState<{
    id: string;
    fullName: string;
  } | null>(null);
  const { isDark, colors } = useTheme();
  const { addTrip, updateTrip } = useTripsStore();
  const { user } = useAuthStore();
  const { deductFunds, loadWallet } = useWalletStore();

  // Coordenadas reales del viaje (recibidas de tracking)
  const originLat = parseFloat((params.originLat as string) || '11.6947');
  const originLng = parseFloat((params.originLng as string) || '-70.1933');
  const destLat = parseFloat((params.destLat as string) || '11.6900');
  const destLng = parseFloat((params.destLng as string) || '-70.1980');
  const originName = (params.originName as string) || 'Origen';
  const destName = (params.destName as string) || 'Destino';
  const price = (params.price as string) || '5.00';
  const vehicleType = (params.vehicleType as string) || 'car';

  const ORIGIN = { latitude: originLat, longitude: originLng };
  const DESTINATION = { latitude: destLat, longitude: destLng };

  // Effect 1: Fetch route and drivers
  useEffect(() => {
    (async () => {
      const route = await getRoute(
        ORIGIN.latitude,
        ORIGIN.longitude,
        DESTINATION.latitude,
        DESTINATION.longitude,
      );
      if (route) setRouteCoords(route.coordinates);

      // Fetch available drivers
      try {
        const driversRes = await api.get('/trips/drivers');
        if (driversRes.data && Array.isArray(driversRes.data)) {
          setDrivers(driversRes.data);
          if (driversRes.data.length > 0) {
            const randomDriver =
              driversRes.data[
                Math.floor(Math.random() * driversRes.data.length)
              ];
            setSelectedDriver(randomDriver);
          }
        }
      } catch {
        // Use default driver if fetch fails - fallback to John Doe
        setSelectedDriver({ id: 'default', fullName: 'John Doe' });
      }
    })();
  }, []);

  // Effect 2: Load wallet when component mounts
  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  // Effect 3: Save trip when driver is selected (FIX: was missing from original)
  useEffect(() => {
    if (!tripId && selectedDriver) {
      const id = addTrip({
        originName,
        destName,
        price,
        originLat,
        originLng,
        destLat,
        destLng,
        vehicleType: vehicleType as 'car' | 'moto',
        driverName: selectedDriver.fullName,
        rating: 0,
        status: 'completed',
        userId: user?.id || `anon_${Date.now()}`,
      });
      setTripId(id);
      
      // Descontar de billetera (FIX: use getState to ensure fresh balance)
      const currentBalance = useWalletStore.getState().balance;
      if (currentBalance >= parseFloat(price)) {
        deductFunds(parseFloat(price), `Viaje: ${originName} → ${destName}`);
      } else {
        console.warn('Insufficient wallet balance:', currentBalance, 'needed:', price);
      }
      
      // Enviar al backend y capturar backendTripId
      api
        .post('/trips', {
          originName,
          destName,
          originLat,
          originLng,
          destLat,
          destLng,
          price: parseFloat(price),
          vehicleType,
          driverName: selectedDriver.fullName,
          userId: user?.id || undefined,
        })
        .then((res) => {
          if (res.data?.id) {
            setBackendTripId(res.data.id);
          }
        })
        .catch((err) => {
          console.warn('Trip sync failed:', err?.response?.data?.message || err.message);
        });
    }
  }, [tripId, selectedDriver, user]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Success Icon */}
      <View style={styles.successIconHeader}>
        <View style={styles.iconCircle}>
          <CheckCircle2 size={40} color="#38BDF8" />
        </View>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          ¡Viaje completado!
        </Text>
      </View>

      {/* Trip Summary Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {/* Mini Map */}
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
            scrollEnabled={false}
            zoomEnabled={false}
            pitchEnabled={false}
            rotateEnabled={false}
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

        {/* Locations */}
        <View style={styles.locationsBox}>
          <View style={styles.locationRow}>
            <View style={styles.iconWrap}>
              <MapPin size={16} color="#22C55E" />
            </View>
            <Text style={[styles.locationText, { color: colors.textPrimary }]}>
              {originName}
            </Text>
          </View>
          <View style={styles.locationRow}>
            <View style={styles.iconWrap}>
              <MapPin size={16} color="#EF4444" />
            </View>
            <Text style={[styles.locationText, { color: colors.textPrimary }]}>
              {destName}
            </Text>
          </View>
        </View>

        {/* Driver */}
        <View style={styles.driverRow}>
          <View style={styles.driverAvatar}>
            <User size={20} color="#fff" />
          </View>
          <Text style={styles.driverName}>
            {selectedDriver?.fullName || 'Cargando...'}
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Duración</Text>
            <Text style={styles.statValue}>18 min</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Distancia</Text>
            <Text style={styles.statValue}>5.2 km</Text>
          </View>
          <View style={[styles.statBox, styles.statBoxBlue]}>
            <Text style={[styles.statLabel, { color: '#38BDF8' }]}>
              Cobrado
            </Text>
            <Text style={[styles.statValue, { color: colors.textPrimary }]}>
              ${price}
            </Text>
          </View>
        </View>

        <View style={styles.paymentRow}>
          <Wallet size={16} color="#38BDF8" style={{ marginRight: 8 }} />
          <Text style={styles.paymentText}>Billetera OmniLogistics</Text>
        </View>
      </View>

      {/* Rating Section */}
      <View
        style={[
          styles.ratingCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.ratingTitle, { color: colors.textPrimary }]}>
          ¿Cómo fue tu viaje?
        </Text>
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => setRating(s)}
              style={styles.starBtn}
            >
              <Star
                size={36}
                color="#F59E0B"
                fill={rating >= s ? '#F59E0B' : 'transparent'}
                strokeWidth={rating >= s ? 0 : 2}
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Actions */}
      <Button
        title="Confirmar y volver al inicio"
        onPress={async () => {
          // Update local store
          if (tripId && rating > 0) {
            updateTrip(tripId, { rating });
          }

          // Send rating to backend if we have backendTripId
          if (backendTripId && rating > 0) {
            try {
              await api.patch(`/trips/${backendTripId}`, { rating });
            } catch {
              // Rating persistence failed, but don't block UI
            }
          }

          router.replace('/(passenger)/');
        }}
        size="lg"
        style={{ marginBottom: Spacing.xl }}
      />
      {/* Report */}
      <TouchableOpacity
        onPress={() => {
          if (tripId && rating > 0) updateTrip(tripId, { rating });
          router.push('/(passenger)/complaints');
        }}
        style={styles.reportBtn}
      >
        <Text style={styles.reportText}>¿Reportar un problema?</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Platform.OS === 'ios' ? 80 : 50,
    paddingBottom: 40,
  },

  successIconHeader: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    padding: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: Spacing.xl,
  },
  mapContainer: {
    width: '100%',
    height: 120,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#fff',
  },

  locationsBox: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: Spacing.md,
    marginBottom: Spacing.md,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  iconWrap: { width: 24, alignItems: 'center' },
  locationText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },

  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  driverAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#38BDF8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  driverName: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: Spacing.lg,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
  },
  statBoxBlue: {
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: 2,
    fontWeight: '600',
  },
  statValue: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },

  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  paymentText: { fontSize: 14, color: Colors.textSecondary, fontWeight: '500' },

  ratingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  ratingTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  starsRow: { flexDirection: 'row', gap: Spacing.md },
  starBtn: { padding: 4 },

  reportBtn: { alignItems: 'center', paddingVertical: 12 },
  reportText: { fontSize: 14, color: Colors.textMuted, fontWeight: '500' },
});
