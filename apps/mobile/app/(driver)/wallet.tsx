import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, TouchableOpacity } from 'react-native';
import { ArrowDownLeft, ArrowUpRight, Wallet as WalletIcon, Plus, Send } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';

const MOCK_CURRENCIES = [
    { code: 'USD', balance: 128.75, isPrimary: true },
    { code: 'EUR', balance: 8.00, isPrimary: false },
    { code: 'VES', balance: 220.00, isPrimary: false },
];

const MOCK_TXS = [
    { id: '1', type: 'in', amount: 4.25, desc: 'Viaje: Altamira → CCCT', date: '22 Feb', currency: 'USD' },
    { id: '2', type: 'in', amount: 3.50, desc: 'Viaje: Chacao → La Candelaria', date: '22 Feb', currency: 'USD' },
    { id: '3', type: 'out', amount: 15.00, desc: 'Retiro bancario', date: '20 Feb', currency: 'USD' },
    { id: '4', type: 'in', amount: 8.50, desc: 'Viaje: Las Mercedes → El Hatillo', date: '18 Feb', currency: 'USD' },
];

export default function DriverWalletScreen() {
    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>💰 Mi Billetera</Text>
            </View>

            {/* Main Balance Card (Driver Style - Green) */}
            <View style={styles.balanceCard}>
                <Text style={styles.balanceLabel}>Balance disponible</Text>
                <Text style={styles.balanceAmount}>$128.75</Text>
                <Text style={styles.balanceCurrency}>USD · Conductor</Text>

                <View style={styles.balanceIconWrapper}>
                    <WalletIcon size={24} color="#FFFFFF" />
                </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsRow}>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#ECFDF5', borderWidth: 0 }]}>
                    <ArrowUpRight size={16} color="#10B981" style={{ marginRight: 8 }} />
                    <Text style={styles.actionBtnText}>Retirar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn}>
                    <Plus size={16} color="#10B981" style={{ marginRight: 8 }} />
                    <Text style={styles.actionBtnText}>Agregar</Text>
                </TouchableOpacity>
            </View>

            {/* Currency Tabs */}
            <View style={styles.currenciesRow}>
                {MOCK_CURRENCIES.map((c, idx) => (
                    <View key={c.code} style={[styles.currencyCard, c.isPrimary && styles.currencyCardActive]}>
                        <View style={styles.flagIcon}>
                            {c.code === 'USD' && <Text style={{ fontSize: 10 }}>💵</Text>}
                            {c.code === 'EUR' && <Text style={{ fontSize: 10 }}>💶</Text>}
                            {c.code === 'VES' && <Text style={{ fontSize: 10 }}>🇻🇪</Text>}
                        </View>
                        <Text style={styles.currencyCode}>{c.code}</Text>
                        <Text style={styles.currencyBalance}>
                            {c.code === 'VES' ? `Bs. ${c.balance.toFixed(2)}` : (c.code === 'EUR' ? `€${c.balance.toFixed(2)}` : `$${c.balance.toFixed(2)}`)}
                        </Text>
                    </View>
                ))}
            </View>

            {/* Transactions */}
            <Text style={styles.txTitle}>Transacciones recientes</Text>

            <View style={styles.txListContainer}>
                {MOCK_TXS.map((tx) => (
                    <View key={tx.id} style={styles.txRow}>
                        <View style={[styles.txIcon, { backgroundColor: tx.type === 'in' ? '#DCFCE7' : '#FEE2E2' }]}>
                            {tx.type === 'in' ? (
                                <Plus size={16} color="#22C55E" /> // Using Plus for income in driver wallet to match UI
                            ) : (
                                <ArrowUpRight size={16} color="#EF4444" />
                            )}
                        </View>
                        <View style={styles.txInfo}>
                            <Text style={styles.txDesc} numberOfLines={2}>{tx.desc}</Text>
                            <Text style={styles.txDate}>{tx.date}</Text>
                        </View>
                        <Text style={[styles.txAmount, { color: tx.type === 'in' ? '#10B981' : '#EF4444' }]}>
                            {tx.type === 'in' ? '+' : '-'}${tx.amount.toFixed(2)} USD
                        </Text>
                    </View>
                ))}
            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    header: { paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingHorizontal: Spacing.xl, paddingBottom: Spacing.md },
    title: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary },

    balanceCard: {
        marginHorizontal: Spacing.xl,
        backgroundColor: '#10B981', // Emerald 500
        borderRadius: BorderRadius.xl,
        padding: Spacing.xl,
        overflow: 'hidden',
        position: 'relative',
        shadowColor: '#10B981', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 8,
    },
    balanceLabel: { fontSize: 13, color: 'rgba(255,255,255,0.8)' },
    balanceAmount: { fontSize: 40, fontWeight: '800', color: '#FFFFFF', marginTop: 4, letterSpacing: -1 },
    balanceCurrency: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
    balanceIconWrapper: {
        position: 'absolute', right: 20, top: 40,
        width: 48, height: 48, borderRadius: 24,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center', justifyContent: 'center',
    },

    actionsRow: {
        flexDirection: 'row', marginHorizontal: Spacing.xl, marginTop: Spacing.lg, marginBottom: Spacing.xl,
        gap: 12,
    },
    actionBtn: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 14, borderRadius: BorderRadius.lg,
        backgroundColor: '#ECFDF5', // Emerald faint
    },
    actionBtnText: {
        color: '#10B981', fontSize: 15, fontWeight: '700',
    },

    currenciesRow: {
        flexDirection: 'row', paddingHorizontal: Spacing.xl, gap: Spacing.md, marginBottom: Spacing.xxl,
    },
    currencyCard: {
        flex: 1, alignItems: 'flex-start', padding: 12,
        backgroundColor: '#FFFFFF', borderRadius: BorderRadius.lg,
        borderWidth: 1, borderColor: '#E2E8F0',
    },
    currencyCardActive: {
        borderColor: '#10B981', backgroundColor: '#ECFDF5',
    },
    flagIcon: {
        width: 20, height: 20, borderRadius: 4, backgroundColor: '#E2E8F0',
        alignItems: 'center', justifyContent: 'center', marginBottom: 6,
    },
    currencyCode: { fontSize: 11, color: Colors.textSecondary, marginBottom: 2 },
    currencyBalance: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },

    txTitle: {
        fontSize: 16, fontWeight: '800', color: Colors.textPrimary,
        paddingHorizontal: Spacing.xl, marginBottom: Spacing.lg,
    },
    txListContainer: {
        paddingHorizontal: Spacing.xl,
    },
    txRow: {
        flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md,
        borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    },
    txIcon: {
        width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    },
    txInfo: { flex: 1, marginLeft: Spacing.md, paddingRight: Spacing.sm },
    txDesc: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
    txDate: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
    txAmount: { fontSize: 15, fontWeight: '800' },
});
