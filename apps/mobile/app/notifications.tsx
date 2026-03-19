import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, TouchableOpacity } from 'react-native';
import { Bell, CheckCircle2, Gift, PartyPopper, DollarSign, XCircle } from 'lucide-react-native';
import { Colors } from '../constants/colors';
import { Spacing, BorderRadius } from '../constants/typography';

const MOCK_NOTIFICATIONS = [
    {
        id: '1',
        type: 'trip',
        title: 'Tu viaje ha sido completado. Se cobraron $5.00',
        time: 'Hace 5 min',
        icon: 'check',
        unread: true,
    },
    {
        id: '2',
        type: 'complaint',
        title: 'Tu queja ha sido resuelta. Se aplicó una compensación de $3.00',
        time: 'Hace 1 h',
        icon: 'gift',
        unread: true,
    },
    {
        id: '3',
        type: 'system',
        title: '¡Tu cuenta de conductor ha sido aprobada!',
        time: 'Hace 2 h',
        icon: 'party',
        unread: true,
    },
    {
        id: '4',
        type: 'wallet',
        title: 'Recibiste una transferencia de $20.00',
        time: 'Ayer',
        icon: 'money',
        unread: false,
    },
    {
        id: '5',
        type: 'alert',
        title: 'Viaje cancelado por el pasajero',
        time: 'Hace 2 días',
        icon: 'cross',
        unread: false,
    },
];

export default function NotificationsScreen() {
    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
            {/* Header Area */}
            <View style={styles.header}>
                <View style={styles.titleRow}>
                    <Bell size={24} color="#F59E0B" style={{ marginRight: 8 }} />
                    <Text style={styles.title}>Notificaciones</Text>
                    <View style={styles.badge}>
                        <Text style={styles.badgeNumber}>3</Text>
                        <Text style={styles.badgeText}>nuevas</Text>
                    </View>
                </View>
                <TouchableOpacity>
                    <Text style={styles.markAllRead}>Marcar todas como leídas</Text>
                </TouchableOpacity>
            </View>

            {/* List */}
            <View style={styles.list}>
                {MOCK_NOTIFICATIONS.map((notif) => (
                    <View key={notif.id} style={[styles.notifRow, notif.unread && styles.notifRowUnread]}>

                        {/* Unread Indicator */}
                        <View style={styles.indicatorCol}>
                            {notif.unread && <View style={styles.blueDot} />}
                        </View>

                        {/* Icon */}
                        <View style={styles.iconContainer}>
                            {notif.icon === 'check' && <CheckCircle2 size={20} color="#10B981" />}
                            {notif.icon === 'gift' && <Gift size={20} color="#F59E0B" />}
                            {notif.icon === 'party' && <PartyPopper size={20} color="#8B5CF6" />}
                            {notif.icon === 'money' && <DollarSign size={20} color="#EAB308" />}
                            {notif.icon === 'cross' && <XCircle size={20} color="#EF4444" />}
                        </View>

                        {/* Content */}
                        <View style={styles.contentCol}>
                            <Text style={[styles.notifTitle, notif.unread && styles.notifTitleUnread]}>
                                {notif.title}
                            </Text>
                            <Text style={styles.notifTime}>{notif.time}</Text>
                        </View>

                    </View>
                ))}
            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    header: {
        paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingHorizontal: Spacing.xl, paddingBottom: Spacing.lg,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        borderBottomWidth: 1, borderBottomColor: '#F8FAFC',
    },
    titleRow: { flexDirection: 'row', alignItems: 'center' },
    title: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
    badge: {
        backgroundColor: '#38BDF8', borderRadius: 12, paddingHorizontal: 6, paddingVertical: 2,
        marginLeft: Spacing.sm, alignItems: 'center', justifyContent: 'center',
    },
    badgeNumber: { fontSize: 10, fontWeight: '800', color: '#FFFFFF' },
    badgeText: { fontSize: 8, color: '#FFFFFF', fontWeight: '500' },
    markAllRead: { fontSize: 13, color: '#38BDF8', fontWeight: '600' },

    list: {},
    notifRow: {
        flexDirection: 'row', alignItems: 'flex-start',
        paddingVertical: Spacing.md, paddingHorizontal: Spacing.md,
        borderBottomWidth: 1, borderBottomColor: '#F8FAFC',
    },
    notifRowUnread: {
        backgroundColor: '#F0F9FF', // slight blue tint
    },
    indicatorCol: { width: 16, alignItems: 'center', justifyContent: 'center', paddingTop: 8 },
    blueDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#38BDF8' },

    iconContainer: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF',
        alignItems: 'center', justifyContent: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
        marginRight: Spacing.md,
    },

    contentCol: { flex: 1, paddingTop: 2 },
    notifTitle: { fontSize: 14, color: '#475569', lineHeight: 20 },
    notifTitleUnread: { fontWeight: '700', color: '#0F172A' },
    notifTime: { fontSize: 12, color: '#94A3B8', marginTop: 4 },
});
