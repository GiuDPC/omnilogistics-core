import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { CheckCircle2, User } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { Button } from '../../components/ui/Button';

export default function RideCompletedDriverScreen() {
    const router = useRouter();

    const handleBackHome = () => {
        router.push('/(driver)/');
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>

            {/* Top Success Icon */}
            <View style={styles.successIconHeader}>
                <View style={styles.iconCircle}>
                    <CheckCircle2 size={48} color="#10B981" />
                </View>
                <Text style={styles.title}>¡Viaje completado!</Text>
            </View>

            {/* Receipt Card */}
            <View style={styles.receiptCard}>

                {/* Passenger Info */}
                <View style={styles.paxBox}>
                    <View style={styles.avatar}>
                        <User size={20} color="#FFFFFF" />
                    </View>
                    <View style={styles.paxInfo}>
                        <Text style={styles.paxName}>María López</Text>
                        <Text style={styles.paxRoute}>Altamira → CCCT, Chuao</Text>
                    </View>
                </View>

                <View style={styles.divider} />

                {/* Metrics */}
                <View style={styles.metricsRow}>
                    <View style={styles.metricItem}>
                        <Text style={styles.metricLabel}>Duración</Text>
                        <Text style={styles.metricValue}>18 min</Text>
                    </View>
                    <View style={styles.metricItem}>
                        <Text style={styles.metricLabel}>Distancia</Text>
                        <Text style={styles.metricValue}>5.2 km</Text>
                    </View>
                </View>

                <View style={styles.divider} />

                {/* Financial Breakdown */}
                <View style={styles.financeRow}>
                    <Text style={styles.financeLabel}>Total del viaje</Text>
                    <Text style={styles.financeValueBold}>$5.00 USD</Text>
                </View>
                <View style={[styles.financeRow, { marginBottom: Spacing.xl }]}>
                    <Text style={styles.financeLabelSub}>Comisión OmniLogistics</Text>
                    <Text style={styles.financeValueSub}>-$0.75 USD</Text>
                </View>

                {/* Final Earnings */}
                <View style={styles.earningsRow}>
                    <Text style={styles.earningsLabel}>Tu ganancia</Text>
                    <Text style={styles.earningsTotal}>+$4.25 USD</Text>
                </View>

            </View>

            {/* Back Button */}
            <Button
                title="Volver a buscar viajes"
                onPress={handleBackHome}
                size="lg"
            />

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    scrollContent: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Platform.OS === 'ios' ? 100 : 80,
        paddingBottom: 40,
    },

    successIconHeader: {
        alignItems: 'center', marginBottom: Spacing.xxl,
    },
    iconCircle: {
        width: 96, height: 96, borderRadius: 48,
        backgroundColor: '#D1FAE5', // Emerald faint
        alignItems: 'center', justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    title: {
        fontSize: 24, fontWeight: '800', color: '#0F172A',
    },

    receiptCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: BorderRadius.xl,
        borderWidth: 1, borderColor: '#E2E8F0',
        padding: Spacing.xl,
        marginBottom: Spacing.xxl,
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 5,
    },

    paxBox: {
        flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.lg,
    },
    avatar: {
        width: 44, height: 44, borderRadius: 22, backgroundColor: '#38BDF8',
        alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
    },
    paxInfo: { flex: 1 },
    paxName: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary, marginBottom: 2 },
    paxRoute: { fontSize: 13, color: Colors.textSecondary },

    divider: {
        width: '100%', height: 1, backgroundColor: '#F1F5F9', marginVertical: Spacing.lg,
    },

    metricsRow: {
        flexDirection: 'row', justifyContent: 'space-around',
    },
    metricItem: { alignItems: 'center' },
    metricLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '700', marginBottom: 4 },
    metricValue: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },

    financeRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 8,
    },
    financeLabel: { fontSize: 14, color: '#475569', fontWeight: '500' },
    financeValueBold: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },
    financeLabelSub: { fontSize: 13, color: '#94A3B8' },
    financeValueSub: { fontSize: 13, color: '#94A3B8' },

    earningsRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: '#FFFFFF', // To maintain white bg but we could use a faint green if desired
    },
    earningsLabel: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
    earningsTotal: { fontSize: 24, fontWeight: '800', color: '#10B981', letterSpacing: -0.5 },
});
