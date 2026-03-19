import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  MessageCircle,
  Clock,
  CheckCircle,
  AlertCircle,
  ChevronRight,
} from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { useTheme } from '../../contexts/ThemeContext';
import api from '../../services/api';
import { useAuthStore } from '../../store/auth.store';

interface Complaint {
  id: string;
  complaint: string;
  tripId?: string;
  userId?: string;
  passengerName?: string;
  passengerEmail?: string;
  tripRoute?: string;
  vehicleType?: string;
  rating?: number;
  status: 'pending' | 'reviewed' | 'resolved';
  adminResponse?: string;
  createdAt: string;
}

export default function MyComplaintsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchComplaints = async () => {
    try {
      const res = await api.get(`/complaints/user/${user?.id || 'guest'}`);
      if (res.data?.complaints) {
        setComplaints(res.data.complaints);
      }
    } catch {
      // Silently fail - show empty list
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchComplaints();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle size={18} color="#22C55E" />;
      case 'reviewed':
        return <AlertCircle size={18} color="#F59E0B" />;
      default:
        return <Clock size={18} color="#94A3B8" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const badgeStyles = {
      pending: { bg: '#F1F5F9', text: '#64748B' },
      reviewed: { bg: '#FEF3C7', text: '#D97706' },
      resolved: { bg: '#DCFCE7', text: '#22C55E' },
    };
    const style =
      badgeStyles[status as keyof typeof badgeStyles] || badgeStyles.pending;
    return (
      <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
        {getStatusIcon(status)}
        <Text style={[styles.statusText, { color: style.text }]}>
          {status === 'pending'
            ? 'Pendiente'
            : status === 'reviewed'
              ? 'En revisión'
              : 'Resuelta'}
        </Text>
      </View>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          Mis Quejas
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#38BDF8']}
          />
        }
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={[styles.loadingText, { color: colors.textMuted }]}>
              Cargando...
            </Text>
          </View>
        ) : complaints.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <MessageCircle size={48} color="#CBD5E1" />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              No tienes quejas
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              Aquí aparecerán las quejas que hayas enviado al equipo de soporte.
            </Text>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backButtonText}>Volver</Text>
            </TouchableOpacity>
          </View>
        ) : (
          complaints.map((complaint) => (
            <View
              key={complaint.id}
              style={[
                styles.complaintCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {/* Header */}
              <View style={styles.cardHeader}>
                <View style={styles.cardHeaderLeft}>
                  <MessageCircle size={16} color="#38BDF8" />
                  <Text style={[styles.cardDate, { color: colors.textMuted }]}>
                    {formatDate(complaint.createdAt)}
                  </Text>
                </View>
                {getStatusBadge(complaint.status)}
              </View>

              {/* Trip Route */}
              {complaint.tripRoute && (
                <Text
                  style={[styles.tripRoute, { color: colors.textSecondary }]}
                >
                  Viaje: {complaint.tripRoute}
                </Text>
              )}

              {/* Complaint Text */}
              <Text
                style={[styles.complaintText, { color: colors.textPrimary }]}
              >
                {complaint.complaint}
              </Text>

              {/* Admin Response */}
              {complaint.adminResponse && (
                <View
                  style={[styles.adminResponse, { backgroundColor: '#FEF9C3' }]}
                >
                  <Text style={styles.adminResponseLabel}>
                    Respuesta del admin:
                  </Text>
                  <Text
                    style={[styles.adminResponseText, { color: '#92400E' }]}
                  >
                    {complaint.adminResponse}
                  </Text>
                </View>
              )}
            </View>
          ))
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
  title: { fontSize: 20, fontWeight: '800' },

  content: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.xl, paddingBottom: 100 },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: { fontSize: 15 },

  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: { fontSize: 20, fontWeight: '800', marginBottom: Spacing.sm },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },
  backButton: {
    backgroundColor: '#38BDF8',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: BorderRadius.lg,
  },
  backButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },

  complaintCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardDate: { fontSize: 12, marginLeft: 6 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: { fontSize: 12, fontWeight: '600', marginLeft: 4 },
  tripRoute: { fontSize: 13, marginBottom: Spacing.sm },
  complaintText: { fontSize: 15, lineHeight: 22 },
  adminResponse: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  adminResponseLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 4,
  },
  adminResponseText: { fontSize: 14, lineHeight: 20 },
});
