import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
  Alert,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from '../../components/map';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  MapPin,
  Star,
  User,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Send,
} from 'lucide-react-native';
import { Spacing, BorderRadius } from '../../constants/typography';
import { useTheme } from '../../contexts/ThemeContext';
import { useTripsStore } from '../../store/trips.store';
import { getRoute } from '../../services/osrm';
import api from '../../services/api';
import { useAuthStore } from '../../store/auth.store';

export default function TripDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { isDark, colors } = useTheme();
  const { getTripById, updateTrip, loadTrips } = useTripsStore();
  const { user: authUser } = useAuthStore();
  const [routeCoords, setRouteCoords] = useState<
    Array<{ latitude: number; longitude: number }>
  >([]);
  const [complaintText, setComplaintText] = useState('');
  const [showComplaintForm, setShowComplaintForm] = useState(false);

  const tripId = (params.tripId as string) || '';
  const originName = (params.originName as string) || 'Origen';
  const destName = (params.destName as string) || 'Destino';
  const originLat = parseFloat((params.originLat as string) || '11.6947');
  const originLng = parseFloat((params.originLng as string) || '-70.1933');
  const destLat = parseFloat((params.destLat as string) || '11.6900');
  const destLng = parseFloat((params.destLng as string) || '-70.1980');
  const price = (params.price as string) || '0.00';
  const driverName = (params.driverName as string) || 'Conductor';
  const vehicleType = (params.vehicleType as string) || 'car';
  const status = (params.status as string) || 'completed';
  const date = (params.date as string) || new Date().toISOString();

  // Read live data from store
  const trip = getTripById(tripId);
  const rating = trip?.rating || parseInt((params.rating as string) || '0');
  const complaint = trip?.complaint || undefined;

  useEffect(() => {
    loadTrips();
    (async () => {
      const route = await getRoute(originLat, originLng, destLat, destLng);
      if (route) setRouteCoords(route.coordinates);
    })();
    // Intentar cargar datos actualizados del backend
    api.get(`/trips/${tripId}`).catch(() => {
      // Silently fail - trip may not be in backend yet
    });
  }, []);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const day = d.getDate();
    const months = [
      'Ene',
      'Feb',
      'Mar',
      'Abr',
      'May',
      'Jun',
      'Jul',
      'Ago',
      'Sep',
      'Oct',
      'Nov',
      'Dic',
    ];
    const h = d.getHours();
    const m = d.getMinutes().toString().padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    return `${day} ${months[d.getMonth()]} ${d.getFullYear()}, ${h % 12 || 12}:${m} ${ampm}`;
  };

  const handleSubmitComplaint = () => {
    if (complaintText.trim().length < 10) {
      Alert.alert('Error', 'La queja debe tener al menos 10 caracteres.');
      return;
    }
    updateTrip(tripId, { complaint: complaintText.trim() });
    setShowComplaintForm(false);
    setComplaintText('');
    Alert.alert(
      '✅ Queja registrada',
      'Tu queja fue guardada y será revisada por nuestro equipo.',
    );
    // Save to trip AND submit to complaint controller for admin panel
    api.patch(`/trips/${tripId}`, { complaint: complaintText.trim() }).catch(() => { });
    api.post('/complaints/submit', {
      complaint: complaintText.trim(),
      tripId,
      userId: authUser?.id,
    }).catch(() => { });
  };

  const isCompleted = status === 'completed';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Detalle del viaje
        </Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: isCompleted ? '#DCFCE7' : '#FEE2E2' },
          ]}
        >
          {isCompleted ? (
            <CheckCircle2 size={14} color="#22C55E" />
          ) : (
            <AlertTriangle size={14} color="#EF4444" />
          )}
          <Text
            style={[
              styles.statusText,
              { color: isCompleted ? '#22C55E' : '#EF4444' },
            ]}
          >
            {isCompleted ? 'Completado' : 'Cancelado'}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Mini Map */}
        <View style={styles.mapContainer}>
          <MapView
            style={StyleSheet.absoluteFillObject}
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            initialRegion={{
              latitude: (originLat + destLat) / 2,
              longitude: (originLng + destLng) / 2,
              latitudeDelta: Math.abs(originLat - destLat) * 2.5 || 0.02,
              longitudeDelta: Math.abs(originLng - destLng) * 2.5 || 0.02,
            }}
            scrollEnabled={false}
            zoomEnabled={false}
            pitchEnabled={false}
            rotateEnabled={false}
          >
            <Marker coordinate={{ latitude: originLat, longitude: originLng }}>
              <View style={[styles.dot, { backgroundColor: '#22C55E' }]} />
            </Marker>
            <Marker coordinate={{ latitude: destLat, longitude: destLng }}>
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

        {/* Date & Vehicle */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.dateRow}>
            <Clock
              size={16}
              color={colors.textMuted}
              style={{ marginRight: 8 }}
            />
            <Text style={[styles.dateText, { color: colors.textMuted }]}>
              {formatDate(date)}
            </Text>
          </View>
          <View style={styles.vehicleRow}>
            <Text style={{ fontSize: 24 }}>
              {vehicleType === 'moto' ? '🏍️' : '🚗'}
            </Text>
            <Text style={[styles.vehicleLabel, { color: colors.textPrimary }]}>
              {vehicleType === 'moto' ? 'Moto' : 'Carro'}
            </Text>
          </View>
        </View>

        {/* Route */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Ruta
          </Text>
          <View style={styles.routeItem}>
            <MapPin size={16} color="#22C55E" />
            <Text
              style={[styles.routeLabel, { color: colors.textPrimary }]}
              numberOfLines={2}
            >
              {originName}
            </Text>
          </View>
          <View style={styles.routeDivider} />
          <View style={styles.routeItem}>
            <MapPin size={16} color="#EF4444" />
            <Text
              style={[styles.routeLabel, { color: colors.textPrimary }]}
              numberOfLines={2}
            >
              {destName}
            </Text>
          </View>
        </View>

        {/* Driver & Price */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.driverRow}>
            <View style={styles.driverAvatar}>
              <User size={18} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.driverName, { color: colors.textPrimary }]}>
                {driverName}
              </Text>
              <Text style={[styles.driverSub, { color: colors.textMuted }]}>
                Conductor
              </Text>
            </View>
            <Text style={[styles.priceText, { color: colors.textPrimary }]}>
              ${parseFloat(price).toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Rating */}
        {isCompleted && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Calificación
            </Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={28}
                  color="#F59E0B"
                  fill={rating >= s ? '#F59E0B' : 'transparent'}
                  strokeWidth={rating >= s ? 0 : 2}
                />
              ))}
            </View>
            {rating === 0 && (
              <Text style={[styles.noRating, { color: colors.textMuted }]}>
                Sin calificación
              </Text>
            )}
          </View>
        )}

        {/* Complaint Section */}
        {complaint ? (
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: '#EF4444',
                borderWidth: 1,
              },
            ]}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <AlertTriangle
                size={16}
                color="#EF4444"
                style={{ marginRight: 8 }}
              />
              <Text
                style={[
                  styles.cardTitle,
                  { color: '#EF4444', marginBottom: 0 },
                ]}
              >
                Queja registrada
              </Text>
            </View>
            <Text
              style={[styles.complaintText, { color: colors.textSecondary }]}
            >
              {complaint}
            </Text>
            <Text style={[styles.complaintStatus, { color: colors.textMuted }]}>
              ⏳ Pendiente de revisión
            </Text>
          </View>
        ) : showComplaintForm ? (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Reportar un problema
            </Text>
            <TextInput
              style={[
                styles.complaintInput,
                {
                  color: colors.textPrimary,
                  borderColor: colors.border,
                  backgroundColor: isDark ? '#334155' : '#F8FAFC',
                },
              ]}
              placeholder="Describe el problema..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={complaintText}
              onChangeText={setComplaintText}
            />
            <Text
              style={[
                styles.charHint,
                {
                  color:
                    complaintText.length >= 10 ? '#22C55E' : colors.textMuted,
                },
              ]}
            >
              {complaintText.length}/10 mínimo
            </Text>
            <View style={styles.complaintActions}>
              <TouchableOpacity
                style={styles.cancelComplaintBtn}
                onPress={() => {
                  setShowComplaintForm(false);
                  setComplaintText('');
                }}
              >
                <Text style={styles.cancelComplaintText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.submitComplaintBtn,
                  complaintText.trim().length < 10 && { opacity: 0.4 },
                ]}
                onPress={handleSubmitComplaint}
                disabled={complaintText.trim().length < 10}
              >
                <Send size={14} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.submitComplaintText}>Enviar queja</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.reportButton, { borderColor: colors.border }]}
            onPress={() => setShowComplaintForm(true)}
            activeOpacity={0.7}
          >
            <AlertTriangle
              size={18}
              color="#EF4444"
              style={{ marginRight: 10 }}
            />
            <Text style={styles.reportButtonText}>
              Reportar un problema con este viaje
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  backBtn: { marginRight: Spacing.md },
  headerTitle: { fontSize: 18, fontWeight: '800', flex: 1 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusText: { fontSize: 13, fontWeight: '700', marginLeft: 4 },

  mapContainer: {
    height: 200,
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.md,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  card: {
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
  },
  cardTitle: { fontSize: 14, fontWeight: '700', marginBottom: Spacing.md },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  dateText: { fontSize: 14 },
  vehicleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  vehicleLabel: { fontSize: 16, fontWeight: '700' },

  routeItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  routeLabel: { fontSize: 14, fontWeight: '500', flex: 1 },
  routeDivider: {
    width: 1.5,
    height: 20,
    backgroundColor: '#CBD5E1',
    marginLeft: 7,
    marginVertical: 4,
  },

  driverRow: { flexDirection: 'row', alignItems: 'center' },
  driverAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#38BDF8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  driverName: { fontSize: 15, fontWeight: '700' },
  driverSub: { fontSize: 12, marginTop: 2 },
  priceText: { fontSize: 20, fontWeight: '800' },

  starsRow: { flexDirection: 'row', gap: 6 },
  noRating: { fontSize: 13, marginTop: 8 },

  // Complaint styles
  complaintText: { fontSize: 14, lineHeight: 20 },
  complaintStatus: { fontSize: 12, marginTop: 10 },
  complaintInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: 14,
    lineHeight: 20,
    minHeight: 100,
  },
  charHint: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 6,
    marginBottom: Spacing.md,
  },
  complaintActions: { flexDirection: 'row', gap: 12 },
  cancelComplaintBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  cancelComplaintText: { fontSize: 14, fontWeight: '600', color: '#94A3B8' },
  submitComplaintBtn: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitComplaintText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },

  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.xl,
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    paddingVertical: 16,
  },
  reportButtonText: { fontSize: 14, fontWeight: '600', color: '#EF4444' },
});
