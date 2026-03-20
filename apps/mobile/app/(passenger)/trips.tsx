import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Search, ChevronRight, CheckCircle2, X, MapPin } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { useTheme } from '../../contexts/ThemeContext';
import { useTripsStore, Trip } from '../../store/trips.store';
import { useAuthStore } from '../../store/auth.store';

const TABS = ['Todos', 'Completados', 'Cancelados'];

export default function TripsScreen() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('Todos');
    const [search, setSearch] = useState('');
    const { isDark, colors } = useTheme();
    const { trips, loadTrips, getFilteredTrips } = useTripsStore();
    const { user } = useAuthStore();

    useEffect(() => {
        loadTrips();
    }, []);

    const userId = user?.id;
    const userTrips = userId
        ? trips.filter((t) => t.userId === userId || t.userId.startsWith('anon_'))
        : trips;
    const filteredTrips = userTrips
        .filter((t) => {
            if (activeTab === 'Completados') return t.status === 'completed';
            if (activeTab === 'Cancelados') return t.status === 'cancelled';
            return true;
        })
        .filter((t) => {
            if (!search.trim()) return true;
            const q = search.toLowerCase();
            return t.originName.toLowerCase().includes(q)
                || t.destName.toLowerCase().includes(q)
                || t.driverName.toLowerCase().includes(q);
        });

    const formatDate = (iso: string) => {
        const d = new Date(iso);
        const day = d.getDate();
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        const month = months[d.getMonth()];
        const year = d.getFullYear();
        const h = d.getHours();
        const m = d.getMinutes().toString().padStart(2, '0');
        const ampm = h >= 12 ? 'PM' : 'AM';
        const hh = h % 12 || 12;
        return `${day} ${month} ${year}, ${hh}:${m} ${ampm}`;
    };

    const renderTrip = ({ item }: { item: Trip }) => {
        const isCompleted = item.status === 'completed';
        return (
            <TouchableOpacity
                style={[styles.tripCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                activeOpacity={0.7}
                onPress={() => router.push({
                    pathname: '/(passenger)/trip-detail',
                    params: {
                        tripId: item.id,
                        originName: item.originName,
                        destName: item.destName,
                        originLat: item.originLat.toString(),
                        originLng: item.originLng.toString(),
                        destLat: item.destLat.toString(),
                        destLng: item.destLng.toString(),
                        price: item.price,
                        driverName: item.driverName,
                        rating: item.rating.toString(),
                        vehicleType: item.vehicleType,
                        status: item.status,
                        date: item.date,
                    },
                })}
            >
                <View style={styles.cardHeader}>
                    <View style={[styles.statusBadge, isCompleted ? styles.badgeSuccess : styles.badgeError]}>
                        {isCompleted
                            ? <CheckCircle2 size={12} color="#22C55E" style={{ marginRight: 4 }} />
                            : <X size={12} color="#EF4444" style={{ marginRight: 4 }} />}
                        <Text style={[styles.badgeText, { color: isCompleted ? '#22C55E' : '#EF4444' }]}>
                            {isCompleted ? 'Completado' : 'Cancelado'}
                        </Text>
                    </View>
                    <Text style={[styles.dateText, { color: colors.textMuted }]}>{formatDate(item.date)}</Text>
                </View>

                <Text style={[styles.routeText, { color: colors.textPrimary }]}>
                    {item.originName}  →  {item.destName}
                </Text>

                <View style={styles.cardFooter}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ fontSize: 16, marginRight: 6 }}>
                            {item.vehicleType === 'moto' ? '🏍️' : '🚗'}
                        </Text>
                        <Text style={[styles.driverText, { color: colors.textMuted }]}>
                            {item.driverName}
                        </Text>
                    </View>
                    <View style={styles.priceRow}>
                        <Text style={[styles.priceText, { color: colors.textPrimary }]}>
                            ${parseFloat(item.price).toFixed(2)} USD
                        </Text>
                        <ChevronRight size={18} color="#CBD5E1" style={{ marginLeft: 4 }} />
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.textPrimary }]}>📍 Mis Viajes</Text>
                <View style={[styles.searchBar, { borderColor: colors.border, backgroundColor: isDark ? '#334155' : '#F8FAFC' }]}>
                    <Search size={18} color={colors.textMuted} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.textPrimary }]}
                        placeholder="Buscar viaje..."
                        placeholderTextColor={colors.textMuted}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </View>

            <View style={styles.tabsContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
                    {TABS.map((tab) => {
                        const isActive = activeTab === tab;
                        return (
                            <TouchableOpacity
                                key={tab}
                                style={[styles.tabChip, isActive ? styles.tabChipActive : { backgroundColor: isDark ? '#334155' : '#F1F5F9' }]}
                                onPress={() => setActiveTab(tab)}
                            >
                                <Text style={[styles.tabText, isActive ? styles.tabTextActive : { color: colors.textMuted }]}>{tab}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            {filteredTrips.length === 0 ? (
                <View style={styles.emptyState}>
                    <MapPin size={48} color={colors.textMuted} />
                    <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                        {activeTab === 'Todos' ? 'Aún no tienes viajes' : `No tienes viajes ${activeTab.toLowerCase()}`}
                    </Text>
                    <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>
                        Solicita tu primer viaje desde la pantalla de inicio
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={filteredTrips}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ paddingHorizontal: Spacing.xl, paddingBottom: 100, paddingTop: Spacing.md }}
                    showsVerticalScrollIndicator={false}
                    renderItem={renderTrip}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: Spacing.xl,
    },
    title: {
        fontSize: 22, fontWeight: '800', marginBottom: Spacing.lg,
    },
    searchBar: {
        flexDirection: 'row', alignItems: 'center',
        borderWidth: 1, borderRadius: BorderRadius.lg,
        paddingHorizontal: Spacing.md, height: 48,
        marginBottom: Spacing.lg,
    },
    searchInput: {
        flex: 1, marginLeft: Spacing.sm, fontSize: 15,
    },
    tabsContainer: { marginBottom: Spacing.sm },
    tabsScroll: { paddingHorizontal: Spacing.xl, gap: 10, paddingBottom: 8 },
    tabChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
    tabChipActive: { backgroundColor: '#38BDF8' },
    tabText: { fontSize: 13, fontWeight: '600' },
    tabTextActive: { color: '#FFFFFF' },

    tripCard: {
        borderWidth: 1, borderRadius: BorderRadius.lg,
        padding: Spacing.lg, marginBottom: Spacing.md,
    },
    cardHeader: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md,
    },
    statusBadge: {
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
    },
    badgeSuccess: { backgroundColor: '#DCFCE7' },
    badgeError: { backgroundColor: '#FEE2E2' },
    badgeText: { fontSize: 12, fontWeight: '700' },
    dateText: { fontSize: 12 },
    routeText: { fontSize: 15, fontWeight: '700', marginBottom: Spacing.md },
    cardFooter: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    },
    driverText: { fontSize: 13 },
    priceRow: { flexDirection: 'row', alignItems: 'center' },
    priceText: { fontSize: 15, fontWeight: '800' },

    emptyState: {
        flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40,
    },
    emptyText: { fontSize: 18, fontWeight: '700', marginTop: Spacing.lg, textAlign: 'center' },
    emptySubtext: { fontSize: 14, marginTop: Spacing.sm, textAlign: 'center' },
});
