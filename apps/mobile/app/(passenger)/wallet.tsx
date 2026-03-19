import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, TouchableOpacity, Alert, FlatList } from 'react-native';
import { ArrowDownLeft, ArrowUpRight, Wallet as WalletIcon, Plus, Send } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/typography';
import { useTheme } from '../../contexts/ThemeContext';
import { useWalletStore, Transaction } from '../../store/wallet.store';

export default function WalletScreen() {
    const { isDark, colors } = useTheme();
    const { balance, transactions, loadWallet, addFunds } = useWalletStore();

    useEffect(() => {
        loadWallet();
    }, []);

    const handleAddFunds = () => {
        Alert.alert(
            'Agregar fondos',
            'Selecciona el monto en USD:',
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: '$5', onPress: () => addFunds(5) },
                { text: '$10', onPress: () => addFunds(10) },
                { text: '$25', onPress: () => addFunds(25) },
            ],
        );
    };

    const handleTransfer = () => {
        Alert.alert('Próximamente', 'Las transferencias estarán disponibles pronto.');
    };

    const formatDate = (iso: string) => {
        const d = new Date(iso);
        const day = d.getDate();
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        return `${day} ${months[d.getMonth()]}`;
    };

    const renderTx = ({ item }: { item: Transaction }) => {
        const isIn = item.type === 'in';
        return (
            <View style={[styles.txItem, { borderBottomColor: isDark ? '#334155' : '#F1F5F9' }]}>
                <View style={[styles.txIcon, { backgroundColor: isIn ? '#DCFCE7' : '#FEE2E2' }]}>
                    {isIn
                        ? <ArrowDownLeft size={16} color="#22C55E" />
                        : <ArrowUpRight size={16} color="#EF4444" />}
                </View>
                <View style={styles.txInfo}>
                    <Text style={[styles.txDesc, { color: colors.textPrimary }]}>{item.description}</Text>
                    <Text style={[styles.txDate, { color: colors.textMuted }]}>{formatDate(item.date)}</Text>
                </View>
                <Text style={[styles.txAmount, { color: isIn ? '#22C55E' : '#EF4444' }]}>
                    {isIn ? '+' : '-'}${item.amount.toFixed(2)}
                </Text>
            </View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.textPrimary }]}>💰 Mi Billetera</Text>
            </View>

            {/* Main Balance Card */}
            <View style={styles.balanceCard}>
                <Text style={styles.balanceLabel}>Balance disponible</Text>
                <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>
                <Text style={styles.balanceCurrency}>USD</Text>
                <View style={styles.balanceIconWrapper}>
                    <WalletIcon size={24} color="#FFFFFF" />
                </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsRow}>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: isDark ? '#1E293B' : '#F0F9FF' }]} onPress={handleAddFunds}>
                    <Plus size={16} color="#38BDF8" style={{ marginRight: 8 }} />
                    <Text style={styles.actionBtnText}>Agregar fondos</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: isDark ? '#1E293B' : '#F0F9FF' }]} onPress={handleTransfer}>
                    <Send size={16} color="#38BDF8" style={{ marginRight: 8 }} />
                    <Text style={styles.actionBtnText}>Transferir</Text>
                </TouchableOpacity>
            </View>

            {/* Transactions */}
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Historial</Text>

            {transactions.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={[styles.emptyText, { color: colors.textMuted }]}>Sin transacciones aún</Text>
                </View>
            ) : (
                <FlatList
                    data={transactions}
                    keyExtractor={(item) => item.id}
                    renderItem={renderTx}
                    contentContainerStyle={{ paddingHorizontal: Spacing.xl, paddingBottom: 100 }}
                    showsVerticalScrollIndicator={false}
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

    balanceCard: {
        marginHorizontal: Spacing.xl,
        backgroundColor: '#0EA5E9',
        borderRadius: BorderRadius.xl,
        padding: Spacing.xl,
        marginBottom: Spacing.lg,
    },
    balanceLabel: { fontSize: 14, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
    balanceAmount: { fontSize: 36, fontWeight: '800', color: '#FFFFFF', marginTop: 4 },
    balanceCurrency: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
    balanceIconWrapper: {
        position: 'absolute', right: 20, top: 20,
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.15)',
        alignItems: 'center', justifyContent: 'center',
    },

    actionsRow: {
        flexDirection: 'row', gap: 12,
        paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl,
    },
    actionBtn: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 14, borderRadius: BorderRadius.lg,
    },
    actionBtnText: { fontSize: 14, fontWeight: '600', color: '#38BDF8' },

    sectionTitle: {
        fontSize: 16, fontWeight: '700', paddingHorizontal: Spacing.xl, marginBottom: Spacing.md,
    },

    txItem: {
        flexDirection: 'row', alignItems: 'center',
        paddingVertical: Spacing.md, borderBottomWidth: 1,
    },
    txIcon: {
        width: 36, height: 36, borderRadius: 18,
        alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
    },
    txInfo: { flex: 1 },
    txDesc: { fontSize: 14, fontWeight: '500' },
    txDate: { fontSize: 12, marginTop: 2 },
    txAmount: { fontSize: 15, fontWeight: '700' },

    emptyState: {
        alignItems: 'center', justifyContent: 'center', paddingTop: 40,
    },
    emptyText: { fontSize: 15 },
});
