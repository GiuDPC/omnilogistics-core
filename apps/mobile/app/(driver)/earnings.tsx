import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, TouchableOpacity, Dimensions } from 'react-native';
import { BarChart as IconBarChart, ArrowUpRight } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';

const { width } = Dimensions.get('window');

const WEEK_DATA = [
    { day: 'Lun', val: 30 },
    { day: 'Mar', val: 45 },
    { day: 'Mié', val: 38 },
    { day: 'Jue', val: 60 },
    { day: 'Vie', val: 40 },
    { day: 'Sáb', val: 65 },
    { day: 'Dom', val: 32 },
];
const MAX_VAL = 80; // for chart scaling

export default function EarningsDriverScreen() {
    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <IconBarChart size={24} color="#0F172A" style={{ marginRight: 8 }} />
                <Text style={styles.title}>Mis Ganancias</Text>
            </View>

            {/* Total Balance Card */}
            <View style={styles.balanceCard}>
                <Text style={styles.balanceLabel}>Balance total</Text>
                <Text style={styles.balanceAmount}>$128.75 USD</Text>

                <TouchableOpacity style={styles.withdrawBtn}>
                    <Text style={styles.withdrawText}>Retirar fondos</Text>
                </TouchableOpacity>
            </View>

            {/* Time Filter Tabs */}
            <View style={styles.timeTabs}>
                <TouchableOpacity style={[styles.tabBtn, styles.tabBtnActive]}>
                    <Text style={[styles.tabText, styles.tabTextActive]}>Hoy</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabBtn}>
                    <Text style={styles.tabText}>Semana</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabBtn}>
                    <Text style={styles.tabText}>Mes</Text>
                </TouchableOpacity>
            </View>

            {/* Summary Metrics */}
            <View style={styles.metricsRow}>
                <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>Viajes</Text>
                    <Text style={styles.metricValue}>5</Text>
                </View>
                <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>Horas online</Text>
                    <Text style={styles.metricValue}>6h 30m</Text>
                </View>
                <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>Ganancia</Text>
                    <Text style={styles.metricValue}>$32.50</Text>
                </View>
            </View>

            {/* Chart Area */}
            <View style={styles.chartSection}>
                <Text style={styles.sectionTitle}>Últimos 7 días (USD)</Text>

                <View style={styles.chartContainer}>
                    {/* Y Axis Labels */}
                    <View style={styles.yAxis}>
                        <Text style={styles.yAxisLabel}>80</Text>
                        <Text style={styles.yAxisLabel}>60</Text>
                        <Text style={styles.yAxisLabel}>40</Text>
                        <Text style={styles.yAxisLabel}>20</Text>
                        <Text style={styles.yAxisLabel}>0</Text>
                    </View>

                    {/* Grid Lines */}
                    <View style={styles.gridLines}>
                        {[1, 2, 3, 4, 5].map((_, i) => (
                            <View key={i} style={styles.gridLine} />
                        ))}
                    </View>

                    {/* Bars */}
                    <View style={styles.barsContainer}>
                        {WEEK_DATA.map((d, i) => {
                            const heightPct = (d.val / MAX_VAL) * 100;
                            return (
                                <View key={i} style={styles.barColumn}>
                                    <View style={[styles.barFill, { height: `${heightPct}%` }]} />
                                    <Text style={styles.barLabel}>{d.day}</Text>
                                </View>
                            );
                        })}
                    </View>
                </View>
            </View>

            {/* Today's Trips Breakdown */}
            <View style={styles.tripsSection}>
                <Text style={styles.sectionTitle}>Viajes de hoy</Text>

                <View style={styles.tripRow}>
                    <View style={styles.tripInfo}>
                        <Text style={styles.tripRoute}>Altamira → CCCT</Text>
                        <Text style={styles.tripMeta}>18 min</Text>
                    </View>
                    <Text style={styles.tripAmount}>+$4.25</Text>
                </View>
                <View style={styles.tripRow}>
                    <View style={styles.tripInfo}>
                        <Text style={styles.tripRoute}>Chacao → La Candelaria</Text>
                        <Text style={styles.tripMeta}>Cancelado</Text>
                    </View>
                    <Text style={[styles.tripAmount, { color: '#94A3B8' }]}>$0.00</Text>
                </View>
            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    header: {
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: Spacing.xl,
        paddingBottom: Spacing.md,
        flexDirection: 'row', alignItems: 'center',
    },
    title: { fontSize: 22, fontWeight: '800', color: '#0F172A' },

    balanceCard: {
        marginHorizontal: Spacing.xl,
        backgroundColor: '#38BDF8',
        borderRadius: BorderRadius.xl,
        padding: Spacing.xl,
        alignItems: 'flex-start',
        shadowColor: '#38BDF8', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 8,
        marginBottom: Spacing.xl,
    },
    balanceLabel: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 4 },
    balanceAmount: { fontSize: 36, fontWeight: '800', color: '#FFFFFF', letterSpacing: -1, marginBottom: Spacing.lg },
    withdrawBtn: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)',
    },
    withdrawText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },

    timeTabs: {
        flexDirection: 'row', paddingHorizontal: Spacing.xl, gap: Spacing.sm, marginBottom: Spacing.xl,
    },
    tabBtn: {
        paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20,
        backgroundColor: '#F1F5F9',
    },
    tabBtnActive: { backgroundColor: '#38BDF8' },
    tabText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
    tabTextActive: { color: '#FFFFFF' },

    metricsRow: {
        flexDirection: 'row', paddingHorizontal: Spacing.xl, gap: Spacing.sm, marginBottom: Spacing.xl,
    },
    metricBox: {
        flex: 1, backgroundColor: '#FFFFFF',
        borderWidth: 1, borderColor: '#E2E8F0', borderRadius: BorderRadius.lg,
        paddingVertical: Spacing.md, alignItems: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
    },
    metricLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '600', marginBottom: 4 },
    metricValue: { fontSize: 18, fontWeight: '800', color: '#0F172A' },

    chartSection: {
        paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl,
    },
    sectionTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginBottom: Spacing.lg },
    chartContainer: {
        height: 180, flexDirection: 'row', position: 'relative',
    },
    yAxis: {
        justifyContent: 'space-between', paddingRight: Spacing.sm, paddingBottom: 24,
    },
    yAxisLabel: { fontSize: 10, color: '#CBD5E1', fontWeight: '500' },
    gridLines: {
        position: 'absolute', top: 6, left: 24, right: 0, bottom: 24,
        justifyContent: 'space-between', zIndex: -1,
    },
    gridLine: { width: '100%', height: 1, borderTopWidth: 1, borderColor: '#F1F5F9', borderStyle: 'dashed' },
    barsContainer: {
        flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
        paddingLeft: 8, paddingBottom: 24, // space for x labels
    },
    barColumn: {
        width: 24, height: '100%', justifyContent: 'flex-end', alignItems: 'center', position: 'relative',
    },
    barFill: {
        width: 18, backgroundColor: '#38BDF8', borderTopLeftRadius: 4, borderTopRightRadius: 4,
    },
    barLabel: {
        position: 'absolute', bottom: -20, fontSize: 10, color: '#94A3B8', fontWeight: '500',
    },

    tripsSection: {
        paddingHorizontal: Spacing.xl,
    },
    tripRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    },
    tripInfo: {},
    tripRoute: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginBottom: 2 },
    tripMeta: { fontSize: 12, color: Colors.textMuted },
    tripAmount: { fontSize: 15, fontWeight: '800', color: '#10B981' },
});
